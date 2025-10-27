import mongoose from 'mongoose';
import { baseSchema, baseOptions, addOwnership } from './base.model.js';
import crypto from 'crypto';

const modelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Model name is required'],
    trim: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  qrCodes: [{
    code: String,
    isActive: {
      type: Boolean,
      default: true
    },
    warranty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warranty'
    },
    warrantyDuration: {
      type: Number,
      default: 365,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
});

// دالة مساعدة لإنشاء رمز QR فريد
const generateUniqueQRCode = () => {
  return crypto.randomBytes(16).toString('hex');
};

// إضافة دالة لإنشاء رموز QR متعددة
modelSchema.methods.generateQRCodes = function(quantity, warrantyDuration = 365) {
  const newQRCodes = [];
  for (let i = 0; i < quantity; i++) {
    newQRCodes.push({
      code: generateUniqueQRCode(),
      isActive: true,
      warrantyDuration: warrantyDuration
    });
  }
  this.qrCodes.push(...newQRCodes);
  return this.save();
};

// إنشاء QR Codes تلقائياً عند إنشاء Model جديد
modelSchema.pre('save', function(next) {
  // فقط عند إنشاء model جديد (ليس عند التحديث)
  if (this.isNew && this.quantity > 0 && this.qrCodes.length === 0) {
    for (let i = 0; i < this.quantity; i++) {
      this.qrCodes.push({
        code: generateUniqueQRCode(),
        isActive: true,
        warrantyDuration: 365
      });
    }
  }
  next();
});

// إضافة فهرس على حقل الكود داخل مصفوفة QR Codes لتسريع البحث بشكل كبير
modelSchema.index({ 'qrCodes.code': 1 });

addOwnership(modelSchema);

const Model = mongoose.model('Model', modelSchema);
export default Model;