import Category from '../models/category.model.js';
import Product from '../models/product.model.js';
import Model from '../models/model.model.js';
import Warranty from '../models/warranty.model.js';

// إنشاء فئة جديدة
export const createCategory = async (req, res) => {
  try {
    let category = await Category.create({
      ...req.body,
      createdBy: req.user._id
    });

    // جلب بيانات المستخدم الذي أنشأ الفئة
    category = await category.populate({
      path: 'createdBy',
      select: 'username role' // اسم الحقل في الموديل هو username
    });

    res.status(201).json({
      status: 'success',
      data: category,
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على جميع الفئات
export const getAllCategories = async (req, res) => {
  try {
    // فلتر لجلب البيانات الخاصة بالمستخدم الحالي فقط
    // إذا كان المستخدم admin، يمكنه رؤية كل شيء
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };
    let query = Category.find(filter).populate('createdBy', 'username role');

    // البحث باسم المنتج
    if (req.query.search) {
      query = query.where({ name: { $regex: req.query.search, $options: 'i' } });
    }

    const categories = await query;

    res.status(200).json({
      status: 'success',
      results: categories.length,
      data: categories
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على فئة محددة
export const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الفئة'
      });
    }

    res.status(200).json({
      status: 'success',
      data: category
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// تحديث فئة
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الفئة'
      });
    }

    if (!category.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لتحديث هذه الفئة'
      });
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      status: 'success',
      data: updatedCategory
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// حذف فئة
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الفئة'
      });
    }

    if (!category.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لحذف هذه الفئة'
      });
    }

    // البحث عن جميع المنتجات المرتبطة بهذه الفئة
    const products = await Product.find({ category: req.params.id });

    // حذف جميع الموديلات والضمانات المرتبطة بهذه المنتجات
    for (const product of products) {
      // البحث عن الموديلات المرتبطة بهذا المنتج
      const models = await Model.find({ product: product._id });
      
      for (const model of models) {
        // حذف جميع الضمانات المرتبطة بهذا الموديل
        for (const qrCode of model.qrCodes) {
          if (qrCode.warranty) {
            await Warranty.findByIdAndDelete(qrCode.warranty);
          }
        }
        // حذف الموديل
        await Model.findByIdAndDelete(model._id);
      }
      
      // حذف المنتج
      await Product.findByIdAndDelete(product._id);
    }

    // حذف الفئة
    await Category.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      message: "Category deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};