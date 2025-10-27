import mongoose from 'mongoose';
import { baseSchema, baseOptions, addOwnership } from './base.model.js';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'اسم الفئة مطلوب'],
    trim: true,
    unique: true
  },
  description: {
    type: String
  }
}, baseOptions);

addOwnership(categorySchema);

const Category = mongoose.model('Category', categorySchema);
export default Category;