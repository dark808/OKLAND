import Product from '../models/product.model.js';
import Category from '../models/category.model.js';

// إنشاء منتج جديد
export const createProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      createdBy: req.user._id
    };

    // إضافة مسار الصورة إذا تم رفعها
    if (req.file) {
      productData.image = `/uploads/products/${req.file.filename}`;
    }

    const product = await Product.create(productData);

    res.status(201).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// تحديث منتج
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على المنتج'
      });
    }

    if (!product.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لتحديث هذا المنتج'
      });
    }

    const updateData = { ...req.body };

    // تحديث الصورة إذا تم رفع صورة جديدة
    if (req.file) {
      updateData.image = `/uploads/products/${req.file.filename}`;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category');

    res.status(200).json({
      status: 'success',
      data: updatedProduct
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على جميع المنتجات
export const getAllProducts = async (req, res) => {
  try {
    // فلتر لجلب البيانات الخاصة بالمستخدم الحالي فقط
    // إذا كان المستخدم admin، يمكنه رؤية كل شيء (فلتر فارغ)
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    // التحقق من وجود فلتر للفئة في الطلب
    if (req.query.category) {
      filter.category = req.query.category;
    }

    const products = await Product.find(filter)
      .populate('category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: products.length,
      data: products
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على جميع المنتجات حسب الفئة
export const getProductsByCategory = async (req, res) => {
  try {
    const { categoryIdentifier } = req.params;

    let category;
    
    // محاولة البحث بالـ ID أولاً
    if (categoryIdentifier.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(categoryIdentifier);
    }
    
    // إذا لم يتم العثور عليها، ابحث بالاسم (case-insensitive)
    if (!category) {
      category = await Category.findOne({ 
        name: { $regex: new RegExp(`^${categoryIdentifier}$`, 'i') }
      });
    }

    if (!category) {
      // إرجاع جميع الفئات المتاحة للمساعدة
      const allCategories = await Category.find({}, 'name');
      return res.status(404).json({
        status: 'error',
        message: `لم يتم العثور على الفئة: ${categoryIdentifier}`,
        availableCategories: allCategories.map(c => c.name)
      });
    }

    // جلب جميع المنتجات التي تنتمي لهذه الفئة
    const products = await Product.find({ category: category._id }).populate('category');

    res.status(200).json({
      status: 'success',
      results: products.length,
      categoryName: category.name,
      data: products
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على منتج محدد
export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');

    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على المنتج'
      });
    }

    res.status(200).json({
      status: 'success',
      data: product
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// حذف منتج
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على المنتج'
      });
    }

    if (!product.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لحذف هذا المنتج'
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      message: 'Products deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};