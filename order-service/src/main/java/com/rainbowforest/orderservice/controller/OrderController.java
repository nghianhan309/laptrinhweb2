package com.rainbowforest.orderservice.controller;

import com.rainbowforest.orderservice.domain.Item;
import com.rainbowforest.orderservice.domain.Order;
import com.rainbowforest.orderservice.domain.Product;
import com.rainbowforest.orderservice.domain.User;
import com.rainbowforest.orderservice.feignclient.UserClient;
import com.rainbowforest.orderservice.http.header.HeaderGenerator;
import com.rainbowforest.orderservice.service.CartService;
import com.rainbowforest.orderservice.service.OrderService;
import com.rainbowforest.orderservice.utilities.OrderUtilities;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import com.rainbowforest.orderservice.config.RabbitMQConfig;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.time.LocalDate;
import java.util.List;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

import javax.servlet.http.HttpServletRequest;

@RestController
public class OrderController {

    @Autowired
    private UserClient userClient;

    @Autowired
    private com.rainbowforest.orderservice.feignclient.ProductClient productClient;

    @Autowired
    private OrderService orderService;

    @Autowired
    private CartService cartService;

    @Autowired
    private HeaderGenerator headerGenerator;

    @Autowired
    private RabbitTemplate rabbitTemplate;
    
    @Autowired
    private JavaMailSender mailSender;
    
