const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const multer = require('multer');

// Загрузка переменных окружения с правильным путем
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Проверка переменных окружения при запуске
console.log('🔍 Проверка переменных окружения при запуске сервера:');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Установлен' : 'Отсутствует');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);

const app = express();
const PORT = process.env.PORT || 3001;
const { query } = require('./config/database');
const { createBookingStatusNotification } = require('./controllers/notificationController');

// Middleware безопасности
app.use(helmet({
  contentSecurityPolicy: false, // Временно отключаем CSP для тестирования
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// CORS - разрешаем ВСЕ
app.use(cors({
  origin: true, // Разрешаем все источники
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'],
  allowedHeaders: ['*'], // Разрешаем все заголовки
  exposedHeaders: ['*'], // Открываем все заголовки
  maxAge: 86400 // 24 часа
}));

// Rate limiting (временно отключено)
// const limiter = rateLimit({
//   windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 минут
//   max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // максимум 100 запросов
//   message: {
//     error: 'Слишком много запросов с этого IP, попробуйте позже'
//   }
// });
// app.use('/api/', limiter);

// Body parsing middleware
// Дополнительные middleware безопасности
app.use(require('xss-clean')());
app.use(require('hpp')());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Логирование всех запросов
app.use((req, res, next) => {
  console.log(`🌐 ${req.method} ${req.url} - ${new Date().toISOString()}`);
  console.log(`📋 Заголовки:`, req.headers);
  next();
});

// Middleware для проверки JWT токенов
const { authenticateToken } = require('./middleware/auth');

// Multer middleware для обработки FormData
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
    files: 10 // максимум 10 файлов
  }
});

// Middleware для логирования multipart/form-data запросов (без обработки)
app.use((req, res, next) => {
  if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/form-data')) {
    console.log('📥 Обнаружен multipart/form-data запрос:', {
      method: req.method,
      url: req.url,
      contentType: req.headers['content-type']
    });
  }
  next();
});

// Статические файлы
const uploadsPath = path.join(__dirname, '..', 'uploads');
console.log('📁 Путь к статическим файлам uploads:', uploadsPath);

// CORS middleware для статических файлов
app.use('/uploads', (req, res, next) => {
  // Устанавливаем CORS заголовки
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  
  // Обрабатываем preflight запросы
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  
  next();
});

// Простое логирование для отладки
app.use('/uploads', (req, res, next) => {
  console.log('📁 Запрос к /uploads:', req.path);
  next();
});

// Настройка статических файлов с правильными опциями
app.use('/uploads', express.static(uploadsPath, {
  setHeaders: (res, path) => {
    // Устанавливаем правильные заголовки для изображений
    if (path.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
      res.set('Content-Type', 'image/' + path.split('.').pop().toLowerCase());
      res.set('Cache-Control', 'public, max-age=31536000');
    }
    // Устанавливаем CORS заголовки
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.set('Access-Control-Allow-Headers', '*');
  },
  fallthrough: false // Не передавать управление дальше, если файл не найден
}));

