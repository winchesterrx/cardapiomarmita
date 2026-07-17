require('dotenv').config();
const mysql = require('mysql2/promise');

async function main() {
  const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    console.log('Adicionando customer_phone...');
    await db.query(`ALTER TABLE orders ADD COLUMN customer_phone VARCHAR(20) DEFAULT NULL;`);
    console.log('customer_phone adicionado.');
  } catch (e) {
    if (e.code === 'ER_DUP_FIELDNAME') {
      console.log('customer_phone já existe.');
    } else {
      console.error(e);
    }
  }

  try {
    console.log('Atualizando ENUM de status...');
    await db.query(`ALTER TABLE orders MODIFY COLUMN status ENUM('pendente', 'preparando', 'pronto', 'saiu_entrega', 'concluido', 'cancelado') DEFAULT 'pendente';`);
    console.log('Status atualizado.');
  } catch (e) {
    console.error(e);
  }

  process.exit();
}

main();
