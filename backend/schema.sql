-- ============================================================
-- Schema do Banco de Dados — Sistema de Gestão de Marmitaria
-- COMPATÍVEL COM MySQL 5.7+ e 8.0+
-- Execute este script no banco: marmitas
-- ============================================================

SET NAMES utf8mb4;
SET time_zone = '-03:00';
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------
-- Tabela: products (Produtos/Marmitas Base + Bebidas)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS products;
CREATE TABLE products (
  id          VARCHAR(36)   NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  description TEXT,
  image_url   VARCHAR(500),
  category    VARCHAR(50)   NOT NULL DEFAULT 'marmita',
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: daily_menus (Cardápio do Dia)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS daily_menus;
CREATE TABLE daily_menus (
  id          VARCHAR(36)  NOT NULL,
  menu_date   DATE         NOT NULL,
  title       VARCHAR(150) NOT NULL,
  description TEXT,
  image_url   VARCHAR(500),
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_menu_date (menu_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: menu_items (Itens do Cardápio Diário)
-- Nota: size aceita 'UN' para bebidas/itens únicos além de P, M, G
-- ----------------------------------------------------------
DROP TABLE IF EXISTS menu_items;
CREATE TABLE menu_items (
  id             VARCHAR(36)      NOT NULL,
  daily_menu_id  VARCHAR(36)      NOT NULL,
  product_id     VARCHAR(36)      NOT NULL,
  size           VARCHAR(10)      NOT NULL DEFAULT 'UN',
  price          DECIMAL(10,2)    NOT NULL,
  stock_limit    INT              NOT NULL DEFAULT 50,
  sold_count     INT              NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_menu (daily_menu_id),
  KEY idx_product (product_id),
  CONSTRAINT fk_mi_menu    FOREIGN KEY (daily_menu_id) REFERENCES daily_menus(id) ON DELETE CASCADE,
  CONSTRAINT fk_mi_product FOREIGN KEY (product_id)    REFERENCES products(id)    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: settings (Configurações da Loja)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS settings;
CREATE TABLE settings (
  setting_key   VARCHAR(50)  NOT NULL,
  setting_value VARCHAR(255) NOT NULL,
  PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: coupons (Cupons de Desconto)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS coupons;
CREATE TABLE coupons (
  id          VARCHAR(36)   NOT NULL,
  code        VARCHAR(50)   NOT NULL,
  type        VARCHAR(20)   NOT NULL DEFAULT 'fixed', -- 'fixed', 'percentage', 'free_shipping'
  value       DECIMAL(10,2) DEFAULT NULL,
  is_active   TINYINT(1)    NOT NULL DEFAULT 1,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: orders (Pedidos)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
  id               VARCHAR(36)  NOT NULL,
  customer_name    VARCHAR(150) NOT NULL,
  customer_address TEXT,
  payment_method   VARCHAR(20)  NOT NULL DEFAULT 'Pix',
  change_for       DECIMAL(10,2)         DEFAULT NULL,
  total_amount     DECIMAL(10,2)         NOT NULL,
  status           VARCHAR(20)  NOT NULL DEFAULT 'pendente',
  order_date       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  obs              TEXT,
  customer_phone   VARCHAR(20)           DEFAULT NULL,
  coupon_id        VARCHAR(36)           DEFAULT NULL,
  discount_amount  DECIMAL(10,2)         DEFAULT 0.00,
  PRIMARY KEY (id),
  KEY idx_order_date (order_date),
  KEY idx_status (status),
  KEY idx_coupon (coupon_id),
  CONSTRAINT fk_order_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: order_items (Itens do Pedido)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS order_items;
CREATE TABLE order_items (
  id           VARCHAR(36)   NOT NULL,
  order_id     VARCHAR(36)   NOT NULL,
  menu_item_id VARCHAR(36)   NOT NULL,
  quantity     INT           NOT NULL,
  size         VARCHAR(10)   NOT NULL DEFAULT 'UN',
  unit_price   DECIMAL(10,2) NOT NULL,
  product_name VARCHAR(100),
  extras       TEXT,
  PRIMARY KEY (id),
  KEY idx_oi_order (order_id),
  KEY idx_oi_menu_item (menu_item_id),
  CONSTRAINT fk_oi_order     FOREIGN KEY (order_id)     REFERENCES orders(id)     ON DELETE CASCADE,
  CONSTRAINT fk_oi_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------
-- Tabela: admin_users (Usuários Administrativos)
-- ----------------------------------------------------------
DROP TABLE IF EXISTS admin_users;
CREATE TABLE admin_users (
  id            VARCHAR(36)   NOT NULL,
  username      VARCHAR(50)   NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- DADOS DE EXEMPLO (SEED)
-- ============================================================

-- ----------------------------------------------------------
-- 1. Configurações Padrão
-- ----------------------------------------------------------
INSERT INTO settings (setting_key, setting_value) VALUES
  ('delivery_fee', '5.00'),
  ('store_open', 'true');

-- ----------------------------------------------------------
-- 2. Produto Base — Prato do Dia (Obrigatório para ligar os tamanhos)
-- ----------------------------------------------------------
INSERT INTO products (id, name, description, image_url, category, is_active) VALUES
  ('prod-dish', 'Prato do Dia', '', '', 'marmita', 1);

-- ----------------------------------------------------------
-- 2. Produtos — Bebidas
-- ----------------------------------------------------------
INSERT INTO products (id, name, description, image_url, category, is_active) VALUES
  ('beb-001', 'Coca-Cola Lata 350ml',  'Gelada! Coca-Cola em lata 350ml.',                                   'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', 'bebida', 1),
  ('beb-002', 'Coca-Cola 1L',          'Garrafa PET 1 litro de Coca-Cola.',                                  'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', 'bebida', 1),
  ('beb-003', 'Coca-Cola 2L',          'Garrafa PET 2 litros, boa para a família.',                          'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&q=80', 'bebida', 1),
  ('beb-004', 'Fanta Laranja Lata',    'Fanta Laranja gelada em lata 350ml.',                                'https://images.unsplash.com/photo-1559181567-c3190bfbd1f1?w=400&q=80', 'bebida', 1),
  ('beb-006', 'Água Mineral 500ml',    'Água mineral sem gás, garrafa 500ml.',                               'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&q=80', 'bebida', 1),
  ('beb-008', 'Suco de Laranja 300ml', 'Suco natural de laranja espremida na hora. Refrescante e vitamínico!','https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80', 'bebida', 1);

-- ----------------------------------------------------------
-- 3. Cardápios do Dia — cria 3 dias
-- ----------------------------------------------------------

INSERT INTO daily_menus (id, menu_date, title, description, image_url) VALUES
  ('menu-001', '2026-07-17', 'Feijoada Completa', 'Acompanha arroz branco, couve refogada, farofa, torresmo crocante e rodelas de laranja. A melhor da região!', 'https://images.unsplash.com/photo-1634591557022-790101b00f86?w=800&q=80'),
  ('menu-002', '2026-07-18', 'Bife Acebolado com Fritas', 'Bife suculento acebolado, arroz branco, feijão carioca, batata frita e salada de tomate com alface.', 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800&q=80'),
  ('menu-003', '2026-07-19', 'Estrogonofe de Frango', 'Delicioso estrogonofe cremoso de frango, acompanhado de arroz branco e batata palha.', 'https://images.unsplash.com/photo-1599321955726-e04842669811?w=800&q=80');

-- ----------------------------------------------------------
-- 4. Menu Items — Marmitas: P=R$18, M=R$20, G=R$22
-- ----------------------------------------------------------

-- Cardápio 17/07
INSERT INTO menu_items (id, daily_menu_id, product_id, size, price, stock_limit) VALUES
  ('mi-001', 'menu-001', 'prod-dish', 'P',  18.00, 30),
  ('mi-002', 'menu-001', 'prod-dish', 'M',  20.00, 30),
  ('mi-003', 'menu-001', 'prod-dish', 'G',  22.00, 30),
  -- Bebidas
  ('mi-b01', 'menu-001', 'beb-001',  'UN',  4.50, 50),
  ('mi-b02', 'menu-001', 'beb-002',  'UN',  8.00, 20),
  ('mi-b08', 'menu-001', 'beb-008',  'UN',  8.00, 20);

-- Cardápio 18/07
INSERT INTO menu_items (id, daily_menu_id, product_id, size, price, stock_limit) VALUES
  ('mi-004', 'menu-002', 'prod-dish', 'P',  18.00, 25),
  ('mi-005', 'menu-002', 'prod-dish', 'M',  20.00, 25),
  ('mi-006', 'menu-002', 'prod-dish', 'G',  22.00, 25),
  -- Bebidas
  ('mi-b03', 'menu-002', 'beb-001',  'UN',  4.50, 50),
  ('mi-b04', 'menu-002', 'beb-004',  'UN',  4.50, 30);

-- Cardápio 19/07
INSERT INTO menu_items (id, daily_menu_id, product_id, size, price, stock_limit) VALUES
  ('mi-007', 'menu-003', 'prod-dish', 'P',  18.00, 20),
  ('mi-008', 'menu-003', 'prod-dish', 'M',  20.00, 20),
  ('mi-009', 'menu-003', 'prod-dish', 'G',  22.00, 20),
  -- Bebidas
  ('mi-b05', 'menu-003', 'beb-001',  'UN',  4.50, 50),
  ('mi-b06', 'menu-003', 'beb-006',  'UN',  3.00, 50);

-- ----------------------------------------------------------
-- 5. Admin padrão
--    Senha: admin123 (bcrypt hash gerado offline)
--    Para alterar, use o próprio sistema ou gere novo hash.
-- ----------------------------------------------------------
INSERT IGNORE INTO admin_users (id, username, password_hash) VALUES
  ('admin-001', 'admin', '$2a$10$YCJyAlNOl7j7QGOiMYTMfOgRpw5W1V7vGvF.GGkqTn4Qb6pCHJpDe');

-- ============================================================
-- FIM DO SCRIPT
-- ============================================================
