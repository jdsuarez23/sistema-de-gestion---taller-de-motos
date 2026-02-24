
-- SCRIPT SQL - Base de Datos Taller de Motos


-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS taller_motos
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE taller_motos;

-- ============================================
-- TABLA: clients (Clientes)
-- ============================================
CREATE TABLE IF NOT EXISTS clients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_phone (phone),
    INDEX idx_email (email)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: bikes (Motos)
-- ============================================
CREATE TABLE IF NOT EXISTS bikes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plate VARCHAR(10) NOT NULL UNIQUE,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(50) NOT NULL,
    cylinder VARCHAR(10) NULL COMMENT 'Cilindraje (ej: 150cc, 250cc)',
    client_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_bike_client FOREIGN KEY (client_id) 
        REFERENCES clients(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    
    INDEX idx_plate (plate),
    INDEX idx_client_id (client_id)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: work_orders (Órdenes de Trabajo)
-- ============================================
CREATE TABLE IF NOT EXISTS work_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    moto_id INT NOT NULL,
    entry_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fault_description TEXT NOT NULL,
    status ENUM('RECIBIDA', 'DIAGNOSTICO', 'EN_PROCESO', 'LISTA', 'ENTREGADA', 'CANCELADA') 
        NOT NULL DEFAULT 'RECIBIDA',
    total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_order_bike FOREIGN KEY (moto_id) 
        REFERENCES bikes(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    
    INDEX idx_moto_id (moto_id),
    INDEX idx_status (status),
    INDEX idx_entry_date (entry_date)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: order_items (Ítems de Orden)
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    work_order_id INT NOT NULL,
    type ENUM('MANO_OBRA', 'REPUESTO') NOT NULL,
    description VARCHAR(255) NOT NULL,
    count INT NOT NULL CHECK (count > 0),
    unit_value DECIMAL(10, 2) NOT NULL CHECK (unit_value >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_item_order FOREIGN KEY (work_order_id) 
        REFERENCES work_orders(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    INDEX idx_work_order_id (work_order_id),
    INDEX idx_type (type)
) ENGINE=InnoDB;

-- ============================================
-- VISTA: Resumen de órdenes de trabajo
-- ============================================
CREATE OR REPLACE VIEW vw_work_orders_summary AS
SELECT 
    wo.id AS order_id,
    wo.entry_date,
    wo.status,
    wo.total,
    wo.fault_description,
    b.plate,
    b.brand,
    b.model,
    c.id AS client_id,
    c.name AS client_name,
    c.phone AS client_phone,
    (SELECT COUNT(*) FROM order_items WHERE work_order_id = wo.id) AS items_count
FROM work_orders wo
JOIN bikes b ON wo.moto_id = b.id
JOIN clients c ON b.client_id = c.id;

-- ============================================
-- COMENTARIOS ADICIONALES
-- ============================================
-- Flujo de estados permitido:
-- RECIBIDA → DIAGNOSTICO → EN_PROCESO → LISTA → ENTREGADA
-- CANCELADA puede alcanzarse desde cualquier estado excepto ENTREGADA
