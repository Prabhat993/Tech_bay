package com.techbay.controller;

import com.techbay.model.Product;
import com.techbay.repository.ProductRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/recommend")
@CrossOrigin(origins = "http://localhost:5173", allowedHeaders = "*", allowCredentials = "true")
public class RecommendController {

    private final ProductRepository productRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String AI_BASE = "http://localhost:5000/api/recommend";

    public RecommendController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @PostMapping("/similar")
    public ResponseEntity<?> getSimilar(@RequestBody Map<String, Object> payload) {
        return processRecommendation(AI_BASE + "/similar", payload);
    }

    @PostMapping("/user")
    public ResponseEntity<?> getUserRecs(@RequestBody Map<String, Object> payload) {
        return processRecommendation(AI_BASE + "/user", payload);
    }

    @PostMapping
    public ResponseEntity<?> getRecommendations(@RequestBody Map<String, Object> payload) {
        return processRecommendation(AI_BASE, payload);
    }

    @SuppressWarnings("unchecked")
    private ResponseEntity<?> processRecommendation(String url, Map<String, Object> payload) {
        try {
            // 1. Fetch AI Response from Flask
            Map<String, Object> aiResponse = restTemplate.postForObject(url, payload, Map.class);
            if (aiResponse == null || !aiResponse.containsKey("recommendations")) {
                return ResponseEntity.ok(Map.of("recommendations", Collections.emptyList()));
            }

            List<Map<String, Object>> recs = (List<Map<String, Object>>) aiResponse.get("recommendations");
            List<Long> aiIds = recs.stream()
                    .map(r -> ((Number) r.get("id")).longValue())
                    .collect(Collectors.toList());

            if (aiIds.isEmpty()) {
                return ResponseEntity.ok(Map.of("recommendations", Collections.emptyList()));
            }

            // 2. Fetch authentic Products from MySQL Bouncer (Stock > 0)
            List<Product> authenticProducts = productRepository.findByIdInAndStockQuantityGreaterThan(aiIds, 0);

            // 3. Map the authentic products back to the ordered AI output to preserve AI similarity scores
            Map<Long, Product> productMap = authenticProducts.stream()
                .collect(Collectors.toMap(Product::getId, p -> p));

            List<Map<String, Object>> finalizedRecs = new ArrayList<>();
            for (Map<String, Object> rec : recs) {
                Long id = ((Number) rec.get("id")).longValue();
                Product dbProduct = productMap.get(id);
                if (dbProduct != null) {
                    Map<String, Object> result = new HashMap<>();
                    result.put("id", dbProduct.getId());
                    result.put("name", dbProduct.getName());
                    result.put("description", dbProduct.getDescription());
                    result.put("price", dbProduct.getPrice());
                    result.put("imageUrl", dbProduct.getImageUrl());
                    result.put("rating", dbProduct.getRating());
                    result.put("stockQuantity", dbProduct.getStockQuantity());
                    // Keep the AI similarity score injected dynamically
                    result.put("similarityScore", rec.get("similarityScore") != null ? rec.get("similarityScore") : rec.get("similarity_score"));
                    
                    if (dbProduct.getCategory() != null) {
                        result.put("categoryName", dbProduct.getCategory().getName());
                        result.put("categorySlug", dbProduct.getCategory().getSlug());
                    }
                    finalizedRecs.add(result);
                }
            }

            return ResponseEntity.ok(Map.of("recommendations", finalizedRecs));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.ok(Map.of("recommendations", Collections.emptyList()));
        }
    }
}
