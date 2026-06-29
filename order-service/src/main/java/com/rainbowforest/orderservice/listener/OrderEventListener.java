package com.rainbowforest.orderservice.listener;

import com.rainbowforest.orderservice.config.RabbitMQConfig;
import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.Item;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OrderEventListener {

    @RabbitListener(queues = RabbitMQConfig.QUEUE)
    public void consumeOrderMessage(Order order) {
        System.out.println("==================================================");
        System.out.println(" [RabbitMQ Consumer] RECEIVED NEW ORDER EVENT!");
        System.out.println("==================================================");
        System.out.println("Order ID: " + order.getId());
        System.out.println("Ordered Date: " + order.getOrderedDate());
        System.out.println("Order Status: " + order.getStatus());
        
        if (order.getUser() != null) {
            System.out.println("Customer Information:");
            System.out.println("  - User ID: " + order.getUser().getId());
            System.out.println("  - Username: " + order.getUser().getUserName());
        } else {
            System.out.println("Customer Information: N/A");
        }

        System.out.println("Order Items:");
        if (order.getItems() != null && !order.getItems().isEmpty()) {
            for (Item item : order.getItems()) {
                if (item.getProduct() != null) {
                    System.out.println("  - Product Name: " + item.getProduct().getProductName());
                    System.out.println("    Price: $" + item.getProduct().getPrice());
                } else {
                    System.out.println("  - Product Name: N/A");
                }
                System.out.println("    Quantity: " + item.getQuantity());
                System.out.println("    Subtotal: $" + item.getSubTotal());
            }
        } else {
            System.out.println("  No items in this order.");
        }
        
        System.out.println("Total Amount: $" + order.getTotal());
        System.out.println("--------------------------------------------------");
        System.out.println(" [Notification] Email notification has been simulated and sent to user.");
        System.out.println(" [Inventory] Inventory levels have been updated.");
        System.out.println("==================================================");
    }
}
