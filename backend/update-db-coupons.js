require('dotenv').config();
const mysql = require('mysql2/promise');

async function main() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    console.log('Criando tabela settings...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS settings (
        setting_key   VARCHAR(50)  NOT NULL,
        setting_value VARCHAR(255) NOT NULL,
        PRIMARY KEY (setting_key)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    
    // Inserindo valor padrao de store_open e delivery_fee se nao existirem
    await db.query(`
      INSERT IGNORE INTO settings (setting_key, setting_value) VALUES 
      ('delivery_fee', '5.00'),
      ('store_open', 'true');
    `);
    console.log('Tabela settings criada com sucesso.');

    console.log('Criando tabela coupons...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS coupons (
        id          VARCHAR(36)   NOT NULL,
        code        VARCHAR(50)   NOT NULL,
        type        VARCHAR(20)   NOT NULL DEFAULT 'fixed',
        value       DECIMAL(10,2) DEFAULT NULL,
        is_active   TINYINT(1)    NOT NULL DEFAULT 1,
        created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_code (code)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('Tabela coupons criada com sucesso.');

    console.log('Alterando tabela orders (adicionando coupon_id e discount_amount)...');
    try {
      await db.query(`ALTER TABLE orders ADD COLUMN coupon_id VARCHAR(36) DEFAULT NULL;`);
      await db.query(`ALTER TABLE orders ADD CONSTRAINT fk_order_coupon FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE SET NULL;`);
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') console.log('coupon_id já existe.');
      else console.error(e);
    }
    
    try {
      await db.query(`ALTER TABLE orders ADD COLUMN discount_amount DECIMAL(10,2) DEFAULT 0.00;`);
    } catch (e) {
      if (e.code === 'ER_DUP_FIELDNAME') console.log('discount_amount já existe.');
      else console.error(e);
    }
    
    console.log('Tabela orders atualizada.');
  } catch (e) {
    console.error('Erro na migração:', e);
  } finally {
    await db.end();
  }
}

main();
