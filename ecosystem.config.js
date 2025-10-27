module.exports = {
  apps: [
    {
      name: 'okland', // اسم التطبيق الخاص بك
      script: 'app.js', // الملف الرئيسي لبدء التشغيل
      instances: 'max', // سيقوم بتشغيل عدد من النسخ بناءً على عدد أنوية المعالج
      exec_mode: 'cluster', // وضع التشغيل كـ cluster لزيادة الأداء
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};