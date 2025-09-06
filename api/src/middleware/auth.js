const jwt = require('jsonwebtoken');

// Middleware для проверки JWT токена
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  console.log('🔐 Проверка токена аутентификации:', {
    hasAuthHeader: !!authHeader,
    hasToken: !!token,
    url: req.url,
    method: req.method
  });

  if (!token) {
    console.log('❌ Токен отсутствует');
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Токен успешно декодирован:', {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role
    });
    
    // Маппинг полей для совместимости
    req.user = {
      id: decoded.userId, // Основное поле для совместимости
      userId: decoded.userId, // Оригинальное поле из токена
      email: decoded.email,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    console.error('❌ JWT verification error:', error);
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Middleware для проверки роли
const requireRole = (roles) => {
  return (req, res, next) => {
    console.log('👤 Проверка роли пользователя:', {
      userId: req.user?.userId,
      userRole: req.user?.role,
      requiredRoles: roles,
      url: req.url
    });

    if (!req.user) {
      console.log('❌ Пользователь не аутентифицирован');
      return res.status(401).json({ 
        error: 'Требуется аутентификация' 
      });
    }

    if (!roles.includes(req.user.role)) {
      console.log('❌ Недостаточно прав:', {
        userRole: req.user.role,
        requiredRoles: roles
      });
      return res.status(403).json({ 
        error: 'Недостаточно прав для выполнения операции' 
      });
    }

    console.log('✅ Роль пользователя подтверждена');
    next();
  };
};

// Middleware для проверки подтверждения email
const requireEmailVerification = (req, res, next) => {
  if (!req.user.email_verified) {
    return res.status(403).json({ 
      error: 'Требуется подтверждение email адреса' 
    });
  }
  next();
};

// Middleware для проверки владельца ресурса
const requireOwnership = (resourceType) => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params.id;
      let query;
      let params;

      switch (resourceType) {
        case 'product':
          query = 'SELECT seller_id FROM products WHERE id = $1';
          params = [resourceId];
          break;
        case 'booking':
          query = 'SELECT client_id, seller_id FROM bookings WHERE id = $1';
          params = [resourceId];
          break;
        case 'user':
          query = 'SELECT id FROM users WHERE id = $1';
          params = [resourceId];
          break;
        default:
          return res.status(400).json({ 
            error: 'Неизвестный тип ресурса' 
          });
      }

      const result = await query(query, params);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ 
          error: 'Ресурс не найден' 
        });
      }

      const resource = result.rows[0];
      const isOwner = resourceType === 'booking' 
        ? (resource.client_id === req.user.id || resource.seller_id === req.user.id)
        : (resource.seller_id === req.user.id || resource.id === req.user.id);

      if (!isOwner && req.user.role !== 'admin') {
        return res.status(403).json({ 
          error: 'Нет прав для доступа к этому ресурсу' 
        });
      }

      next();
    } catch (error) {
      console.error('Ошибка проверки владельца:', error);
      res.status(500).json({ 
        error: 'Ошибка проверки прав доступа' 
      });
    }
  };
};

module.exports = { 
  authenticateToken, 
  requireRole, 
  requireEmailVerification, 
  requireOwnership 
}; 