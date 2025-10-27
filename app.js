import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { setLanguage } from './src/middlewares/language.middleware.js';
// Import routes
import authRoutes from './src/routes/auth.routes.js';
import userRoutes from './src/routes/user.routes.js';
import warrantyRoutes from './src/routes/warranty.routes.js';
import productRoutes from './src/routes/product.routes.js';
import modelRoutes from './src/routes/model.routes.js';
// إضافة استيراد مسارات الفئات
import categoryRoutes from './src/routes/category.routes.js';
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS Configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL // استخدم رابط الواجهة الأمامية في الإنتاج
    : '*', // اسمح للجميع في التطوير
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Use routes
app.use('/api/products', productRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// المسارات
app.use('/api/warranties', warrantyRoutes);

// خدمة الملفات الثابتة
app.use('/uploads', express.static('public/uploads'));

// إضافة استخدام مسارات الفئات
app.use('/api/categories', categoryRoutes);

// استخدام middleware اللغة
app.use(setLanguage);

// Database connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('Connected to MongoDB'))
.catch((err) => console.error('MongoDB connection error:', err));

// Error handling middleware
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'production') {
    // في بيئة الإنتاج، لا تسرب تفاصيل الخطأ
    res.status(err.statusCode).json({
      status: err.status,
      message: 'Something went wrong!'
    });
  } else {
    // في بيئة التطوير، أظهر تفاصيل الخطأ للمساعدة في التصحيح
    res.status(err.statusCode).json({ status: err.status, message: err.message, stack: err.stack });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
