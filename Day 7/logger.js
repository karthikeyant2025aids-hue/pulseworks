const logger = (req, res, next) => {
  console.log('LOGGER MIDDLEWARE EXECUTED');
  console.log('URL METHOD:', req.method);
  console.log('URL:', req.originalUrl);
  next();
};

export const adminOnly = (req, res, next) => {
  if (req.body?.role !== 'admin') {
    return res.status(403).json({
      message: 'Only admin can perform this action. You cannot access this resource.'
    });
  }

  next();
};

console.log('LOGGER MIDDLEWARE LOADED');
export default logger;