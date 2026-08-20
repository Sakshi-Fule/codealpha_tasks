-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 19, 2026 at 03:45 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ecommerce_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`id`, `username`, `password`) VALUES
(1, 'admin', '$2y$10$04SKcvPVwt4AuC7BL8YXMu3oQ5c57CJL3ntcESpZhbz2EGJLYNXui');

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `order_date` timestamp NOT NULL DEFAULT current_timestamp(),
  `payment_method` varchar(50) DEFAULT 'Card',
  `status` varchar(50) DEFAULT 'Completed'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `total`, `order_date`, `payment_method`, `status`) VALUES
(3, 8, 2397.00, '2026-07-27 06:48:36', 'Card', 'Completed'),
(4, 9, 899.00, '2026-07-27 14:04:59', 'Card', 'Completed'),
(5, 6, 2098.00, '2026-07-27 16:13:00', 'Card', 'Completed'),
(6, 10, 1398.00, '2026-07-28 17:51:15', 'Card', 'Completed'),
(7, 10, 2098.00, '2026-07-28 18:44:04', 'Card', 'Completed'),
(8, 10, 399.00, '2026-07-28 18:50:02', 'Card', 'Completed'),
(9, 10, 1499.00, '2026-07-28 18:54:02', 'Card', 'Completed'),
(10, 10, 2098.00, '2026-07-28 19:12:06', 'Card', 'Completed'),
(11, 10, 299.00, '2026-07-28 19:22:44', 'Card', 'Completed'),
(12, 6, 1198.00, '2026-07-29 13:38:48', 'Card', 'Completed'),
(13, 6, 998.00, '2026-07-29 13:45:27', 'Card', 'Completed'),
(14, 6, 1298.00, '2026-07-29 14:13:32', 'Cash on Delivery', 'Out for Delivery'),
(15, 6, 399.00, '2026-07-29 14:15:46', 'Card', 'Cancelled'),
(16, 6, 1499.00, '2026-07-29 14:22:03', 'Cash on Delivery', 'Out for Delivery'),
(17, 11, 299.00, '2026-07-30 08:02:37', 'Cash on Delivery', 'Pending'),
(18, 12, 2397.00, '2026-07-31 08:11:09', 'Card', 'Completed'),
(19, 12, 299.00, '2026-07-31 08:11:31', 'Cash on Delivery', 'Shipped'),
(20, 6, 599.00, '2026-07-31 11:34:01', 'Card', 'Completed'),
(21, 6, 399.00, '2026-07-31 12:15:10', 'Card', 'Pending'),
(22, 6, 299.00, '2026-07-31 12:32:26', 'Card', 'Completed'),
(23, 6, 599.00, '2026-07-31 17:25:24', 'Card', 'Shipped'),
(24, 6, 599.00, '2026-07-31 17:26:17', 'Cash on Delivery', 'Pending'),
(25, 20, 599.00, '2026-08-04 14:05:21', 'Card', 'Completed'),
(26, 20, 399.00, '2026-08-04 17:31:09', 'card', 'Completed'),
(27, 20, 599.00, '2026-08-04 17:50:07', 'card', 'Completed'),
(28, 20, 1499.00, '2026-08-04 18:08:17', 'Cash on Delivery', 'Completed'),
(29, 20, 798.00, '2026-08-05 07:22:34', 'Cash on Delivery', 'Completed'),
(30, 20, 399.00, '2026-08-05 07:30:59', 'Cash on Delivery', 'Completed'),
(31, 20, 399.00, '2026-08-05 11:38:11', 'Cash on Delivery', 'Completed'),
(32, 20, 798.00, '2026-08-05 14:05:15', NULL, 'Completed'),
(33, 20, 999.00, '2026-08-06 16:01:24', 'Cash on Delivery', 'Completed'),
(34, 20, 249.00, '2026-08-06 17:05:37', 'Cash on Delivery', 'Completed'),
(35, 20, 1499.00, '2026-08-06 17:17:02', NULL, 'Completed'),
(36, 20, 798.00, '2026-08-06 17:21:08', 'Cash on Delivery', 'Completed'),
(37, 20, 399.00, '2026-08-06 17:24:31', 'Cash on Delivery', 'Completed'),
(38, 20, 399.00, '2026-08-06 17:36:34', 'Cash on Delivery', 'Completed'),
(39, 20, 399.00, '2026-08-06 17:50:44', 'Cash on Delivery', 'Completed'),
(40, 20, 599.00, '2026-08-06 17:54:19', 'Cash on Delivery', 'Completed'),
(41, 20, 599.00, '2026-08-06 17:57:20', 'Cash on Delivery', 'Cancelled'),
(42, 20, 249.00, '2026-08-08 06:24:54', NULL, 'Shipped'),
(43, 20, 498.00, '2026-08-08 06:25:30', 'Cash on Delivery', 'Cancelled'),
(44, 22, 399.00, '2026-08-12 06:23:14', 'Cash on Delivery', 'Completed'),
(45, 22, 399.00, '2026-08-12 06:26:19', NULL, 'Completed'),
(46, 20, 599.00, '2026-08-19 12:58:36', 'Cash on Delivery', 'Completed');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `price`) VALUES
(4, 3, 14, 1, 799.00),
(5, 3, 11, 1, 899.00),
(6, 3, 10, 1, 699.00),
(7, 4, 11, 1, 899.00),
(8, 5, 9, 1, 1499.00),
(9, 5, 6, 1, 599.00),
(10, 6, 8, 1, 399.00),
(11, 6, 12, 1, 999.00),
(12, 7, 9, 1, 1499.00),
(13, 7, 6, 1, 599.00),
(14, 8, 8, 1, 399.00),
(15, 9, 9, 1, 1499.00),
(16, 10, 9, 1, 1499.00),
(17, 10, 6, 1, 599.00),
(18, 11, 5, 1, 299.00),
(19, 12, 6, 2, 599.00),
(20, 13, 8, 1, 399.00),
(21, 13, 6, 1, 599.00),
(22, 14, 10, 1, 699.00),
(23, 14, 6, 1, 599.00),
(24, 15, 8, 1, 399.00),
(25, 16, 9, 1, 1499.00),
(26, 17, 5, 1, 299.00),
(27, 18, 14, 3, 799.00),
(28, 19, 5, 1, 299.00),
(29, 20, 6, 1, 599.00),
(30, 21, 5, 1, 399.00),
(31, 22, 5, 1, 299.00),
(32, 23, 6, 1, 599.00),
(33, 24, 6, 1, 599.00),
(34, 25, 6, 1, 599.00),
(35, 26, 8, 1, 399.00),
(36, 27, 6, 1, 599.00),
(37, 28, 9, 1, 1499.00),
(38, 29, 5, 2, 399.00),
(39, 30, 5, 1, 399.00),
(40, 31, 5, 1, 399.00),
(41, 32, 5, 2, 399.00),
(42, 33, 12, 1, 999.00),
(43, 34, 13, 1, 249.00),
(44, 35, 9, 1, 1499.00),
(45, 36, 8, 2, 399.00),
(46, 37, 8, 1, 399.00),
(47, 38, 8, 1, 399.00),
(48, 39, 5, 1, 399.00),
(49, 40, 6, 1, 599.00),
(50, 41, 6, 1, 599.00),
(51, 42, 13, 1, 249.00),
(52, 43, 13, 2, 249.00),
(53, 44, 8, 1, 399.00),
(54, 45, 5, 1, 399.00),
(55, 46, 6, 1, 599.00);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `category` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `description`, `price`, `image`, `stock`, `created_at`, `category`) VALUES
(5, 'Aloevera Gell', 'Hydrates and soothes skin', 399.00, 'Aloevera Gel.jpeg', 50, '2026-07-27 06:21:06', 'Skincare'),
(6, 'Lipstick', 'Long-lasting matte lipstick', 599.00, 'Lipstick.jpeg', 50, '2026-07-27 06:23:28', 'Makeup'),
(8, 'Face  Wash', 'Deep cleansing face wash', 399.00, 'Face wash.jpeg', 50, '2026-07-27 06:24:33', 'Skincare'),
(9, 'Makeup Kit', 'Complete makeup kit', 1499.00, 'Makeup-kit.jpeg', 0, '2026-07-27 06:25:45', 'Makeup'),
(10, 'Sunscreen', 'SPF 50 sunscreen', 699.00, 'Sunscreen.jpeg', 50, '2026-07-27 06:26:27', 'Skincare'),
(11, 'Vitamin C Serum', 'Brightening facial serum', 899.00, 'Vitamin C Serum.jpeg', 50, '2026-07-27 06:27:29', 'Skincare'),
(12, 'Foundation', 'Liquid foundation', 999.00, 'Foundation.jpeg', 50, '2026-07-27 06:28:13', 'Makeup'),
(13, 'Kajal', 'Waterproof kajal', 249.00, 'Kajal.jpeg', 50, '2026-07-27 06:28:43', 'Makeup'),
(14, 'Hair Mask', 'Keratin hair repair mask', 799.00, 'Hair mask.jpeg', 50, '2026-07-27 06:29:39', 'Haircare'),
(18, 'Eyeliner', 'Long-lasting waterproof eyeliner that delivers bold, smudge-proof definition', 199.00, 'Eyeliner.jpeg', 10, '2026-08-07 13:51:09', 'Makeup');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `fullname` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `fullname`, `email`, `password`, `created_at`) VALUES
(15, 'anushka Fule', 'anu@gmail.com', '$2b$10$tz0u17MeO4QWsdxF14BXe.o9Sjbm0/PJ6OAksC.DlHjOmVxiRMbKu', '2026-08-01 10:26:43'),
(16, 'niki', 'niki21@gmail.com', '$2b$10$1cs8Jv4YsGuqYEQ.r1T1uOSp.S5UlitQ62czCYSunRKe0S2j00Tl2', '2026-08-01 10:36:59'),
(17, 'nilesh kalbhor', 'nilesh@gmail.com', '$2b$10$VsusEnKyl.ymxSiqOgs8fOAaGnfou4tytgxzlK0Y0OHWRYZAyDk8q', '2026-08-01 14:10:04'),
(18, 'nil', 'nil@gmail.com', '$2b$10$r6UuxEFiEzBMfNRZ8fmV4uXgScBwx/gq.0TC4LDqcNKepCkHQpSN2', '2026-08-01 14:19:36'),
(19, 'sanu tithe', 'sanu@gmail.com', '$2b$10$lLbg1zbQfdz7gVJlB0.mP.FlMrqdg72FkG5flJyg2JmnzhzZ6SG7m', '2026-08-01 14:21:06'),
(20, 'sakshi Fule', 'sakshifule2402@gmail.com', '$2b$10$NvhBIznsZLw.PV/RYJR7je1CslwxeNVMoTskCt/2ezLz6.ixQ92FG', '2026-08-01 17:12:48'),
(21, 'Yash Jamdade', 'yash12@gmail.com', 'fcd2306673d5bc51ca68cb6745dd091a', '2026-08-12 05:56:09'),
(22, 'Yash Jamdade', 'yashjamdade12@gmail.com', '$2b$10$wKWvrYoM7nOVDWS2Bjqy/O9TiW5Ln0WFlyWq8ldt60c7XYMY6N4LW', '2026-08-12 06:22:04');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `cart`
--
ALTER TABLE `cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=56;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
