-- ============================================================
-- E-Commerce Microservices - MySQL Database Initialization
-- Run this script as root/admin before starting services
-- Command: mysql -u root -p < init-databases.sql
-- ============================================================

-- Create all required databases
CREATE DATABASE IF NOT EXISTS `users`                   CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `product_catalog`         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `orders`                  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `product_recommendations` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ============================================================
-- USERS DATABASE (user-service port 8811)
-- ============================================================
USE `users`;

CREATE TABLE IF NOT EXISTS `user_role` (
    `id`        BIGINT AUTO_INCREMENT PRIMARY KEY,
    `role_name` VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- Matches @Table(name="users_details") in UserDetails.java
CREATE TABLE IF NOT EXISTS `users_details` (
    `id`            BIGINT AUTO_INCREMENT PRIMARY KEY,
    `first_name`    VARCHAR(50) NOT NULL,
    `last_name`     VARCHAR(50) NOT NULL,
    `email`         VARCHAR(50) NOT NULL UNIQUE,
    `phone_number`  VARCHAR(15),
    `street`        VARCHAR(30),
    `street_number` VARCHAR(10),
    `zip_code`      VARCHAR(6),
    `locality`      VARCHAR(30),
    `country`       VARCHAR(30)
) ENGINE=InnoDB;

-- Matches @Table(name="users") in User.java
-- Column is "user_password" per @Column(name="user_password") in User.java
CREATE TABLE IF NOT EXISTS `users` (
    `id`              BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_name`       VARCHAR(50) NOT NULL UNIQUE,
    `user_password`   VARCHAR(255) NOT NULL,
    `active`          INT DEFAULT 1,
    `role_id`         BIGINT,
    `user_details_id` BIGINT,
    FOREIGN KEY (`role_id`)         REFERENCES `user_role`(`id`),
    FOREIGN KEY (`user_details_id`) REFERENCES `users_details`(`id`)
) ENGINE=InnoDB;

-- Seed roles
INSERT IGNORE INTO `user_role` (`id`, `role_name`) VALUES (1, 'ROLE_ADMIN');
INSERT IGNORE INTO `user_role` (`id`, `role_name`) VALUES (2, 'ROLE_USER');

-- Seed admin details
INSERT IGNORE INTO `users_details` (`id`, `first_name`, `last_name`, `email`)
    VALUES (1, 'Admin', 'System', 'admin@ecommerce.com');
INSERT IGNORE INTO `users_details` (`id`, `first_name`, `last_name`, `email`)
    VALUES (2, 'Test', 'User', 'user@ecommerce.com');

-- Seed users
INSERT IGNORE INTO `users` (`id`, `user_name`, `user_password`, `active`, `role_id`, `user_details_id`)
    VALUES (1, 'admin', 'admin123', 1, 1, 1);
INSERT IGNORE INTO `users` (`id`, `user_name`, `user_password`, `active`, `role_id`, `user_details_id`)
    VALUES (2, 'user', 'user123', 1, 2, 2);

-- ============================================================
-- PRODUCT CATALOG DATABASE (product-catalog-service port 8810)
-- ============================================================
USE `product_catalog`;

CREATE TABLE IF NOT EXISTS `products` (
    `id`           BIGINT AUTO_INCREMENT PRIMARY KEY,
    `product_name` VARCHAR(255) NOT NULL,
    `price`        DECIMAL(19,2) NOT NULL,
    `discription`  TEXT,
    `category`     VARCHAR(100) NOT NULL,
    `availability` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- Seed sample products
INSERT IGNORE INTO `products` (`id`, `product_name`, `price`, `discription`, `category`, `availability`) VALUES
(1, 'iPhone 15 Pro',        25990000.00, 'Apple iPhone 15 Pro 256GB',        'Smartphones',  100),
(2, 'Samsung Galaxy S24',   22990000.00, 'Samsung Galaxy S24 256GB',          'Smartphones',   80),
(3, 'MacBook Air M2',       32990000.00, 'Apple MacBook Air M2 8GB 256GB',    'Laptops',        50),
(4, 'Dell XPS 15',          29990000.00, 'Dell XPS 15 Intel i7 16GB 512GB',  'Laptops',        30),
(5, 'Sony WH-1000XM5',       8490000.00, 'Tai nghe chong on Sony WH-1000XM5','Accessories',  200),
(6, 'Apple Watch Series 9', 11990000.00, 'Apple Watch Series 9 45mm GPS',    'Smartwatches',   60),
(7, 'iPad Pro 11',          19990000.00, 'iPad Pro M2 11 inch 256GB WiFi',    'Tablets',        40),
(8, 'Logitech MX Master 3',  2190000.00, 'Chuot khong day cao cap Logitech', 'Accessories',  150);

-- ============================================================
-- ORDERS DATABASE (order-service port 8813)
-- ============================================================
USE `orders`;

-- Order entity: @Table(name="orders")
CREATE TABLE IF NOT EXISTS `orders` (
    `id`           BIGINT AUTO_INCREMENT PRIMARY KEY,
    `ordered_date` DATE,
    `status`       VARCHAR(50),
    `total`        DECIMAL(19,2),
    `user_id`      BIGINT
) ENGINE=InnoDB;

-- User entity in order-service: @Table(name="users")
CREATE TABLE IF NOT EXISTS `users` (
    `id`        BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_name` VARCHAR(50) NOT NULL
) ENGINE=InnoDB;

-- Item entity: @Table(name="items"), column subtotal (not sub_total)
CREATE TABLE IF NOT EXISTS `items` (
    `id`        BIGINT AUTO_INCREMENT PRIMARY KEY,
    `quantity`  INT NOT NULL,
    `subtotal`  DECIMAL(19,2),
    `product_id` BIGINT
) ENGINE=InnoDB;

-- Product entity in order-service: @Table(name="products")
CREATE TABLE IF NOT EXISTS `products` (
    `product_id`   BIGINT AUTO_INCREMENT PRIMARY KEY,
    `product_name` VARCHAR(255) NOT NULL,
    `price`        DECIMAL(19,2) NOT NULL
) ENGINE=InnoDB;

-- Join table: @JoinTable(name="cart") linking orders <-> items
CREATE TABLE IF NOT EXISTS `cart` (
    `order_id` BIGINT NOT NULL,
    `item_id`  BIGINT NOT NULL,
    PRIMARY KEY (`order_id`, `item_id`),
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`),
    FOREIGN KEY (`item_id`)  REFERENCES `items`(`id`)
) ENGINE=InnoDB;

-- ============================================================
-- PRODUCT RECOMMENDATIONS DATABASE (recommendation-service port 8812)
-- ============================================================
USE `product_recommendations`;

CREATE TABLE IF NOT EXISTS `products` (
    `id`           BIGINT AUTO_INCREMENT PRIMARY KEY,
    `product_name` VARCHAR(255),
    `price`        DECIMAL(19,2),
    `discription`  TEXT,
    `category`     VARCHAR(100),
    `availability` INT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `users` (
    `id`        BIGINT AUTO_INCREMENT PRIMARY KEY,
    `user_name` VARCHAR(50),
    `active`    INT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `recommendations` (
    `id`         BIGINT AUTO_INCREMENT PRIMARY KEY,
    `product_id` BIGINT NOT NULL,
    `user_id`    BIGINT NOT NULL,
    `rate`       INT
) ENGINE=InnoDB;

-- ============================================================
-- ALL DONE!
-- Default login credentials:
--   Admin : username=admin,  password=admin123
--   User  : username=user,   password=user123
-- ============================================================
