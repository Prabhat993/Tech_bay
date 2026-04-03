package com.techbay.repository;

import com.techbay.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByCategorySlug(String slug, Pageable pageable);
    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);
    Page<Product> findByCategorySlugAndNameContainingIgnoreCase(String slug, String name, Pageable pageable);
    List<Product> findByIdIn(List<Long> ids);
    List<Product> findByIdInAndStockQuantityGreaterThan(List<Long> ids, Integer stockQuantity);
}
