const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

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

// Middleware безопасности (временно отключено)
// app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000'],
  credentials: true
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
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Статические файлы
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// Маршруты API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/seller', require('./routes/seller'));
app.use('/api/seller-settings', require('./routes/sellerSettings'));
app.use('/api/client', require('./routes/client'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/agreements', require('./routes/agreements'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/views', require('./routes/views'));

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Маршрут не найден',
    path: req.originalUrl 
  });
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
}); 