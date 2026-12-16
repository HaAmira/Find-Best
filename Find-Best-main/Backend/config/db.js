const mysql = require("mysql2/promise");

const DB_NAME = process.env.DB_NAME || "findbest";

let pool = null;

const getDbConfig = (includeDatabase = true) => {
  const host = process.env.DB_HOST || "localhost";
  const useSsl =
    process.env.DB_SSL === "true" ||
    (process.env.DB_SSL !== "false" && host.includes("tidbcloud.com"));

  const config = {
    host,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
  if (useSsl) {
    config.ssl = {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    };
  }
  if (includeDatabase) {
    config.database = DB_NAME;
  }
  return config;
};

/**
 * Ensures the MySQL database and required tables exist, then initializes the pool.
 */
const initDatabase = async () => {
  const safeDbName = DB_NAME.replace(/`/g, "``");
  const setupConn = await mysql.createConnection(getDbConfig(false));
  try {
    await setupConn.query(`CREATE DATABASE IF NOT EXISTS \`${safeDbName}\``);
  } catch (err) {
    if (err.code !== "ER_DBACCESS_DENIED_ERROR") {
      throw err;
    }
  } finally {
    await setupConn.end();
  }

  pool = mysql.createPool(getDbConfig(true));

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      category ENUM('smartphone', 'clothing', 'grocery', 'medicine', 'ai') NOT NULL,
      title VARCHAR(500) NOT NULL,
      price VARCHAR(50) DEFAULT NULL,
      mrp VARCHAR(50) DEFAULT NULL,
      image TEXT DEFAULT NULL,
      product_url TEXT NOT NULL,
      product_url_hash CHAR(64) NOT NULL,
      scrap_from VARCHAR(100) DEFAULT NULL,
      meta_json JSON DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_user_product (user_id, product_url_hash),
      CONSTRAINT fk_favorites_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
    )
  `);

  console.log(`MySQL connected and tables verified (${DB_NAME})`);
  return pool;
};

const getPool = async () => {
  if (!pool) {
    await initDatabase();
  }
  return pool;
};

module.exports = { initDatabase, getPool };
