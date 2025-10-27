import mongoose from 'mongoose';
import { baseSchema, baseOptions, addOwnership } from './base.model.js';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  watt: {
    type: Number,
    required: [true, 'Watt is required']
  },
  lumen: {
    type: Number,
    required: [true, 'Lumen is required']
  },
  description: {
    type: String
  },
  image: {
    type: String
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  }
}, baseOptions);

addOwnership(productSchema);

const Product = mongoose.model('Product', productSchema);
export default Product;