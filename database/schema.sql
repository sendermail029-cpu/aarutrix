-- Aarutrix website database (MySQL 8 / MariaDB 10.5+)

CREATE TABLE IF NOT EXISTS courses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  category VARCHAR(100) NOT NULL DEFAULT 'General',
  short_description VARCHAR(400) NOT NULL DEFAULT '',
  description TEXT,
  duration VARCHAR(60) NOT NULL DEFAULT '',
  mode VARCHAR(40) NOT NULL DEFAULT 'Offline',
  level VARCHAR(40) NOT NULL DEFAULT 'Beginner',
  language VARCHAR(60) NOT NULL DEFAULT 'Telugu & English',
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  sale_price DECIMAL(10,2) NULL,
  image_url VARCHAR(500) NULL,
  highlights TEXT,
  syllabus MEDIUMTEXT,
  includes_internship TINYINT(1) NOT NULL DEFAULT 0,
  internship_duration VARCHAR(60) NOT NULL DEFAULT '',
  internship_details TEXT,
  term1_amount DECIMAL(10,2) NULL,
  term2_amount DECIMAL(10,2) NULL,
  term3_amount DECIMAL(10,2) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_courses_pub (is_published, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Every admin panel login (shown in Admin -> Security)
CREATE TABLE IF NOT EXISTS admin_logins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(120) NOT NULL,
  method VARCHAR(20) NOT NULL,
  ip VARCHAR(64) NOT NULL DEFAULT '',
  user_agent VARCHAR(300) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_admin_logins_time (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Student accounts (email + password, or Google sign-in)
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL DEFAULT '',
  password_hash VARCHAR(200) NULL,
  google_sub VARCHAR(64) NULL UNIQUE,
  avatar_url VARCHAR(500) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(25) NOT NULL UNIQUE,
  course_id INT UNSIGNED NULL,
  course_title VARCHAR(200) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL DEFAULT '',
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address VARCHAR(255) NOT NULL DEFAULT '',
  city VARCHAR(80) NOT NULL DEFAULT '',
  state VARCHAR(80) NOT NULL DEFAULT '',
  pincode VARCHAR(10) NOT NULL DEFAULT '',
  preferred_branch VARCHAR(60) NOT NULL DEFAULT '',
  user_id INT UNSIGNED NULL,
  payment_type VARCHAR(10) NOT NULL DEFAULT 'FULL',
  term_no TINYINT NULL,
  enrollment_id VARCHAR(25) NULL,
  term_plan VARCHAR(60) NULL,
  status ENUM('PENDING','SUCCESS','FAILED') NOT NULL DEFAULT 'PENDING',
  ap_transaction_id VARCHAR(60) NULL,
  payment_mode VARCHAR(30) NULL,
  gateway_message VARCHAR(255) NULL,
  gateway_response TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_status (status, created_at),
  INDEX idx_orders_enrollment (enrollment_id),
  CONSTRAINT fk_orders_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Course images uploaded from the admin panel (kept in the database so they work on Vercel / Netlify).
CREATE TABLE IF NOT EXISTS uploads (
  name VARCHAR(80) NOT NULL PRIMARY KEY,
  mime VARCHAR(40) NOT NULL,
  data MEDIUMBLOB NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL DEFAULT '',
  phone VARCHAR(20) NOT NULL,
  branch VARCHAR(60) NOT NULL DEFAULT '',
  subject VARCHAR(200) NOT NULL DEFAULT '',
  message TEXT,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
