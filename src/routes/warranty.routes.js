import express from 'express';
import { protect, restrictTo, optionalProtect } from '../middlewares/auth.middleware.js';
import { checkDeletePermission } from '../middlewares/ownership.middleware.js';
import upload from '../middlewares/upload.middleware.js';
import {
  createWarranty,
  getAllWarranties,
  getWarranty,
  deleteWarranty,
  printWarrantyQRCode,
  printWarrantyQRCodeByCode
} from '../controllers/warranty.controller.js';
import Warranty from '../models/warranty.model.js';

const router = express.Router();

// مسار تفعيل الضمان (اختياري - للعملاء والموظفين)
router.post('/', optionalProtect, upload.single('invoiceImage'), createWarranty);

// حماية جميع المسارات التالية
router.use(protect);

router.get('/', getAllWarranties);

router
  .route('/:id')
  .get(getWarranty)
  .delete(checkDeletePermission(Warranty), deleteWarranty);

router
  .route('/:id/print-qr')
  .get(printWarrantyQRCode);

router
  .route('/print-qr/by-code')
  .post(printWarrantyQRCodeByCode);

export default router;