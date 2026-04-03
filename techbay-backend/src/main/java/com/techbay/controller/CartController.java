package com.techbay.controller;

import com.techbay.model.CartItem;
import com.techbay.service.CartService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping("/{userId}")
    public List<CartItem> getCart(@PathVariable Long userId) {
        return cartService.getCartItems(userId);
    }

    @PostMapping
    public CartItem addToCart(@RequestBody Map<String, Object> body) {
        Long userId = ((Number) body.get("userId")).longValue();
        Long productId = ((Number) body.get("productId")).longValue();
        Integer quantity = body.containsKey("quantity") ? ((Number) body.get("quantity")).intValue() : 1;
        return cartService.addToCart(userId, productId, quantity);
    }

    // STRICT DATA ISOLATION: Accept userId in the path to verify ownership
    @PutMapping("/{userId}/{id}")
    public CartItem updateQuantity(@PathVariable Long userId, @PathVariable Long id, @RequestBody Map<String, Integer> body) {
        return cartService.updateQuantity(userId, id, body.get("quantity"));
    }

    // STRICT DATA ISOLATION: Accept userId in the path to verify ownership
    @DeleteMapping("/{userId}/{id}")
    public ResponseEntity<Void> removeFromCart(@PathVariable Long userId, @PathVariable Long id) {
        cartService.removeFromCart(userId, id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear/{userId}")
    public ResponseEntity<Void> clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok().build();
    }
}
