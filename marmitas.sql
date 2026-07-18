-- phpMyAdmin SQL Dump
-- version 5.1.1
-- https://www.phpmyadmin.net/
--
-- Host: 10.129.76.12
-- Tempo de geração: 18/07/2026 às 22:19
-- Versão do servidor: 5.6.26-log
-- Versão do PHP: 8.0.15

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `marmitas`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `admin_users`
--

CREATE TABLE `admin_users` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `admin_users`
--

INSERT INTO `admin_users` (`id`, `username`, `password_hash`, `created_at`) VALUES
('admin-001', 'admin', '$2a$10$D2pzBH7oHg90W4uvzvOvz.QFLHnRrWQPu2zI/LX9UE9ibsEtBuvL2', '2026-07-17 13:55:05');

-- --------------------------------------------------------

--
-- Estrutura para tabela `daily_menus`
--

CREATE TABLE `daily_menus` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `menu_date` date NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `daily_menus`
--

INSERT INTO `daily_menus` (`id`, `menu_date`, `title`, `description`, `image_url`, `created_at`) VALUES
('menu-001', '2026-07-17', 'Feijoada Completa', 'Acompanha arroz branco, couve refogada, farofa, torresmo crocante e rodelas de laranja. A melhor da região!', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=80', '2026-07-17 13:55:05'),
('menu-002', '2026-07-18', 'Bife Acebolado com Fritas', 'Bife suculento acebolado, arroz branco, feijão carioca, batata frita e salada de tomate com alface.', 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80', '2026-07-17 13:55:05'),
('menu-003', '2026-07-19', 'Estrogonofe de Frango', 'Delicioso estrogonofe cremoso de frango, acompanhado de arroz branco e batata palha.', 'https://images.unsplash.com/photo-1599321955726-e04842669811?w=800&q=80', '2026-07-17 13:55:05');

-- --------------------------------------------------------

--
-- Estrutura para tabela `menu_items`
--

CREATE TABLE `menu_items` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `daily_menu_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `size` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UN',
  `price` decimal(10,2) NOT NULL,
  `stock_limit` int(11) NOT NULL DEFAULT '50',
  `sold_count` int(11) NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `menu_items`
--

INSERT INTO `menu_items` (`id`, `daily_menu_id`, `product_id`, `size`, `price`, `stock_limit`, `sold_count`) VALUES
('mi-001', 'menu-001', 'prod-dish', 'P', '18.00', 30, 3),
('mi-002', 'menu-001', 'prod-dish', 'M', '20.00', 30, 0),
('mi-003', 'menu-001', 'prod-dish', 'G', '22.00', 30, 0),
('mi-004', 'menu-002', 'prod-dish', 'P', '18.00', 25, 0),
('mi-005', 'menu-002', 'prod-dish', 'M', '20.00', 25, 0),
('mi-006', 'menu-002', 'prod-dish', 'G', '22.00', 25, 0),
('mi-007', 'menu-003', 'prod-dish', 'P', '18.00', 20, 0),
('mi-008', 'menu-003', 'prod-dish', 'M', '20.00', 20, 0),
('mi-009', 'menu-003', 'prod-dish', 'G', '22.00', 20, 0),
('mi-b01', 'menu-001', 'beb-001', 'UN', '4.50', 50, 0),
('mi-b02', 'menu-001', 'beb-002', 'UN', '8.00', 20, 0),
('mi-b03', 'menu-002', 'beb-001', 'UN', '4.50', 50, 0),
('mi-b04', 'menu-002', 'beb-004', 'UN', '4.50', 30, 0),
('mi-b05', 'menu-003', 'beb-001', 'UN', '4.50', 50, 0),
('mi-b06', 'menu-003', 'beb-006', 'UN', '3.00', 50, 0),
('mi-b08', 'menu-001', 'beb-008', 'UN', '8.00', 20, 0),
('mi-ext-01', 'menu-001', 'ext-001', 'UN', '2.00', 50, 0),
('mi-ext-02', 'menu-001', 'ext-002', 'UN', '3.50', 50, 0);

-- --------------------------------------------------------

--
-- Estrutura para tabela `orders`
--

CREATE TABLE `orders` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_address` text COLLATE utf8mb4_unicode_ci,
  `payment_method` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pix',
  `change_for` decimal(10,2) DEFAULT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendente',
  `order_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `obs` text COLLATE utf8mb4_unicode_ci,
  `delivery_type` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT 'delivery',
  `delivery_fee` decimal(10,2) DEFAULT '0.00',
  `address_street` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_number` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_neighborhood` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_reference` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `orders`
--

INSERT INTO `orders` (`id`, `customer_name`, `customer_address`, `payment_method`, `change_for`, `total_amount`, `status`, `order_date`, `obs`, `delivery_type`, `delivery_fee`, `address_street`, `address_number`, `address_neighborhood`, `address_reference`, `customer_phone`) VALUES
('1911af69-8206-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Dinheiro', '-0.03', '20.00', 'cancelado', '2026-07-17 17:36:52', NULL, 'retirada', '0.00', NULL, NULL, NULL, NULL, NULL),
('1b3b7db0-8206-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Dinheiro', '-0.03', '20.00', 'cancelado', '2026-07-17 17:36:56', NULL, 'retirada', '0.00', NULL, NULL, NULL, NULL, NULL),
('3e8fff0d-8206-11f1-adb3-005056817264', 'Test', NULL, 'Pix', NULL, '20.00', 'cancelado', '2026-07-17 17:37:55', NULL, 'delivery', '0.00', NULL, NULL, NULL, NULL, NULL),
('687a8b53-820b-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Dinheiro', '50.00', '20.00', 'entregue', '2026-07-17 18:14:53', NULL, 'delivery', '0.00', 'João Gomes Ferreira', '130', 'Centro', NULL, NULL),
('993a408d-8206-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Dinheiro', '-0.03', '20.00', 'cancelado', '2026-07-17 17:40:27', NULL, 'retirada', '0.00', NULL, NULL, NULL, NULL, NULL),
('b0325a2a-820c-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Dinheiro', '50.00', '20.00', 'entregue', '2026-07-17 18:24:03', NULL, 'delivery', '0.00', 'João Gomes Ferreira', '130', 'Centro', NULL, NULL),
('b14eb72c-8206-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Dinheiro', '100.00', '20.00', 'cancelado', '2026-07-17 17:41:08', NULL, 'delivery', '0.00', 'João Gomes Ferreira', '130', 'centro', NULL, NULL),
('ff30baf0-8219-11f1-adb3-005056817264', 'Gabriel Silva', NULL, 'Pix', NULL, '18.00', 'saiu_para_entrega', '2026-07-17 19:59:19', NULL, 'delivery', '0.00', 'João Gomes Ferreira', '120', 'centro', NULL, '17997799982');

-- --------------------------------------------------------

--
-- Estrutura para tabela `order_items`
--

CREATE TABLE `order_items` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `order_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `menu_item_id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int(11) NOT NULL,
  `size` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'UN',
  `unit_price` decimal(10,2) NOT NULL,
  `product_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `extras` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `menu_item_id`, `quantity`, `size`, `unit_price`, `product_name`, `extras`) VALUES
('1919531e-8206-11f1-adb3-005056817264', '1911af69-8206-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', 'Prato do Dia', '[{\"id\":\"mi-ext-01\",\"daily_menu_id\":\"menu-001\",\"product_id\":\"ext-001\",\"size\":\"UN\",\"price\":\"2.00\",\"stock_limit\":50,\"sold_count\":0,\"product_name\":\"Ovo Frito\",\"product_description\":\"Ovinho frito na hora com gema mole\",\"image_url\":null,\"category\":\"adicional\"}]'),
('1b42e1f3-8206-11f1-adb3-005056817264', '1b3b7db0-8206-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', 'Prato do Dia', '[{\"id\":\"mi-ext-01\",\"daily_menu_id\":\"menu-001\",\"product_id\":\"ext-001\",\"size\":\"UN\",\"price\":\"2.00\",\"stock_limit\":50,\"sold_count\":0,\"product_name\":\"Ovo Frito\",\"product_description\":\"Ovinho frito na hora com gema mole\",\"image_url\":null,\"category\":\"adicional\"}]'),
('3e9832ab-8206-11f1-adb3-005056817264', '3e8fff0d-8206-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', '', NULL),
('688af87a-820b-11f1-adb3-005056817264', '687a8b53-820b-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', 'Prato do Dia', '[{\"id\":\"mi-ext-01\",\"daily_menu_id\":\"menu-001\",\"product_id\":\"ext-001\",\"size\":\"UN\",\"price\":\"2.00\",\"stock_limit\":50,\"sold_count\":0,\"product_name\":\"Ovo Frito\",\"product_description\":\"Ovinho frito na hora com gema mole\",\"image_url\":null,\"category\":\"adicional\"}]'),
('9942800d-8206-11f1-adb3-005056817264', '993a408d-8206-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', 'Prato do Dia', '[{\"id\":\"mi-ext-01\",\"daily_menu_id\":\"menu-001\",\"product_id\":\"ext-001\",\"size\":\"UN\",\"price\":\"2.00\",\"stock_limit\":50,\"sold_count\":0,\"product_name\":\"Ovo Frito\",\"product_description\":\"Ovinho frito na hora com gema mole\",\"image_url\":null,\"category\":\"adicional\"}]'),
('b03c3d93-820c-11f1-adb3-005056817264', 'b0325a2a-820c-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', 'Prato do Dia', '[{\"id\":\"mi-ext-01\",\"daily_menu_id\":\"menu-001\",\"product_id\":\"ext-001\",\"size\":\"UN\",\"price\":\"2.00\",\"stock_limit\":50,\"sold_count\":0,\"product_name\":\"Ovo Frito\",\"product_description\":\"Ovinho frito na hora com gema mole\",\"image_url\":null,\"category\":\"adicional\"}]'),
('b156a50d-8206-11f1-adb3-005056817264', 'b14eb72c-8206-11f1-adb3-005056817264', 'mi-001', 1, 'P', '20.00', 'Prato do Dia', '[{\"id\":\"mi-ext-01\",\"daily_menu_id\":\"menu-001\",\"product_id\":\"ext-001\",\"size\":\"UN\",\"price\":\"2.00\",\"stock_limit\":50,\"sold_count\":0,\"product_name\":\"Ovo Frito\",\"product_description\":\"Ovinho frito na hora com gema mole\",\"image_url\":null,\"category\":\"adicional\"}]'),
('ff3787f7-8219-11f1-adb3-005056817264', 'ff30baf0-8219-11f1-adb3-005056817264', 'mi-001', 1, 'P', '18.00', 'Prato do Dia', '[]');

-- --------------------------------------------------------

--
-- Estrutura para tabela `products`
--

CREATE TABLE `products` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'marmita',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `products`
--

INSERT INTO `products` (`id`, `name`, `description`, `image_url`, `category`, `is_active`, `created_at`) VALUES
('beb-001', 'Coca-Cola Lata 350ml', 'Gelada! Coca-Cola em lata 350ml.', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', 'bebida', 1, '2026-07-17 13:55:05'),
('beb-002', 'Coca-Cola 1L', 'Garrafa PET 1 litro de Coca-Cola.', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', 'bebida', 1, '2026-07-17 13:55:05'),
('beb-003', 'Coca-Cola 2L', 'Garrafa PET 2 litros, boa para a família.', 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', 'bebida', 1, '2026-07-17 13:55:05'),
('beb-004', 'Fanta Laranja Lata', 'Fanta Laranja gelada em lata 350ml.', 'https://images.unsplash.com/photo-1559181567-c3190bfbd1f1?w=400&q=80', 'bebida', 1, '2026-07-17 13:55:05'),
('beb-006', 'Água Mineral 500ml', 'Água mineral sem gás, garrafa 500ml.', 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80', 'bebida', 1, '2026-07-17 13:55:05'),
('beb-008', 'Suco de Laranja 300ml', 'Suco natural de laranja espremida na hora. Refrescante e vitamínico!', 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80', 'bebida', 1, '2026-07-17 13:55:05'),
('ext-001', 'Ovo Frito', 'Ovinho frito na hora com gema mole', NULL, 'adicional', 1, '2026-07-17 17:02:18'),
('ext-002', 'Farofa de Bacon', 'Farofinha crocante com bacon em cubos', NULL, 'adicional', 1, '2026-07-17 17:02:18'),
('prod-dish', 'Prato do Dia', '', '', 'marmita', 1, '2026-07-17 13:55:05');

-- --------------------------------------------------------

--
-- Estrutura para tabela `settings`
--

CREATE TABLE `settings` (
  `setting_key` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` text COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `settings`
--

INSERT INTO `settings` (`setting_key`, `setting_value`) VALUES
('delivery_fee', '0.00');

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_username` (`username`);

--
-- Índices de tabela `daily_menus`
--
ALTER TABLE `daily_menus`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_menu_date` (`menu_date`);

--
-- Índices de tabela `menu_items`
--
ALTER TABLE `menu_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_menu` (`daily_menu_id`),
  ADD KEY `idx_product` (`product_id`);

--
-- Índices de tabela `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_order_date` (`order_date`),
  ADD KEY `idx_status` (`status`);

--
-- Índices de tabela `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_oi_order` (`order_id`),
  ADD KEY `idx_oi_menu_item` (`menu_item_id`);

--
-- Índices de tabela `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`);

--
-- Índices de tabela `settings`
--
ALTER TABLE `settings`
  ADD PRIMARY KEY (`setting_key`);

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `menu_items`
--
ALTER TABLE `menu_items`
  ADD CONSTRAINT `fk_mi_menu` FOREIGN KEY (`daily_menu_id`) REFERENCES `daily_menus` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_mi_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Restrições para tabelas `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_oi_menu_item` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`),
  ADD CONSTRAINT `fk_oi_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
