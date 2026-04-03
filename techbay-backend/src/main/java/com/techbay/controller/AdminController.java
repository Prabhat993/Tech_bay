package com.techbay.controller;

import com.techbay.model.Order;
import com.techbay.model.Product;
import com.techbay.repository.ProductRepository;
import com.techbay.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final OrderService orderService;
    private final ProductRepository productRepository;

    public AdminController(OrderService orderService, ProductRepository productRepository) {
        this.orderService = orderService;
        this.productRepository = productRepository;
    }

    // ── ORDERS MANAGEMENT ──
    @GetMapping("/orders")
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long orderId, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, body.get("status")));
    }

    // ── INVENTORY MANAGEMENT ──
    @GetMapping("/products")
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @PutMapping("/products/{productId}/stock")
    public ResponseEntity<Product> updateProductStock(@PathVariable Long productId, @RequestBody Map<String, Integer> body) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        Integer newStock = body.get("stockQuantity");
        if (newStock != null && newStock >= 0) {
            product.setStockQuantity(newStock);
        } else {
            throw new IllegalArgumentException("Invalid stock target");
        }
        
        return ResponseEntity.ok(productRepository.save(product));
    }
}
