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
    await conn.query("ALTER TABLE order_items ADD COLUMN extras TEXT;");
    console.log('Column added');
  } catch(e) {
    if (e.code === 'ER_DUP_FIELDNAME') console.log('Column already exists');
    else console.error(e);
  }
  await conn.end();
}
run();
