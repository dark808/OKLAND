# 📚 دليل اختبار API الكامل - نظام الضمانات

## 🔐 المصادقة (Authentication)

### 1. تسجيل مستخدم جديد
```
POST /api/auth/signup
```
**Headers:**
```
Content-Type: application/json
```
**Body:**
```json
{
  "name": "أحمد محمد",
  "email": "admin@example.com",
  "password": "password123",
  "role": "admin"
}
```
**Response:**
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "أحمد محمد",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

---

### 2. تسجيل الدخول
```
POST /api/auth/login
```
**Headers:**
```
Content-Type: application/json
```
**Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```
**Response:**
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "أحمد محمد",
      "email": "admin@example.com",
      "role": "admin"
    }
  }
}
```

---

### 3. تسجيل الخروج
```
POST /api/auth/logout
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "message": "Logged out successfully"
}
```

---

## 👥 المستخدمين (Users)

### 1. الحصول على جميع المستخدمين (Admin فقط)
```
GET /api/users
```
**Headers:**
```
Authorization: Bearer <admin-token>
```
**Response:**
```json
{
  "status": "success",
  "results": 5,
  "data": [
    {
      "_id": "...",
      "name": "أحمد محمد",
      "email": "admin@example.com",
      "role": "admin"
    }
  ]
}
```

---

### 2. الحصول على مستخدم محدد
```
GET /api/users/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "أحمد محمد",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

### 3. تحديث مستخدم (Admin فقط)
```
PATCH /api/users/:id
```
**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: application/json
```
**Body:**
```json
{
  "name": "أحمد محمد المحدث",
  "role": "employee"
}
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "أحمد محمد المحدث",
    "role": "employee"
  }
}
```

---

### 4. حذف مستخدم
```
DELETE /api/users/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "message": "User deleted successfully"
}
```

---

## 🏷️ الفئات (Categories)

### 1. إنشاء فئة جديدة
```
POST /api/categories
```
**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```
**Body:**
```json
{
  "name": "إلكترونيات",
  "description": "أجهزة إلكترونية"
}
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "إلكترونيات",
    "description": "أجهزة إلكترونية",
    "createdBy": "507f1f77bcf86cd799439011"
  }
}
```

---

### 2. الحصول على جميع الفئات
```
GET /api/categories
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "results": 3,
  "data": [
    {
      "_id": "...",
      "name": "إلكترونيات",
      "description": "أجهزة إلكترونية"
    }
  ]
}
```

---

### 3. الحصول على فئة محددة
```
GET /api/categories/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "إلكترونيات",
    "description": "أجهزة إلكترونية"
  }
}
```

---

### 4. تحديث فئة
```
PATCH /api/categories/:id
```
**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```
**Body:**
```json
{
  "name": "إلكترونيات محدثة",
  "description": "وصف جديد"
}
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "إلكترونيات محدثة",
    "description": "وصف جديد"
  }
}
```

---

### 5. حذف فئة
```
DELETE /api/categories/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "message": "Category deleted successfully"
}
```

---

## 📦 المنتجات (Products)

### 1. إنشاء منتج جديد (Admin فقط)
```
POST /api/products
```
**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data
```
**Body (form-data):**
```
name: "iPhone 15 Pro"
description: "أحدث هاتف من آبل"
category: "507f1f77bcf86cd799439011"
image: [اختر صورة]
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "iPhone 15 Pro",
    "description": "أحدث هاتف من آبل",
    "category": "507f1f77bcf86cd799439011",
    "image": "/uploads/products/...",
    "createdBy": "..."
  }
}
```

---

### 2. الحصول على جميع المنتجات
```
GET /api/products
```
**Headers:**
```
Authorization: Bearer <token>
```
**Query Parameters (اختياري):**
```
?page=1&limit=10&search=iPhone
```
**Response:**
```json
{
  "status": "success",
  "results": 5,
  "data": [
    {
      "_id": "...",
      "name": "iPhone 15 Pro",
      "description": "أحدث هاتف من آبل",
      "image": "/uploads/products/...",
      "category": {
        "_id": "...",
        "name": "إلكترونيات"
      }
    }
  ]
}
```

---

### 3. الحصول على منتج محدد
```
GET /api/products/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "iPhone 15 Pro",
    "description": "أحدث هاتف من آبل",
    "image": "/uploads/products/...",
    "category": {
      "_id": "...",
      "name": "إلكترونيات"
    }
  }
}
```

---

### 4. تحديث منتج (Admin فقط)
```
PATCH /api/products/:id
```
**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data
```
**Body (form-data):**
```
name: "iPhone 15 Pro Max"
description: "وصف محدث"
image: [اختر صورة جديدة - اختياري]
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "iPhone 15 Pro Max",
    "description": "وصف محدث"
  }
}
```

