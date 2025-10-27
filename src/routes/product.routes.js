import express from 'express';
import { protect, restrictTo } from '../middlewares/auth.middleware.js';
import { checkDeletePermission } from '../middlewares/ownership.middleware.js';
import upload from '../middlewares/upload.middleware.js';
import {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory
} from '../controllers/product.controller.js';
import Product from '../models/product.model.js';

const router = express.Router();

// حماية جميع المسارات التالية
router.use(protect);

router
  .route('/')
  .post(restrictTo('admin', 'customer'), upload.single('image'), createProduct)
  .get(getAllProducts);

// الحصول على المنتجات حسب الفئة (يجب أن يكون قبل /:id)
router
  .route('/category/:categoryIdentifier')
  .get(getProductsByCategory);

router
  .route('/:id')
  .get(getProduct)
  .patch(restrictTo('admin', 'customer'), upload.single('image'), updateProduct)
  .delete(restrictTo('admin', 'customer'), checkDeletePermission(Product), deleteProduct);

export default router;