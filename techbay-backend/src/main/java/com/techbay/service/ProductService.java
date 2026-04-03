package com.techbay.service;

import com.techbay.model.Product;
import com.techbay.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Page<Product> getProducts(int page, int size, String sort) {
        Sort sorting = Sort.by(Sort.Direction.DESC, "createdAt");
        if ("price_asc".equals(sort)) sorting = Sort.by(Sort.Direction.ASC, "price");
        else if ("price_desc".equals(sort)) sorting = Sort.by(Sort.Direction.DESC, "price");
        else if ("name".equals(sort)) sorting = Sort.by(Sort.Direction.ASC, "name");
        else if ("rating".equals(sort)) sorting = Sort.by(Sort.Direction.DESC, "rating");
        return productRepository.findAll(PageRequest.of(page, size, sorting));
    }

    public Page<Product> getProductsByCategory(String slug, int page, int size) {
        return productRepository.findByCategorySlug(slug, PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    public Page<Product> searchProducts(String query, int page, int size) {
        return productRepository.findByNameContainingIgnoreCase(query, PageRequest.of(page, size));
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public List<Product> getProductsByIds(List<Long> ids) {
        return productRepository.findByIdIn(ids);
    }

    public long getProductCount() {
        return productRepository.count();
    }
}
