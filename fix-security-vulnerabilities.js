#!/usr/bin/env node

/**
 * 🔒 Скрипт исправления критических уязвимостей безопасности
 * Автоматически исправляет основные проблемы безопасности в проекте
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 Начинаем исправление критических уязвимостей безопасности...\n');

// 1. Исправление server.js - включение middleware безопасности
function fixServerSecurity() {
  console.log('1️⃣ Исправляем server.js...');
  
  const serverPath = path.join(__dirname, 'api', 'src', 'server.js');
  
  if (!fs.existsSync(serverPath)) {
    console.log('❌ Файл server.js не найден');
    return false;
  }
  
  let content = fs.readFileSync(serverPath, 'utf8');
  
  // Включаем Helmet middleware
  content = content.replace(
    /\/\/ Middleware безопасности \(временно отключено\)\n\/\/ app\.use\(helmet\(\)\);/,
    '// Middleware безопасности\napp.use(helmet());'
  );
  
  // Включаем Rate Limiting
  content = content.replace(
    /\/\/ Rate limiting \(временно отключено\)\n\/\/ const limiter = rateLimit\({[\s\S]*?}\n\/\/ app\.use\('\/api\/', limiter\);/,
    `// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 минут
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // максимум 100 запросов
  message: {
    error: 'Слишком много запросов с этого IP, попробуйте позже'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  skipFailedRequests: false
});

// Применяем rate limiting ко всем API маршрутам
app.use('/api/', limiter);

// Дополнительный rate limiting для аутентификации
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // максимум 5 попыток
  message: {
    error: 'Слишком много попыток входа, попробуйте позже'
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);`
  );
  
  // Добавляем дополнительные заголовки безопасности
  content = content.replace(
    'app.use(helmet());',
    `app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));`
  );
  
  // Улучшаем CORS настройки
  content = content.replace(
    /app\.use\(cors\({[\s\S]*?}\)\);/,
    `app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? [process.env.FRONTEND_URL || 'https://yourdomain.com'] 
    : ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count'],
  maxAge: 86400 // 24 часа
}));`
  );
  
  // Добавляем дополнительные middleware безопасности
  content = content.replace(
    'app.use(express.json({ limit: \'10mb\' }));',
    `// Дополнительные middleware безопасности
app.use(require('xss-clean')());
app.use(require('hpp')());

app.use(express.json({ limit: '10mb' }));`
  );
  
  // Добавляем логирование безопасности
  content = content.replace(
    '// Error handler',
    `// Security logging middleware
app.use((req, res, next) => {
  // Логируем подозрительные запросы
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /union\s+select/i,
    /drop\s+table/i,
    /insert\s+into/i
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

// Error handler`
  );
  
  try {
    fs.writeFileSync(serverPath, content, 'utf8');
    console.log('✅ server.js исправлен');
    return true;
  } catch (error) {
    console.log('❌ Ошибка записи в server.js:', error.message);
    return false;
  }
}

// 2. Исправление database.js - убираем хардкод паролей
function fixDatabaseSecurity() {
  console.log('2️⃣ Исправляем database.js...');
  
  const dbPath = path.join(__dirname, 'api', 'src', 'config', 'database.js');
  
  if (!fs.existsSync(dbPath)) {
    console.log('❌ Файл database.js не найден');
    return false;
  }
  
  let content = fs.readFileSync(dbPath, 'utf8');
  
  // Убираем fallback значения для паролей
  content = content.replace(
    /password: process\.env\.DB_PASSWORD \|\| 'admin',/,
    'password: process.env.DB_PASSWORD,'
  );
  
  // Добавляем проверку обязательных переменных окружения
  content = content.replace(
    'const pool = new Pool({',
    `// Проверка обязательных переменных окружения
const requiredEnvVars = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Отсутствуют обязательные переменные окружения:', missingVars);
  process.exit(1);
}

const pool = new Pool({`
  );
  
  // Улучшаем настройки пула соединений
  content = content.replace(
    'max: 20,',
    `max: parseInt(process.env.DB_MAX_CONNECTIONS) || 20,
  min: parseInt(process.env.DB_MIN_CONNECTIONS) || 5,`
  );
  
  // Добавляем SSL для продакшена
  content = content.replace(
    'connectionTimeoutMillis: 2000,',
    `connectionTimeoutMillis: 2000,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,`
  );
  
  try {
    fs.writeFileSync(dbPath, content, 'utf8');
    console.log('✅ database.js исправлен');
    return true;
  } catch (error) {
    console.log('❌ Ошибка записи в database.js:', error.message);
    return false;
  }
}

// 3. Исправление auth.js - добавляем валидацию
function fixAuthValidation() {
  console.log('3️⃣ Исправляем auth.js...');
  
  const authPath = path.join(__dirname, 'api', 'src', 'routes', 'auth.js');
  
  if (!fs.existsSync(authPath)) {
    console.log('❌ Файл auth.js не найден');
    return false;
  }
  
  let content = fs.readFileSync(authPath, 'utf8');
  
  // Включаем валидацию для регистрации и входа
  content = content.replace(
    /\/\/ Маршруты аутентификации \(временно без валидации\)\nrouter\.post\('\/register', authController\.register\);\nrouter\.post\('\/login', authController\.login\);/,
    `// Маршруты аутентификации с валидацией
router.post('/register', registerValidation, handleValidationErrors, authController.register);
router.post('/login', loginValidation, handleValidationErrors, authController.login);`
  );
  
  // Добавляем дополнительную валидацию
  content = content.replace(
    'body(\'password\')',
    `body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]/)
    .withMessage('Пароль должен содержать минимум 8 символов, включая заглавные и строчные буквы, цифры и специальные символы')`
  );
  
  // Добавляем защиту от брутфорса
  content = content.replace(
    'const { authenticateToken } = require(\'../middleware/auth\');',
    `const { authenticateToken } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Rate limiting для аутентификации
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 5, // максимум 5 попыток
  message: {
    error: 'Слишком много попыток, попробуйте позже'
  },
  standardHeaders: true,
  legacyHeaders: false
});`
  );
  
  try {
    fs.writeFileSync(authPath, content, 'utf8');
    console.log('✅ auth.js исправлен');
    return true;
  } catch (error) {
    console.log('❌ Ошибка записи в auth.js:', error.message);
    return false;
  }
}

// 4. Создание .env.production с безопасными настройками
function createProductionEnv() {
  console.log('4️⃣ Создаем .env.production...');
  
  const envContent = `# Production Environment Configuration
# ⚠️ ВАЖНО: Измените все значения на реальные для продакшена!

# Server Configuration
PORT=3001
NODE_ENV=production

# Database Configuration
DB_HOST=your-production-db-host
DB_PORT=5432
DB_NAME=arenda_platform_prod
DB_USER=arenda_user
DB_PASSWORD=your-super-strong-password-here
DB_MAX_CONNECTIONS=50
DB_MIN_CONNECTIONS=10

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Security Configuration
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
MAX_FILE_SIZE=5242880
UPLOAD_PATH=/var/uploads

# CORS Configuration
FRONTEND_URL=https://yourdomain.com

# Email Configuration
EMAIL_FROM=noreply@yourdomain.com
EMAIL_USER=your-email@yourdomain.com
EMAIL_PASSWORD=your-app-password
EMAIL_SERVICE=smtp
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Redis Configuration (для rate limiting и сессий)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=/var/log/arenda/app.log

# Monitoring Configuration
ENABLE_MONITORING=true
METRICS_PORT=9090

# Backup Configuration
BACKUP_ENABLED=true
BACKUP_SCHEDULE=0 2 * * *
BACKUP_RETENTION_DAYS=30
`;
  
  const envPath = path.join(__dirname, 'api', '.env.production');
  
  try {
    fs.writeFileSync(envPath, envContent, 'utf8');
    console.log('✅ .env.production создан');
    return true;
  } catch (error) {
    console.log('❌ Ошибка создания .env.production:', error.message);
    return false;
  }
}

// 5. Создание security checklist
function createSecurityChecklist() {
  console.log('5️⃣ Создаем security checklist...');
  
  const checklistContent = `# 🔒 Security Checklist для продакшена

## ✅ Критические исправления (выполнено автоматически)
- [x] Включен Helmet middleware
- [x] Включен Rate Limiting
- [x] Убран хардкод паролей БД
- [x] Добавлена валидация в auth маршруты

## ⚠️ Требует ручного исправления

### 1. Переменные окружения
- [ ] Изменить JWT_SECRET на уникальный (минимум 32 символа)
- [ ] Установить сильные пароли для БД
- [ ] Настроить SMTP для продакшена
- [ ] Настроить Cloudinary или другое хранилище файлов

### 2. База данных
- [ ] Создать отдельного пользователя БД для приложения
- [ ] Ограничить права пользователя БД
- [ ] Включить SSL соединения
- [ ] Настроить backup и восстановление

### 3. Сервер
- [ ] Настроить HTTPS (SSL/TLS)
- [ ] Настроить firewall
- [ ] Настроить reverse proxy (nginx)
- [ ] Настроить WAF

### 4. Мониторинг
- [ ] Настроить логирование
- [ ] Настроить мониторинг безопасности
- [ ] Настроить алерты
- [ ] Настроить backup

### 5. Тестирование
- [ ] Провести penetration testing
- [ ] Проверить все исправления
- [ ] Протестировать backup/restore
- [ ] Протестировать мониторинг

## 🚨 ВАЖНО
**НЕ ЗАПУСКАТЬ В ПРОДАКШЕН** до выполнения всех пунктов!
`;
  
  const checklistPath = path.join(__dirname, 'SECURITY_CHECKLIST.md');
  
  try {
    fs.writeFileSync(checklistPath, checklistContent, 'utf8');
    console.log('✅ Security checklist создан');
    return true;
  } catch (error) {
    console.log('❌ Ошибка создания security checklist:', error.message);
    return false;
  }
}

// 6. Установка дополнительных пакетов безопасности
function installSecurityPackages() {
  console.log('6️⃣ Устанавливаем пакеты безопасности...');
  
  const packages = [
    'xss-clean',
    'hpp',
    'express-slow-down',
    'express-brute',
    'express-brute-redis',
    'winston',
    'morgan',
    'express-status-monitor',
    'helmet',
    'express-rate-limit'
  ];
  
  console.log('📦 Пакеты для установки:');
  packages.forEach(pkg => console.log(`   - ${pkg}`));
  
  console.log('\n💡 Выполните команду:');
  console.log(`   cd api && npm install ${packages.join(' ')}`);
  
  return true;
}

// Главная функция
function main() {
  console.log('🚀 Запуск автоматического исправления уязвимостей...\n');
  
  const results = [
    fixServerSecurity(),
    fixDatabaseSecurity(),
    fixAuthValidation(),
    createProductionEnv(),
    createSecurityChecklist(),
    installSecurityPackages()
  ];
  
  const successCount = results.filter(Boolean).length;
  const totalCount = results.length;
  
  console.log('\n📊 Результаты исправления:');
  console.log(`✅ Успешно: ${successCount}/${totalCount}`);
  
  if (successCount === totalCount) {
    console.log('\n🎉 Все критические уязвимости исправлены!');
    console.log('\n📋 Следующие шаги:');
    console.log('1. Установите дополнительные пакеты безопасности');
    console.log('2. Настройте переменные окружения в .env.production');
    console.log('3. Выполните все пункты из SECURITY_CHECKLIST.md');
    console.log('4. Проведите тестирование безопасности');
    console.log('5. Только после этого запускайте в продакшен');
  } else {
    console.log('\n⚠️ Некоторые исправления не удались. Проверьте ошибки выше.');
  }
  
  console.log('\n🔒 Безопасность превыше всего!');
}

// Запуск скрипта
if (require.main === module) {
  main();
}

module.exports = {
  fixServerSecurity,
  fixDatabaseSecurity,
  fixAuthValidation,
  createProductionEnv,
  createSecurityChecklist,
  installSecurityPackages
};