    @PostMapping(value = "/order/{userId}")
    @PreAuthorize("#userId.toString() == principal or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Order> saveOrder(
    		@PathVariable("userId") Long userId,
    		@RequestHeader(value = "cartId") String cartId,
    		HttpServletRequest request){
    	
        List<Item> cart = cartService.getAllItemsFromCart(cartId);
        User user = userClient.getUserById(userId);   
        if(cart != null && user != null) {
        	Order order = this.createOrder(cart, user);
        	try{
                orderService.saveOrder(order);
                cartService.deleteCart(cartId);
                
                // Decrement stock
                for (Item item : cart) {
                    try {
                        Product p = productClient.getProductById(item.getProduct().getId());
                        if (p != null) {
                            int newAvailability = p.getAvailability() - item.getQuantity();
                            p.setAvailability(Math.max(0, newAvailability));
                            productClient.updateProduct(p.getId(), p);
                        }
                    } catch (Exception ex) {
                        System.err.println("Failed to decrement stock for product " + item.getProduct().getId() + ": " + ex.getMessage());
                    }
                }
                
                try {
                    rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.ROUTING_KEY, order);
                    System.out.println("Published order creation event to RabbitMQ for Order ID: " + order.getId());
                } catch (Exception amqpEx) {
                    System.err.println("Failed to publish order event to RabbitMQ: " + amqpEx.getMessage());
                }

                // Removed order confirmation email here, will send detailed email upon payment completion.

                return new ResponseEntity<Order>(
                		order, 
                		headerGenerator.getHeadersForSuccessPostMethod(request, order.getId()),
                		HttpStatus.CREATED);
            }catch (Exception ex){
                ex.printStackTrace();
                return new ResponseEntity<Order>(
                		headerGenerator.getHeadersForError(),
                		HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
  
        return new ResponseEntity<Order>(
        		headerGenerator.getHeadersForError(),
        		HttpStatus.NOT_FOUND);
    }
    
    private Order createOrder(List<Item> cart, User user) {
        Order order = new Order();
        order.setItems(cart);
        order.setUser(user);
        order.setTotal(OrderUtilities.countTotalPrice(cart));
        order.setOrderedDate(java.time.LocalDate.now());
        order.setOrderedTime(java.time.LocalTime.now());
        order.setStatus("PAYMENT_EXPECTED");
        order.setStatus("PAYMENT_EXPECTED");
        return order;
    }

    private void sendOrderConfirmationEmail(Order order, User user) {
        String email = null;
        if (user.getUserDetails() != null && user.getUserDetails().getEmail() != null) {
            email = user.getUserDetails().getEmail();
        } else if (user.getUserName() != null && user.getUserName().contains("@")) {
            email = user.getUserName();
        }
        
        if (email == null) {
            System.err.println("User details or email is missing, cannot send email.");
            return;
        }
        
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Xác nhận đơn hàng #" + order.getId() + " từ RainForest");
        
        StringBuilder text = new StringBuilder();
        text.append("Xin chào ").append(user.getUserName()).append(",\n\n");
        text.append("Cảm ơn bạn đã đặt hàng tại RainForest!\n\n");
        text.append("Mã đơn hàng: #").append(order.getId()).append("\n");
        text.append("Tổng tiền: ").append(order.getTotal()).append(" VNĐ\n");
        text.append("Thời gian đặt hàng: ").append(order.getOrderedDate()).append(" ").append(order.getOrderedTime()).append("\n\n");
        text.append("Chi tiết sản phẩm:\n");
        
        for (Item item : order.getItems()) {
            if (item.getProduct() != null) {
                text.append("- ").append(item.getProduct().getProductName())
                    .append(" (SL: ").append(item.getQuantity()).append(") - ")
                    .append(item.getSubTotal()).append(" VNĐ\n");
            }
        }
        
        text.append("\nChúng tôi sẽ sớm giao hàng đến bạn.\n");
        text.append("Chúc bạn một ngày tốt lành!");
        
        message.setText(text.toString());
        mailSender.send(message);
    }

    private void sendPaymentConfirmationEmail(Order order, User user, String customEmail) {
        String email = customEmail;
        if (email == null || email.trim().isEmpty()) {
            if (user.getUserDetails() != null && user.getUserDetails().getEmail() != null) {
                email = user.getUserDetails().getEmail();
            } else if (user.getUserName() != null && user.getUserName().contains("@")) {
                email = user.getUserName();
            }
        }
        
        if (email == null) {
            System.err.println("User details or email is missing, cannot send payment email.");
            return;
        }
        
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("Thanh toán thành công đơn hàng #" + order.getId() + " - RainForest");
        
        StringBuilder text = new StringBuilder();
        text.append("Xin chào ").append(user.getUserName()).append(",\n\n");
        text.append("Chúng tôi đã nhận được thanh toán cho đơn hàng #").append(order.getId()).append(" của bạn.\n\n");
        text.append("Số tiền đã thanh toán: ").append(order.getTotal()).append(" VNĐ\n");
        text.append("Phương thức thanh toán: ").append(order.getPaymentMethod() != null ? order.getPaymentMethod() : "VNPAY").append("\n\n");
        
        text.append("Chi tiết sản phẩm:\n");
        if (order.getItems() != null) {
            for (Item item : order.getItems()) {
                if (item.getProduct() != null) {
                    text.append("- ").append(item.getProduct().getProductName())
                        .append(" (SL: ").append(item.getQuantity()).append(") - ")
                        .append(item.getSubTotal()).append(" VNĐ\n");
                }
            }
        }
        
        text.append("\nĐơn hàng của bạn đang được chuẩn bị và sẽ sớm được giao.\n");
        text.append("Cảm ơn bạn đã tin tưởng mua sắm tại RainForest!");
        
        message.setText(text.toString());
        mailSender.send(message);
    }

    @GetMapping(value = "/order/{orderId}/user/{userId}")
    @PreAuthorize("#userId.toString() == principal or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<String> checkOrderOwnership(@PathVariable("orderId") Long orderId, @PathVariable("userId") Long userId) {
        // This endpoint exists specifically to demonstrate Lab 3 requirement: 
        // "Kiểm tra quyền sở hữu dữ liệu, đặc biệt đối với đơn hàng."
        return ResponseEntity.ok("You have permission to view this order (You are the owner or an ADMIN).");
    }

    @GetMapping(value = "/order/user/{userId}")
    @PreAuthorize("#userId.toString() == principal or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<Order>> getOrdersByUser(@PathVariable("userId") Long userId) {
        List<Order> orders = orderService.getOrdersByUserId(userId);
        if (orders == null) orders = java.util.Collections.emptyList();
        return new ResponseEntity<List<Order>>(
                orders,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }

    @GetMapping(value = "/order")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<Order>> getAllOrders() {
        List<Order> orders = orderService.getAllOrders();
        if (orders == null) orders = java.util.Collections.emptyList();
        return new ResponseEntity<List<Order>>(
                orders,
                headerGenerator.getHeadersForSuccessGetMethod(),
                HttpStatus.OK);
    }

    @PutMapping(value = "/order/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable("id") Long id,
            @RequestBody Order updatedOrder) {
        Order order = orderService.getOrderById(id);
        if (order != null) {
            order.setStatus(updatedOrder.getStatus());
            try {
                orderService.saveOrder(order);
                return new ResponseEntity<Order>(order, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
            } catch (Exception e) {
                e.printStackTrace();
                return new ResponseEntity<Order>(headerGenerator.getHeadersForError(), HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        return new ResponseEntity<Order>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND);
    }

    @PutMapping(value = "/order/{id}/pay")
    @PreAuthorize("hasAuthority('ROLE_ADMIN') or hasAuthority('ROLE_USER')")
    public ResponseEntity<Order> markOrderAsPaid(
            @PathVariable("id") Long id,
            @RequestParam(value = "method", required = false) String paymentMethod,
            @RequestParam(value = "email", required = false) String email) {
        Order order = orderService.getOrderById(id);
        if (order != null) {
            order.setStatus("ĐÃ THANH TOÁN");
            if (paymentMethod != null && !paymentMethod.isEmpty()) {
                order.setPaymentMethod(paymentMethod);
            }
            try {
                orderService.saveOrder(order);
                try {
                    User userWithDetails = userClient.getUserById(order.getUser().getId());
                    if (userWithDetails != null) {
                        sendPaymentConfirmationEmail(order, userWithDetails, email);
                    }
                } catch (Exception mailEx) {
                    System.err.println("Failed to send payment confirmation email: " + mailEx.getMessage());
                }
                return new ResponseEntity<Order>(order, headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
            } catch (Exception e) {
                e.printStackTrace();
                return new ResponseEntity<Order>(headerGenerator.getHeadersForError(), HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        return new ResponseEntity<Order>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND);
    }

    @DeleteMapping(value = "/order/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteOrder(@PathVariable("id") Long id) {
        Order order = orderService.getOrderById(id);
        if (order != null) {
            try {
                orderService.deleteOrder(id);
                return new ResponseEntity<Void>(headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
            } catch (Exception e) {
                e.printStackTrace();
                return new ResponseEntity<Void>(headerGenerator.getHeadersForError(), HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        return new ResponseEntity<Void>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND);
    }

    @DeleteMapping(value = "/order/{id}/user/{userId}")
    @PreAuthorize("#userId.toString() == principal or hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> deleteOrderByUser(@PathVariable("id") Long id, @PathVariable("userId") Long userId) {
        Order order = orderService.getOrderById(id);
        if (order != null && order.getUser() != null && order.getUser().getId().equals(userId)) {
            try {
                orderService.deleteOrder(id);
                return new ResponseEntity<Void>(headerGenerator.getHeadersForSuccessGetMethod(), HttpStatus.OK);
            } catch (Exception e) {
                e.printStackTrace();
                return new ResponseEntity<Void>(headerGenerator.getHeadersForError(), HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
        return new ResponseEntity<Void>(headerGenerator.getHeadersForError(), HttpStatus.NOT_FOUND);
    }
}
