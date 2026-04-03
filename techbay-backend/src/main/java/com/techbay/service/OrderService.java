package com.techbay.service;

import com.techbay.model.Order;
import com.techbay.model.OrderItem;
import com.techbay.model.Product;
import com.techbay.repository.OrderRepository;
import com.techbay.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository, CartService cartService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.cartService = cartService;
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public Order createOrder(Map<String, Object> request) {
        Long userId = ((Number) request.get("userId")).longValue();
        String customerName = (String) request.get("customerName");
        String customerEmail = (String) request.get("customerEmail");
        String shippingAddress = (String) request.get("shippingAddress");
        List<Map<String, Object>> itemsData = (List<Map<String, Object>>) request.get("items");

        Order order = new Order();
        order.setUserId(userId);
        order.setCustomerName(customerName);
        order.setCustomerEmail(customerEmail);
        order.setShippingAddress(shippingAddress);
        order.setStatus(Order.OrderStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (Map<String, Object> itemData : itemsData) {
            Long productId = ((Number) itemData.get("productId")).longValue();
            Integer quantity = ((Number) itemData.get("quantity")).intValue();

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

            if (product.getStockQuantity() < quantity) {
                throw new com.techbay.exception.OutOfStockException("Product [" + product.getName() + "] only has [" + product.getStockQuantity() + "] items left in stock.");
            }

            // Decrement Stock
            product.setStockQuantity(product.getStockQuantity() - quantity);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(quantity);
            orderItem.setPrice(product.getPrice());
            orderItems.add(orderItem);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(quantity)));
        }

        order.setTotal(total);
        order.setItems(orderItems);
        Order saved = orderRepository.save(order);

        cartService.clearCart(userId);
        return saved;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<Order> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(Order.OrderStatus.valueOf(status.toUpperCase()));
        return orderRepository.save(order);
    }
}
