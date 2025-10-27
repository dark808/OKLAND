import express from 'express';
import { protect, restrictTo } from '../middlewares/auth.middleware.js';
import { checkDeletePermission } from '../middlewares/ownership.middleware.js';
import {
  createModel,
  getAllModels,
  getModel,
  updateModel,
  deleteModel,
  verifyQRCode,
  printProductQRCode
} from '../controllers/model.controller.js';
import Model from '../models/model.model.js';

const router = express.Router();

// مسار التحقق من QR code بدون authentication (للعملاء)
router.get('/verify-qr/:code', verifyQRCode);

// حماية جميع المسارات التالية
router.use(protect);

// تم إلغاء route إنشاء QR Codes لأنها تُنشأ تلقائياً عند إنشاء Model
// router.post('/:id/qr-codes', restrictTo('admin'), generateQRCodes);
router.post('/print-qr', printProductQRCode);

router
  .route('/')
  .post(restrictTo('admin', 'customer'), createModel)
  .get(getAllModels);

router
  .route('/:id')
  .get(getModel)
  .patch(restrictTo('admin', 'customer'), updateModel)
  .delete(restrictTo('admin', 'customer'), checkDeletePermission(Model), deleteModel);

export default router;