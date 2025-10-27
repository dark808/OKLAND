export const setLanguage = (req, res, next) => {
  const lang = req.headers['accept-language'] || 'ar';
  req.lang = ['ar', 'en', 'zh'].includes(lang) ? lang : 'ar';
  next();
};