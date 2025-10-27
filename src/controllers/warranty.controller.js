import Warranty from '../models/warranty.model.js';
import Model from '../models/model.model.js';
import QRCode from 'qrcode';

// إنشاء ضمان جديد
export const createWarranty = async (req, res) => {
    try {
      const model = await Model.findOne({
        'qrCodes.code': req.body.qrCode,
        'qrCodes.isActive': true
      });
  
      if (!model) {
        return res.status(404).json({
          status: 'error',
          message: 'رمز QR غير صالح أو مستخدم'
        });
      }
  
      const qrCodeIndex = model.qrCodes.findIndex(qr => qr.code === req.body.qrCode);
      const qrCodeData = model.qrCodes[qrCodeIndex];
      
      // التحقق من وجود صورة الفاتورة
      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'يجب إرفاق صورة الفاتورة'
        });
      }

      // استخدام مدة الضمان من QR code
      const warranty = await Warranty.create({
        ...req.body,
        duration: qrCodeData.warrantyDuration, // مدة الضمان من QR code
        invoiceImage: `/uploads/invoices/${req.file.filename}`,
        model: model._id,
        product: model.product,
        createdBy: req.user?._id || null // يمكن أن يكون null للعملاء
      });
  
      // تحديث حالة رمز QR وربطه بالضمان
      model.qrCodes[qrCodeIndex].warranty = warranty._id;
      model.qrCodes[qrCodeIndex].isActive = false;
      await model.save();
  
      // جلب معلومات المنتج والموديل
      const populatedWarranty = await Warranty.findById(warranty._id)
        .populate('product')
        .populate('model');
  
      res.status(201).json({
        status: 'success',
        message: 'تم تفعيل الضمان بنجاح',
        data: {
          warrantyId: populatedWarranty._id,
          productName: populatedWarranty.product.name,
          modelName: populatedWarranty.model.name,
          username: populatedWarranty.username,
          phone: populatedWarranty.number,
          branchName: populatedWarranty.branchName,
          branchNumber: populatedWarranty.branchNumber,
          invoiceImage: populatedWarranty.invoiceImage,
          startDate: populatedWarranty.startDate,
          duration: populatedWarranty.duration,
          expiryDate: populatedWarranty.expiryDate,
          remainingDays: populatedWarranty.remainingDays,
          isActive: populatedWarranty.isActive
        }
      });
    } catch (error) {
      res.status(400).json({
        status: 'error',
        message: error.message
      });
    }
};

// الحصول على جميع الضمانات
export const getAllWarranties = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // فلتر لجلب البيانات الخاصة بالمستخدم الحالي فقط
    // إذا كان المستخدم admin، يمكنه رؤية كل شيء
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    // البحث
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      filter.$or = [
        { username: searchRegex },
        { number: searchRegex },
        { branchName: searchRegex }
      ];
    }

    // البحث بالتاريخ
    if (req.query.date) {
      const searchDate = new Date(req.query.date);
      filter.startDate = {
        $gte: searchDate,
        $lt: new Date(searchDate.getTime() + 24 * 60 * 60 * 1000)
      };
    }

    const total = await Warranty.countDocuments(filter);
    const warranties = await Warranty.find(filter).populate('product').populate('model')
      .sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({
      status: 'success',
      results: warranties.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: warranties
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على ضمان محدد
export const getWarranty = async (req, res) => {
  try {
    const warranty = await Warranty.findById(req.params.id)
      .populate('model')
      .populate('product');

    if (!warranty) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الضمان'
      });
    }

    res.status(200).json({
      status: 'success',
      data: warranty
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// // تحديث ضمان
// export const updateWarranty = async (req, res) => {
//   try {
//     const warranty = await Warranty.findById(req.params.id);
    
//     if (!warranty) {
//       return res.status(404).json({
//         status: 'error',
//         message: 'لم يتم العثور على الضمان'
//       });
//     }

//     if (!warranty.canModify(req.user._id, req.user.role)) {
//       return res.status(403).json({
//         status: 'error',
//         message: 'ليس لديك إذن لتحديث هذا الضمان'
//       });
//     }

//     const updatedWarranty = await Warranty.findByIdAndUpdate(
//       req.params.id,
//       req.body,
//       { new: true, runValidators: true }
//     );

//     res.status(200).json({
//       status: 'success',
//       data: updatedWarranty
//     });
//   } catch (error) {
//     res.status(400).json({
//       status: 'error',
//       message: error.message
//     });
//   }
// };

// حذف ضمان
export const deleteWarranty = async (req, res) => {
  try {
    const warranty = await Warranty.findById(req.params.id);
    
    if (!warranty) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الضمان'
      });
    }

    if (!warranty.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لحذف هذا الضمان'
      });
    }

    await Warranty.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      message: "Warranty deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// طباعة QR Code للضمان باستخدام warranty ID
