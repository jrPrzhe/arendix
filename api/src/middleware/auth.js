const jwt = require('jsonwebtoken');
const { query } = require('../config/database');

// Middleware для проверки JWT токена
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        error: 'Токен доступа не предоставлен' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Получение пользователя из базы данных
    const result = await query(
      'SELECT id, email, role, first_name, last_name, email_verified FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ 
        error: 'Пользователь не найден' 
      });
    }

    req.user = result.rows[0];
    console.log('🔐 Пользователь аутентифицирован:', {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role,
      email_verified: req.user.email_verified
    });
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: 'Недействительный токен' 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Токен истек' 
      });
    }
    
    console.error('Ошибка аутентификации:', error);
    res.status(500).json({ 
      error: 'Ошибка аутентификации' 
    });
  }
};

// Middleware для проверки роли
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Требуется аутентификация' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Недостаточно прав для выполнения операции' 
      });
    }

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