---

### 5. حذف منتج (Admin فقط)
```
DELETE /api/products/:id
```
**Headers:**
```
Authorization: Bearer <admin-token>
```
**Response:**
```json
{
  "status": "success",
  "message": "Product deleted successfully"
}
```

---

## 📱 الموديلات (Models)

### 1. إنشاء موديل جديد (Admin فقط)
```
POST /api/models
```
**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: application/json
```
**Body:**
```json
{
  "name": "256GB Black",
  "product": "507f1f77bcf86cd799439011",
  "quantity": 100
}
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "256GB Black",
    "product": "507f1f77bcf86cd799439011",
    "quantity": 100,
    "qrCodes": [],
    "createdBy": "..."
  }
}
```

---

### 2. الحصول على جميع الموديلات
```
GET /api/models
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "results": 3,
  "data": [
    {
      "_id": "...",
      "name": "256GB Black",
      "product": {
        "_id": "...",
        "name": "iPhone 15 Pro"
      },
      "quantity": 100,
      "qrCodes": []
    }
  ]
}
```

---

### 3. الحصول على موديل محدد
```
GET /api/models/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "256GB Black",
    "product": {
      "_id": "...",
      "name": "iPhone 15 Pro"
    },
    "quantity": 100,
    "qrCodes": [
      {
        "code": "abc123...",
        "isActive": true,
        "warrantyDuration": 365
      }
    ]
  }
}
```

---

### 4. تحديث موديل (Admin فقط)
```
PATCH /api/models/:id
```
**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: application/json
```
**Body:**
```json
{
  "name": "512GB Black",
  "quantity": 150
}
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "name": "512GB Black",
    "quantity": 150
  }
}
```

---

### 5. حذف موديل (Admin فقط)
```
DELETE /api/models/:id
```
**Headers:**
```
Authorization: Bearer <admin-token>
```
**Response:**
```json
{
  "status": "success",
  "message": "Model deleted successfully"
}
```

---

### 6. توليد QR Codes للموديل (Admin فقط)
```
POST /api/models/:id/qr-codes
```
**Headers:**
```
Authorization: Bearer <admin-token>
Content-Type: application/json
```
**Body:**
```json
{
  "quantity": 10,
  "warrantyDuration": 365
}
```
**ملاحظة:** `warrantyDuration` بالأيام:
- `365` = سنة واحدة
- `730` = سنتين
- `30` = شهر
- `7` = أسبوع

**Response:**
```json
{
  "status": "success",
  "message": "تم إنشاء 10 رمز QR بمدة ضمان 365 يوم",
  "data": [
    {
      "code": "abc123def456...",
      "isActive": true,
      "warrantyDuration": 365,
      "createdAt": "2025-10-17T..."
    }
  ]
}
```

---

### 7. التحقق من QR Code
```
GET /api/models/verify-qr/:code
```
**Headers:**
```
Authorization: Bearer <token>
```
**مثال:**
```
GET /api/models/verify-qr/abc123def456
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "modelId": "...",
    "productId": "...",
    "productName": "iPhone 15 Pro",
    "modelName": "256GB Black",
    "qrCode": "abc123def456",
    "warrantyDuration": 365
  }
}
```

