import multer from 'multer';
import path from 'path';
import fs from 'fs';

// إنشاء المجلدات إذا لم تكن موجودة
const createDirectoryIfNotExists = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// تكوين التخزين
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // تحديد المجلد بناءً على نوع الملف
    let uploadPath = 'public/uploads/products';
    
    if (file.fieldname === 'invoiceImage') {
      uploadPath = 'public/uploads/invoices';
    }
    
    createDirectoryIfNotExists(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// فلتر الملفات
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new Error('يجب أن يكون الملف صورة'), false);
  }
};

// تكوين الرفع
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5 ميجابايت كحد أقصى
  }
});

export default upload;