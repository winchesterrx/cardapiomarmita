require('dotenv').config({path: './.env'});
const mysql = require('mysql2/promise');
async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306
  });
  try {
    await conn.query("INSERT IGNORE INTO products (id, name, description, category, is_active) VALUES ('ext-001', 'Ovo Frito', 'Ovinho frito na hora com gema mole', 'adicional', 1)");
    await conn.query("INSERT IGNORE INTO products (id, name, description, category, is_active) VALUES ('ext-002', 'Farofa de Bacon', 'Farofinha crocante com bacon em cubos', 'adicional', 1)");
    await conn.query("INSERT IGNORE INTO menu_items (id, daily_menu_id, product_id, size, price, stock_limit) VALUES ('mi-ext-01', 'menu-001', 'ext-001', 'UN', 2.00, 50)");
    await conn.query("INSERT IGNORE INTO menu_items (id, daily_menu_id, product_id, size, price, stock_limit) VALUES ('mi-ext-02', 'menu-001', 'ext-002', 'UN', 3.50, 50)");
    console.log('Adicionais inseridos no banco e no cardapio 001!');
  } catch(e) {
    console.error(e);
  }
  await conn.end();
}
run();