---

### 8. طباعة QR Codes (فردي أو متعدد)
```
POST /api/models/print-qr
```
**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**طباعة QR واحد:**
```json
{
  "qrCodes": "abc123def456"
}
```

**طباعة عدة QR codes:**
```json
{
  "qrCodes": [
    "abc123def456",
    "xyz789ghi012",
    "mno345pqr678"
  ]
}
```

**Response:**
```json
{
  "status": "success",
  "count": 3,
  "data": [
    {
      "qrCodeImage": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
      "qrCode": "abc123def456",
      "productName": "iPhone 15 Pro",
      "modelName": "256GB Black",
      "warrantyDuration": 365,
      "activationUrl": "http://localhost:3000/activate-warranty/abc123def456",
      "isActive": true,
      "createdAt": "2025-10-17T..."
    }
  ]
}
```

---

## ✅ الضمانات (Warranties)

### 1. تفعيل ضمان جديد (للعملاء والموظفين)
```
POST /api/warranties
```

**الحالة 1: العميل يفعّل بنفسه (بدون حساب)**

**Headers:**
```
Content-Type: multipart/form-data
(لا تضع Authorization)
```

**Body (form-data):**
```
qrCode: "abc123def456"
username: "أحمد محمد"
number: "01234567890"
invoice: "Branch Cairo - INV-001"
invoiceImage: [اختر صورة الفاتورة]
```

**الحالة 2: موظف/مدير يفعّل للعميل**

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body (form-data):**
```
qrCode: "abc123def456"
username: "أحمد محمد"
number: "01234567890"
invoice: "Branch Cairo - INV-001"
invoiceImage: [اختر صورة الفاتورة]
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "productName": "iPhone 15 Pro",
    "modelName": "256GB Black",
    "username": "أحمد محمد",
    "phone": "01234567890",
    "invoiceImage": "/uploads/invoices/...",
    "duration": 365,
    "expiryDate": "10/17/2026"
  }
}
```

---

### 2. الحصول على جميع الضمانات
```
GET /api/warranties
```
**Headers:**
```
Authorization: Bearer <token>
```
**Query Parameters (اختياري):**
```
?page=1&limit=10&search=أحمد&date=2025-10-17
```
**Response:**
```json
{
  "status": "success",
  "results": 10,
  "total": 50,
  "pages": 5,
  "currentPage": 1,
  "data": [
    {
      "_id": "...",
      "username": "أحمد محمد",
      "number": "01234567890",
      "invoice": "Branch Cairo - INV-001",
      "invoiceImage": "/uploads/invoices/...",
      "product": {
        "_id": "...",
        "name": "iPhone 15 Pro"
      },
      "model": {
        "_id": "...",
        "name": "256GB Black"
      },
      "startDate": "2025-10-17T...",
      "duration": 365,
      "expiryDate": "2026-10-17T...",
      "remainingDays": 365,
      "isActive": true,
      "createdBy": {
        "_id": "...",
        "name": "موظف",
        "role": "employee"
      }
    }
  ]
}
```

---

### 3. الحصول على ضمان محدد
```
GET /api/warranties/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "username": "أحمد محمد",
    "number": "01234567890",
    "invoice": "Branch Cairo - INV-001",
    "invoiceImage": "/uploads/invoices/...",
    "product": {
      "_id": "...",
      "name": "iPhone 15 Pro"
    },
    "model": {
      "_id": "...",
      "name": "256GB Black"
    },
    "startDate": "2025-10-17T...",
    "duration": 365,
    "expiryDate": "2026-10-17T...",
    "remainingDays": 365,
    "isActive": true
  }
}
```

---

### 4. حذف ضمان
```
DELETE /api/warranties/:id
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "message": "Warranty deleted successfully"
}
```

---