// Обработчик ошибок для статических файлов
app.use('/uploads', (err, req, res, next) => {
  console.log('❌ Ошибка статического файла:', err.message);
  res.status(404).json({ 
    error: 'Файл не найден', 
    path: req.path,
    message: err.message
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Специальный маршрут для тестирования изображений
app.get('/test-image/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(uploadsPath, filename);
  
  console.log('🧪 Тестовый запрос изображения:', {
    filename,
    filePath,
    exists: require('fs').existsSync(filePath),
    uploadsPath: uploadsPath
  });
  
  // Устанавливаем CORS заголовки
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', '*');
  
  if (require('fs').existsSync(filePath)) {
    console.log('✅ Файл найден, отправляем...');
    
    // Добавляем правильные заголовки для изображения
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
      res.set('Content-Type', `image/${ext}`);
      res.set('Cache-Control', 'public, max-age=31536000');
    }
    
    res.sendFile(filePath, (err) => {
      if (err) {
        console.log('❌ Ошибка отправки файла:', err.message);
        res.status(500).json({ error: 'Ошибка отправки файла', details: err.message });
      } else {
        console.log('✅ Файл успешно отправлен');
      }
    });
  } else {
    console.log('❌ Файл не найден:', filePath);
    
    // Показываем содержимое папки uploads
    try {
      if (require('fs').existsSync(uploadsPath)) {
        const items = require('fs').readdirSync(uploadsPath);
        console.log('📁 Содержимое uploads:', items);
        
        if (items.includes('banners')) {
          const bannersPath = path.join(uploadsPath, 'banners');
          const bannerItems = require('fs').readdirSync(bannersPath);
          console.log('📁 Содержимое banners:', bannerItems.slice(0, 5));
        }
      }
    } catch (error) {
      console.log('❌ Ошибка чтения папки:', error.message);
    }
    
    res.status(404).json({ 
      error: 'Файл не найден', 
      filename, 
      filePath,
      uploadsPath: uploadsPath
    });
  }
});

// Маршруты API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/search', require('./routes/search'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/cities', require('./routes/cities'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/seller', require('./routes/seller'));
app.use('/api/advertisements', require('./routes/advertisements'));
app.use('/api/seller-settings', require('./routes/sellerSettings'));
app.use('/api/client', require('./routes/client'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/agreements', require('./routes/agreements'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/views', require('./routes/views'));
app.use('/api/admin/email-campaigns', require('./routes/emailCampaigns'));
app.use('/api/admin/notification-templates', require('./routes/admin/notificationTemplates'));
app.use('/api/notification-integration', require('./routes/notificationIntegration'));
app.use('/api/contract-templates', require('./routes/contractTemplates'));
app.use('/api/telegram', require('./routes/telegram'));
app.use('/api/admin/telegram-campaigns', require('./routes/telegramCampaigns'));
app.use('/api/promotions', require('./routes/promotions'));
app.use('/api/news', require('./routes/news'));

// Дополнительный CORS middleware для всех запросов - РАЗРЕШАЕМ ВСЕ
app.use((req, res, next) => {
  // РАЗРЕШАЕМ ВСЕ ИСТОЧНИКИ
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD');
  res.header('Access-Control-Allow-Headers', '*');
  
  // Обрабатываем preflight запросы
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  
  next();
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Маршрут не найден',
    path: req.originalUrl 
  });
});

// Security logging middleware
app.use((req, res, next) => {
  // Логируем подозрительные запросы
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /onw+s*=/i,
    /unions+select/i,
    /drops+table/i,
    /inserts+into/i
  ];
  
  const userAgent = req.headers['user-agent'] || '';
  const url = req.url;
  const body = JSON.stringify(req.body);
  
  const isSuspicious = suspiciousPatterns.some(pattern => 
    pattern.test(url) || pattern.test(body) || pattern.test(userAgent)
  );
  
  if (isSuspicious) {
    console.warn('🚨 Подозрительный запрос:', {
      ip: req.ip,
      userAgent,
      url,
      body: body.substring(0, 200),
      timestamp: new Date().toISOString()
    });
  }
  
  next();
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err);
  
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' 
      ? 'Внутренняя ошибка сервера' 
      : err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🌍 Окружение: ${process.env.NODE_ENV}`);

      // Крон-задача: начало аренды (confirmed -> in_progress), запускаем каждые 15 минут
  setInterval(async () => {
    try {
              console.log('⏱️ Крон: проверка начала аренды (confirmed -> in_progress)');
      const toActivate = await query(`
        UPDATE bookings
        SET status = 'in_progress', updated_at = NOW()
        WHERE status = 'confirmed'
          AND start_date <= CURRENT_DATE
        RETURNING id
      `);
      if (toActivate.rows.length > 0) {
        console.log(`✅ Активировано бронирований: ${toActivate.rows.length}`);
        for (const row of toActivate.rows) {
          try {
            await createBookingStatusNotification(row.id, 'in_progress');
          } catch (e) {
            console.error('⚠️ Ошибка уведомления in_progress:', e.message);
          }
        }
      }
    } catch (e) {
      console.error('❌ Ошибка крон-задачи (start -> active):', e);
    }
  }, 15 * 60 * 1000);

  // Крон-задача автозавершения (active -> completed) — по умолчанию отключена
  if (process.env.BOOKINGS_AUTOCOMPLETE === 'true') {
    setInterval(async () => {
      try {
        console.log('⏱️ Крон: автозавершение аренды (active -> completed)');
        const toComplete = await query(`
          UPDATE bookings
          SET status = 'completed', updated_at = NOW()
          WHERE status = 'in_progress'
            AND end_date < CURRENT_DATE
          RETURNING id
        `);
        if (toComplete.rows.length > 0) {
          console.log(`✅ Завершено бронирований: ${toComplete.rows.length}`);
          for (const row of toComplete.rows) {
            try {
              await createBookingStatusNotification(row.id, 'completed');
            } catch (e) {
              console.error('⚠️ Ошибка уведомления completed:', e.message);
            }
          }
        }
      } catch (e) {
        console.error('❌ Ошибка крон-задачи (active -> completed):', e);
      }
    }, 60 * 60 * 1000); // раз в час
  } else {
    console.log('ℹ️ Автозавершение бронирований отключено (BOOKINGS_AUTOCOMPLETE != true)');
  }

  // Крон: автообновление статуса акций (expired/unavailable)
  setInterval(async () => {
    try {
      // Истёкшие акции -> expired
      await query(`
        UPDATE promotions 
        SET status = 'expired', updated_at = NOW()
        WHERE status = 'published' AND ends_at IS NOT NULL AND ends_at <= NOW()
      `);

      // Недоступные акции (скрыть), если один из товаров скрыт/удалён
      await query(`
        UPDATE promotions p
        SET status = 'unavailable', updated_at = NOW()
        WHERE status = 'published'
          AND EXISTS (
            SELECT 1 FROM promotion_items pi 
            JOIN products pr ON pr.id = pi.product_id
            WHERE pi.promotion_id = p.id
              AND (pr.status <> 'active' OR pr.show_in_store = false)
          )
      `);
    } catch (e) {
      console.error('❌ Ошибка крон-задачи обновления статусов акций:', e);
    }
  }, 30 * 60 * 1000); // каждые 30 минут
}); 