const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "todo_user",
  password: process.env.DB_PASSWORD || "todo_password",
  database: process.env.DB_NAME || "todo_db",
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

async function query(text, params) {
  return pool.query(text, params);
}

async function healthCheck() {
  await query("SELECT 1");
}

async function close() {
  await pool.end();
}

module.exports = {
  query,
  healthCheck,
  close,
};
