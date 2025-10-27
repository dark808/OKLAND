import express from 'express';
import { getAllUsers, getUserById, updateUser, deleteUser } from '../controllers/user.controller.js';
import { protect, restrictTo } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Protect all routes after this middleware
router.use(protect);

// Admin only routes
router.get('/', restrictTo('admin'), getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id', restrictTo('admin'), updateUser);
router.delete('/:id', deleteUser);

export default router;