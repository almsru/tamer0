const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// تكوين قاعدة البيانات
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'tamer_fabrics'
});

// الاتصال بقاعدة البيانات
db.connect((err) => {
  if (err) {
    console.error('خطأ في الاتصال بقاعدة البيانات:', err);
    return;
  }
  console.log('تم الاتصال بقاعدة البيانات بنجاح!');
  
  // إنشاء الجداول
  createTables();
});

// إنشاء الجداول
function createTables() {
  const createFabricsTable = `
    CREATE TABLE IF NOT EXISTS fabrics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      color VARCHAR(100) NOT NULL,
      quantity INT NOT NULL,
      image_path VARCHAR(500) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.query(createFabricsTable, (err) => {
    if (err) {
      console.error('خطأ في إنشاء جدول الأقمشة:', err);
    } else {
      console.log('تم إنشاء جدول الأقمشة بنجاح!');
    }
  });
}

// تكوين Multer لرفع الصور
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'fabric-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('يجب أن يكون الملف صورة!'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

// Routes

// الصفحة الرئيسية
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// إضافة قماش جديد
app.post('/api/fabrics', upload.single('image'), (req, res) => {
  const { name, color, quantity } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !color || !quantity || !imagePath) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const query = 'INSERT INTO fabrics (name, color, quantity, image_path) VALUES (?, ?, ?, ?)';
  db.query(query, [name, color, quantity, imagePath], (err, result) => {
    if (err) {
      console.error('خطأ في إضافة القماش:', err);
      return res.status(500).json({ error: 'خطأ في إضافة القماش' });
    }
    res.json({ 
      success: true, 
      message: 'تم إضافة القماش بنجاح',
      id: result.insertId 
    });
  });
});

// جلب جميع الأقمشة
app.get('/api/fabrics', (req, res) => {
  const query = 'SELECT * FROM fabrics ORDER BY created_at DESC';
  db.query(query, (err, results) => {
    if (err) {
      console.error('خطأ في جلب الأقمشة:', err);
      return res.status(500).json({ error: 'خطأ في جلب الأقمشة' });
    }
    res.json(results);
  });
});

// حذف قماش
app.delete('/api/fabrics/:id', (req, res) => {
  const { id } = req.params;
  
  // جلب مسار الصورة أولاً
  db.query('SELECT image_path FROM fabrics WHERE id = ?', [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ error: 'القماش غير موجود' });
    }
    
    const imagePath = results[0].image_path;
    const fullImagePath = path.join(__dirname, imagePath);
    
    // حذف الصورة من المجلد
    if (fs.existsSync(fullImagePath)) {
      fs.unlinkSync(fullImagePath);
    }
    
    // حذف من قاعدة البيانات
    db.query('DELETE FROM fabrics WHERE id = ?', [id], (err) => {
      if (err) {
        console.error('خطأ في حذف القماش:', err);
        return res.status(500).json({ error: 'خطأ في حذف القماش' });
      }
      res.json({ success: true, message: 'تم حذف القماش بنجاح' });
    });
  });
});

// تحديث قماش
app.put('/api/fabrics/:id', upload.single('image'), (req, res) => {
  const { id } = req.params;
  const { name, color, quantity } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  let query, params;
  
  if (imagePath) {
    // إذا تم رفع صورة جديدة
    query = 'UPDATE fabrics SET name = ?, color = ?, quantity = ?, image_path = ? WHERE id = ?';
    params = [name, color, quantity, imagePath, id];
  } else {
    // إذا لم يتم رفع صورة جديدة
    query = 'UPDATE fabrics SET name = ?, color = ?, quantity = ? WHERE id = ?';
    params = [name, color, quantity, id];
  }

  db.query(query, params, (err) => {
    if (err) {
      console.error('خطأ في تحديث القماش:', err);
      return res.status(500).json({ error: 'خطأ في تحديث القماش' });
    }
    res.json({ success: true, message: 'تم تحديث القماش بنجاح' });
  });
});

// تشغيل الخادم
app.listen(PORT, () => {
  console.log(`الخادم يعمل على المنفذ ${PORT}`);
  console.log(`افتح المتصفح على: http://localhost:${PORT}`);
});