### 5. طباعة QR للضمان (بـ Warranty ID)
```
GET /api/warranties/:id/print-qr
```
**Headers:**
```
Authorization: Bearer <token>
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "warranty": {
      "id": "...",
      "productName": "iPhone 15 Pro",
      "modelName": "256GB Black",
      "username": "أحمد محمد",
      "phone": "01234567890",
      "startDate": "2025-10-17T...",
      "expiryDate": "2026-10-17T...",
      "remainingDays": 365,
      "isActive": true
    }
  }
}
```

---

### 6. طباعة QR للضمان (بـ QR Code)
```
POST /api/warranties/print-qr/by-code
```
**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```
**Body:**
```json
{
  "qrCode": "abc123def456"
}
```
**Response:**
```json
{
  "status": "success",
  "data": {
    "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
    "originalQRCode": "abc123def456",
    "warranty": {
      "id": "...",
      "productName": "iPhone 15 Pro",
      "modelName": "256GB Black",
      "username": "أحمد محمد",
      "phone": "01234567890",
      "startDate": "2025-10-17T...",
      "expiryDate": "2026-10-17T...",
      "remainingDays": 365,
      "isActive": true
    }
  }
}
```

---

## 🔄 سيناريو كامل للاختبار:

### الخطوة 1: تسجيل الدخول كـ Admin
```
POST /api/auth/login
Body: { "email": "admin@example.com", "password": "password123" }
→ احفظ الـ token
```

### الخطوة 2: إنشاء فئة
```
POST /api/categories
Headers: Authorization: Bearer <token>
Body: { "name": "إلكترونيات" }
→ احفظ الـ category ID
```

### الخطوة 3: إنشاء منتج
```
POST /api/products
Headers: Authorization: Bearer <token>
Body: { "name": "iPhone 15 Pro", "category": "<category-id>" }
→ احفظ الـ product ID
```

### الخطوة 4: إنشاء موديل
```
POST /api/models
Headers: Authorization: Bearer <token>
Body: { "name": "256GB Black", "product": "<product-id>", "quantity": 100 }
→ احفظ الـ model ID
```

### الخطوة 5: توليد QR Codes
```
POST /api/models/<model-id>/qr-codes
Headers: Authorization: Bearer <token>
Body: { "quantity": 10, "warrantyDuration": 365 }
→ احفظ QR codes
```

### الخطوة 6: طباعة QR Codes
```
POST /api/models/print-qr
Headers: Authorization: Bearer <token>
Body: { "qrCodes": ["abc123...", "def456..."] }
→ احصل على صور QR للطباعة
```

### الخطوة 7: العميل يفعّل الضمان
```
POST /api/warranties
Headers: (بدون Authorization)
Body: { "qrCode": "abc123...", "username": "أحمد", "number": "0123...", "invoice": "INV-001", "invoiceImage": [file] }
→ الضمان يُفعّل بنجاح
```

### الخطوة 8: عرض الضمانات في Dashboard
```
GET /api/warranties
Headers: Authorization: Bearer <token>
→ عرض جميع الضمانات
```

---

## 📊 ملخص الصلاحيات:

| Endpoint | Public | Employee | Admin |
|----------|--------|----------|-------|
| POST /api/auth/signup | ✅ | ✅ | ✅ |
| POST /api/auth/login | ✅ | ✅ | ✅ |
| POST /api/warranties | ✅ | ✅ | ✅ |
| GET /api/warranties | ❌ | ✅ | ✅ |
| POST /api/products | ❌ | ❌ | ✅ |
| POST /api/models | ❌ | ❌ | ✅ |
| POST /api/models/:id/qr-codes | ❌ | ❌ | ✅ |
| POST /api/models/print-qr | ❌ | ✅ | ✅ |

---

## 🎯 نصائح الاختبار:

1. **استخدم Postman** لتسهيل الاختبار
2. **احفظ الـ tokens** في Environment Variables
3. **اختبر كل الحالات**: نجاح، فشل، صلاحيات
4. **تحقق من قاعدة البيانات** بعد كل عملية
5. **اختبر الصور** - تأكد من رفع ملفات صحيحة

---

**جميع الـ Routes جاهزة للاختبار!** 🚀
