require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function run() {
  const conn = await mysql.createConnection({
    host:               process.env.DB_HOST,
    user:               process.env.DB_USER,
    password:           process.env.DB_PASSWORD,
    database:           process.env.DB_NAME,
    port:               parseInt(process.env.DB_PORT) || 3306,
    multipleStatements: true
  });

  console.log("Connected to DB.");

  const sqlPath = path.join(__dirname, '..', 'schema.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log("Executing schema...");
  try {
    await conn.query(sql);
    console.log("Schema executed successfully.");
  } catch(e) {
    console.error("Error executing schema:", e);
  }

  await conn.end();
}

run();
