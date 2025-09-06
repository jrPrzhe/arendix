// Middleware для проверки прав администратора
const isAdmin = (req, res, next) => {
  try {
    // Проверяем, что пользователь аутентифицирован
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Проверяем роль пользователя
    if (req.user.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Admin access required',
        message: 'Only administrators can access this resource'
      });
    }
    
    // Если все проверки пройдены, продолжаем
    next();
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { isAdmin };
