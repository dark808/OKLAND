import Model from '../models/model.model.js';
import QRCode from 'qrcode';

// إنشاء موديل جديد
export const createModel = async (req, res) => {
  try {
    const model = await Model.create({
      ...req.body,
      createdBy: req.user._id
    });

    // جلب تفاصيل المنتج المربوط مع الـ category
    const populatedModel = await Model.findById(model._id)
      .populate({
        path: 'product',
        populate: {
          path: 'category'
        }
      });

      // إنشاء QR Codes كصور للطباعة
      const qrCodesWithImages = await Promise.all(
        populatedModel.qrCodes.map(async (qr) => {
          // إنشاء رابط التفعيل الكامل لكل QR Code
          const activationUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/activate-warranty/${qr.code}`;
          
          const qrCodeImage = await QRCode.toDataURL(activationUrl, {
            errorCorrectionLevel: 'H',
            type: 'image/png',
            quality: 0.95,
            margin: 2,
            width: 400
          });
          
          return {
            code: qr.code,
            qrCodeImage: qrCodeImage,
            isActive: qr.isActive,
            warrantyDuration: qr.warrantyDuration,
            createdAt: qr.createdAt
          };
        })
      );

    res.status(201).json({
      status: 'success',
      message: `تم إنشاء الموديل بنجاح مع ${populatedModel.qrCodes.length} رمز QR`,
      data: {
        _id: populatedModel._id,
        name: populatedModel.name,
        quantity: populatedModel.quantity,
        product: populatedModel.product,
        qrCodes: qrCodesWithImages,
        totalQRCodes: populatedModel.qrCodes.length,
        createdBy: populatedModel.createdBy,
        createdAt: populatedModel.createdAt
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على جميع الموديلات
export const getAllModels = async (req, res) => {
  try {
    // فلتر لجلب البيانات الخاصة بالمستخدم الحالي فقط
    // إذا كان المستخدم admin، يمكنه رؤية كل شيء (فلتر فارغ)
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const models = await Model.find(filter)
      .populate({
        path: 'product',
        populate: {
          path: 'category'
        }
      })
      .populate('qrCodes.warranty');

    res.status(200).json({
      status: 'success',
      results: models.length,
      data: models
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// الحصول على موديل محدد
export const getModel = async (req, res) => {
  try {
    const model = await Model.findById(req.params.id)
      .populate({
        path: 'product',
        populate: {
          path: 'category'
        }
      })
      .populate('qrCodes.warranty');

    if (!model) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الموديل'
      });
    }

    res.status(200).json({
      status: 'success',
      data: model
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// تحديث موديل
export const updateModel = async (req, res) => {
  try {
    const model = await Model.findById(req.params.id);
    
    if (!model) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الموديل'
      });
    }

    if (!model.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لتحديث هذا الموديل'
      });
    }

    const updatedModel = await Model.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('product')
      .populate('qrCodes.warranty');

    res.status(200).json({
      status: 'success',
      data: updatedModel
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// حذف موديل
export const deleteModel = async (req, res) => {
  try {
    const model = await Model.findById(req.params.id);
    
    if (!model) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الموديل'
      });
    }

    if (!model.canModify(req.user._id, req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لحذف هذا الموديل'
      });
    }

    await Model.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      massage: "Models deleted successfully"
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// إنشاء رموز QR لموديل معين
export const generateQRCodes = async (req, res) => {
  try {
    const model = await Model.findById(req.params.id);
    if (!model) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على الموديل'
      });
    }

    const { quantity, warrantyDuration = 365 } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        status: 'error',
        message: 'يجب تحديد عدد صحيح من رموز QR'
      });
    }

    await model.generateQRCodes(quantity, warrantyDuration);

    // إرجاع آخر QR codes تم إنشاؤها فقط
    const newQRCodes = model.qrCodes.slice(-quantity);

    res.status(200).json({
      status: 'success',
      message: `تم إنشاء ${quantity} رمز QR بمدة ضمان ${warrantyDuration} يوم`,
      data: newQRCodes
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// التحقق من رمز QR وإنشاء ضمان
export const verifyQRCode = async (req, res) => {
  try {
    const model = await Model.findOne({
      'qrCodes.code': req.params.code,
      'qrCodes.isActive': true
    }).populate('product');

    if (!model) {
      return res.status(404).json({
        status: 'error',
        message: 'رمز QR غير صالح أو مستخدم'
      });
    }

    // الحصول على معلومات QR code المحددة
    const qrCodeData = model.qrCodes.find(qr => qr.code === req.params.code);

    res.status(200).json({
      status: 'success',
      data: {
        modelId: model._id,
        productId: model.product._id,
        productName: model.product.name,
        modelName: model.name,
        qrCode: req.params.code,
        warrantyDuration: qrCodeData.warrantyDuration
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};

// طباعة QR codes (فردي أو متعدد)
export const printProductQRCode = async (req, res) => {
  try {
    const { qrCodes } = req.body; // يمكن أن يكون array أو string واحد

    if (!qrCodes || (Array.isArray(qrCodes) && qrCodes.length === 0)) {
      return res.status(400).json({
        status: 'error',
        message: 'يجب إرسال رمز QR واحد على الأقل'
      });
    }

    // التحقق من صلاحيات الوصول
    if (req.user.role !== 'admin' && req.user.role !== 'customer') {
      return res.status(403).json({
        status: 'error',
        message: 'ليس لديك إذن لطباعة QR codes'
      });
    }

    // تحويل إلى array إذا كان string واحد
    const qrCodesArray = Array.isArray(qrCodes) ? qrCodes : [qrCodes];

    const printData = [];

    // معالجة كل QR code
    for (const qrCode of qrCodesArray) {
      const filter = { 'qrCodes.code': qrCode };
      if (req.user.role !== 'admin') {
        filter.createdBy = req.user._id;
      }
      // البحث عن الموديل الذي يحتوي على هذا الـ QR code
      const model = await Model.findOne(filter).populate('product');

      if (!model) {
        continue; // تخطي QR codes غير الصالحة
      }

      const qrCodeData = model.qrCodes.find(qr => qr.code === qrCode);

      // إنشاء رابط التفعيل الكامل
      const activationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/activate-warranty/${qrCode}`;

      // توليد QR Code كصورة base64
      const qrCodeImage = await QRCode.toDataURL(activationUrl, {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        quality: 0.95,
        margin: 2,
        width: 400,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      printData.push({
        qrCodeImage: qrCodeImage,
        qrCode: qrCode,
        productName: model.product.name,
        modelName: model.name,
        warrantyDuration: qrCodeData.warrantyDuration, // مدة الضمان من QR code
        activationUrl: activationUrl,
        isActive: qrCodeData.isActive,
        createdAt: qrCodeData.createdAt
      });
    }

    if (printData.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'لم يتم العثور على أي رموز QR صالحة'
      });
    }

    res.status(200).json({
      status: 'success',
      count: printData.length,
      data: printData
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
};