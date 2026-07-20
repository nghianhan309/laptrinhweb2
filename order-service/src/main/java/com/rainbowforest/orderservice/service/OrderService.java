package com.rainbowforest.orderservice.service;

import com.rainbowforest.orderservice.domain.Order;

public interface OrderService {
    public Order saveOrder(Order order);
    public java.util.List<Order> getOrdersByUserId(Long userId);
    public java.util.List<Order> getAllOrders();
    public Order getOrderById(Long id);
    public void deleteOrder(Long id);
}
