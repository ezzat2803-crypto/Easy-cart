-- Import once in phpMyAdmin (Import tab).
CREATE DATABASE IF NOT EXISTS easycart CHARACTER SET utf8mb4;
USE easycart;

CREATE TABLE products (
  id INT PRIMARY KEY, name VARCHAR(100) NOT NULL, category VARCHAR(30) NOT NULL,
  price INT NOT NULL, image VARCHAR(60) NOT NULL, badge VARCHAR(30) NOT NULL,
  description VARCHAR(255) NOT NULL, specs VARCHAR(255) NOT NULL
);
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY, full_name VARCHAR(80) NOT NULL, email VARCHAR(120) NOT NULL,
  phone CHAR(11) NOT NULL, city VARCHAR(40) NOT NULL, address VARCHAR(150) NOT NULL,
  notes VARCHAR(250), total INT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE order_items (
  order_id INT NOT NULL, product_id INT NOT NULL, quantity INT NOT NULL, price INT NOT NULL,
  PRIMARY KEY (order_id, product_id),
  FOREIGN KEY (order_id) REFERENCES orders(id), FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO products VALUES
(1, 'Wireless Bluetooth Headphones', 'electronics', 1299, 'headphones.webp', 'Everyday pick', 'Comfortable wireless headphones for music, studying and commuting.', 'Over-ear|Bluetooth|USB-C charging'),
(2, 'Smart Fitness Watch', 'electronics', 1899, 'smartwatch.webp', 'Fresh find', 'A lightweight fitness watch for movement, reminders and everyday wear.', 'Fitness watch|Silicone strap|Bluetooth'),
(3, 'Classic Running Sneakers', 'fashion', 1450, 'sneakers.webp', 'Everyday pick', 'Clean, comfortable sneakers for busy days and relaxed weekends.', 'Running-inspired|Mesh upper|Cream and sage'),
(4, 'Everyday Backpack', 'fashion', 850, 'backpack.webp', 'Great value', 'A practical backpack with plenty of room for your essentials.', 'Day backpack|Nylon|Multiple pockets'),
(5, 'Hydrating Skincare Set', 'beauty', 780, 'skincare.webp', 'Fresh find', 'A coordinated skincare set for a simple daily self-care routine.', 'Three pieces|Bottles and jar|Lightweight feel'),
(6, 'Modern Table Lamp', 'home', 640, 'lamp.webp', 'Cozy pick', 'A sculptural lamp that brings warm light to your space.', 'Table lamp|Warm white|Modern style');