export const printWarrantyQRCode = async (req, res) => {
  try {
    const warranty = await Warranty.findById(req.params.id)
      .populate('product')
      .populate('model');
    
    if (!warranty) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الضمان'
      });
    }

    // التحقق من صلاحيات الوصول
    if (req.user.role !== 'admin' && req.user.role !== 'employee' && warranty.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن للوصول إلى هذا الضمان'
      });
    }

    // إنشاء بيانات QR Code تحتوي على معلومات الضمان
    const qrData = {
      warrantyId: warranty._id,
      productName: warranty.product.name,
      modelName: warranty.model.name,
      username: warranty.username,
      phone: warranty.number,
      startDate: warranty.startDate,
      expiryDate: warranty.expiryDate,
      duration: warranty.duration,
      isActive: warranty.isActive
    };

    // توليد QR Code كصورة base64
    const qrCodeImage = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      width: 300
    });

    res.status(200).json({
      status: 'success',
      data: {
        qrCode: qrCodeImage,
        warranty: {
          id: warranty._id,
          productName: warranty.product.name,
          modelName: warranty.model.name,
          username: warranty.username,
          phone: warranty.number,
          startDate: warranty.startDate,
          expiryDate: warranty.expiryDate,
          remainingDays: warranty.remainingDays,
          isActive: warranty.isActive
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// طباعة QR Code للضمان باستخدام QR code
export const printWarrantyQRCodeByCode = async (req, res) => {
  try {
    const { qrCode } = req.body;

    if (!qrCode) {
      return res.status(400).json({
        status: 'error',
        message: 'يجب إرسال رمز QR'
      });
    }

    // البحث عن الموديل الذي يحتوي على هذا الـ QR code
    const model = await Model.findOne({
      'qrCodes.code': qrCode
    }).populate('product');

    if (!model) {
      return res.status(404).json({
        status: 'error',
        message: 'رمز QR غير صالح'
      });
    }

    // الحصول على معلومات الـ QR code
    const qrCodeData = model.qrCodes.find(qr => qr.code === qrCode);

    // التحقق من وجود ضمان مرتبط بهذا الـ QR code
    if (!qrCodeData.warranty) {
      return res.status(404).json({
        status: 'error',
        message: 'لا يوجد ضمان مرتبط بهذا الرمز'
      });
    }

    // جلب معلومات الضمان
    const warranty = await Warranty.findById(qrCodeData.warranty)
      .populate('product')
      .populate('model');

    if (!warranty) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الضمان'
      });
    }

    // التحقق من صلاحيات الوصول
    if (req.user.role !== 'admin' && req.user.role !== 'employee' && warranty.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن للوصول إلى هذا الضمان'
      });
    }

    // إنشاء بيانات QR Code تحتوي على معلومات الضمان
    const qrData = {
      qrCode: qrCode,
      warrantyId: warranty._id,
      productName: warranty.product.name,
      modelName: warranty.model.name,
      username: warranty.username,
      phone: warranty.number,
      startDate: warranty.startDate,
      expiryDate: warranty.expiryDate,
      duration: warranty.duration,
      isActive: warranty.isActive
    };

    // توليد QR Code كصورة base64
    const qrCodeImage = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      width: 300
    });

    res.status(200).json({
      status: 'success',
      data: {
        qrCode: qrCodeImage,
        originalQRCode: qrCode,
        warranty: {
          id: warranty._id,
          productName: warranty.product.name,
          modelName: warranty.model.name,
          username: warranty.username,
          phone: warranty.number,
          startDate: warranty.startDate,
          expiryDate: warranty.expiryDate,
          remainingDays: warranty.remainingDays,
          isActive: warranty.isActive
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};