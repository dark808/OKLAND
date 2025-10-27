import * as authService from '../services/auth.service.js';
import { messages } from '../utils/messages.js';

export const signup = async (req, res) => {
  try {
    // Add createdBy field for tracking
    const userData = {
      ...req.body,
      createdBy: req.user ? req.user._id : req.body._id // If created by admin, use admin's ID
    };

    const { user, token } = await authService.signup(userData);
    res.status(201).json({
      status: 'success',
      data: { user, token }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);
    res.status(200).json({
      status: 'success',
      data: { user, token }
    });
  } catch (error) {
    res.status(401).json({
      status: 'error',
      message: error.message
    });
  }
};

// تسجيل الخروج
export const logout = async (req, res) => {
  try {
    // إبطال التوكن
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'لم يتم توفير رمز الدخول'
      });
    }

    await authService.invalidateToken(token);

    // استخدام اللغة الافتراضية إذا لم يتم تحديد اللغة
    const lang = req.lang || 'ar';

    res.status(200).json({
      status: 'success',
      message: messages[lang].logoutSuccess
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};