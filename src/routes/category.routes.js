import express from 'express';
import { protect, restrictTo } from '../middlewares/auth.middleware.js';
import { checkDeletePermission } from '../middlewares/ownership.middleware.js';
import {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory
} from '../controllers/category.controller.js';
import Category from '../models/category.model.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(createCategory)
  .get(getAllCategories);

router
  .route('/:id')
  .get(getCategory)
  .patch(updateCategory)
  .delete(checkDeletePermission(Category), deleteCategory);

export default router;