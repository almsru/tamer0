-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS tamer_fabrics CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- استخدام قاعدة البيانات
USE tamer_fabrics;

-- إنشاء جدول الأقمشة
CREATE TABLE IF NOT EXISTS fabrics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL COMMENT 'اسم القماش',
    color VARCHAR(100) NOT NULL COMMENT 'لون القماش',
    quantity INT NOT NULL COMMENT 'الكمية المتوفرة',
    image_path VARCHAR(500) NOT NULL COMMENT 'مسار صورة القماش',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'تاريخ الإضافة',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'تاريخ التحديث'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='جدول الأقمشة';

-- إنشاء فهارس لتحسين الأداء
CREATE INDEX idx_fabrics_name ON fabrics(name);
CREATE INDEX idx_fabrics_color ON fabrics(color);
CREATE INDEX idx_fabrics_created_at ON fabrics(created_at);

-- إدراج بيانات تجريبية (اختياري)
INSERT INTO fabrics (name, color, quantity, image_path) VALUES
('قماش حرير فاخر', 'أزرق ملكي', 50, '/uploads/sample-silk-blue.jpg'),
('قماش كتان طبيعي', 'أبيض', 75, '/uploads/sample-linen-white.jpg'),
('قماش قطن عالي الجودة', 'أحمر', 100, '/uploads/sample-cotton-red.jpg'),
('قماش صوف ناعم', 'رمادي', 30, '/uploads/sample-wool-gray.jpg'),
('قماش ساتان لامع', 'ذهبي', 25, '/uploads/sample-satin-gold.jpg');

-- عرض الجداول
SHOW TABLES;

-- عرض هيكل جدول الأقمشة
DESCRIBE fabrics;

-- عرض البيانات التجريبية
SELECT * FROM fabrics;
