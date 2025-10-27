import mongoose from 'mongoose';
import { baseSchema, baseOptions, addOwnership } from './base.model.js';

const warrantySchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    trim: true
  },
  number: {
    type: String,
    required: [true, 'Number is required'],
    trim: true
  },
  branchName: {
    type: String,
    required: [true, 'Branch name is required'],
    trim: true
  },
  branchNumber: {
    type: String,
    required: [true, 'Branch number is required'],
    trim: true
  },
  // invoice: {
  //   type: String,
  //   required: false // جعله اختياري
  // },
  invoiceImage: {
    type: String,
    required: [true, 'Invoice image is required']
  },
  model: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Model',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  duration: {
    type: Number,
    required: [true, 'Warranty duration is required'],
    default: 365 // days
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, baseOptions);

addOwnership(warrantySchema);

// Virtual for expiry date
warrantySchema.virtual('expiryDate').get(function() {
  return new Date(this.startDate.getTime() + this.duration * 24 * 60 * 60 * 1000);
});

// Virtual for remaining days
warrantySchema.virtual('remainingDays').get(function() {
  const now = new Date();
  const diff = this.expiryDate - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

warrantySchema.set('toJSON', { virtuals: true });
warrantySchema.set('toObject', { virtuals: true });

const Warranty = mongoose.model('Warranty', warrantySchema);
export default Warranty;