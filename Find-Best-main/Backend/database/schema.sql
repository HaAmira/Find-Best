CREATE DATABASE IF NOT EXISTS findbest;
USE findbest;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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
);
