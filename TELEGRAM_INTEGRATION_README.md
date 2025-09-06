# Telegram-интеграция для площадки аренды декораций

## Обзор

Данная интеграция позволяет продавцам получать мгновенные уведомления в Telegram о новых заказах, изменениях статусов и сообщениях от клиентов, а также обеспечивает быстрый доступ к личному кабинету через Telegram Web App.

## Основные возможности

- 🔔 **Мгновенные уведомления** о ключевых событиях платформы
- 🔐 **Безопасная авторизация** через Telegram Web App
- 📱 **Мобильный доступ** к личному кабинету
- ⚙️ **Гибкие настройки** уведомлений
- 📊 **Логирование и статистика** отправки уведомлений

## Архитектура системы

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Основной сайт │    │  Telegram Bot    │    │   Telegram     │
│   (Личный       │◄──►│  @ww_parking_bot │◄──►│   Web App      │
│   кабинет)      │    │                  │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Backend API   │    │  Telegram API    │    │   Frontend      │
│   (Node.js)     │    │  (Bot Token)     │    │   (React)       │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│   Database      │
└─────────────────┘
```

## Установка и настройка

### 1. Подготовка базы данных

Выполните миграцию для добавления Telegram-полей:

```bash
# Примените миграцию
psql -d your_database -f database/migrations/034_add_telegram_integration.sql
```

### 2. Установка зависимостей

```bash
# Backend зависимости
npm install axios crypto

# Frontend зависимости (если не установлены)
npm install react-icons styled-components
```

### 3. Настройка переменных окружения

Создайте или дополните файл `.env`:

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
TELEGRAM_BOT_USERNAME=ww_parking_bot
TELEGRAM_WEBAPP_URL=https://your-site.com/telegram-app

# JWT Configuration
JWT_SECRET=your_secure_jwt_secret

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/database_name
```

### 4. Настройка Telegram-бота

Следуйте инструкциям в файле `telegram-bot-config.md` для создания и настройки бота.

### 5. Интеграция с основным приложением

#### Backend

Добавьте маршруты в `api/src/server.js`:

```javascript
const telegramRoutes = require('./routes/telegram');
app.use('/api/telegram', telegramRoutes);
```

#### Frontend

Добавьте компонент в настройки профиля продавца:

```javascript
import TelegramIntegration from '../components/seller/TelegramIntegration';

// В компоненте настроек
<TelegramIntegration />
```

Добавьте маршрут для Web App в `frontend/src/App.js`:

```javascript
import TelegramApp from './pages/TelegramApp';

// В роутере
<Route path="/telegram-app" element={<TelegramApp />} />
```

## Использование

### Для продавцов

#### 1. Подключение Telegram-аккаунта

1. Войдите в личный кабинет продавца
2. Перейдите в раздел "Интеграция с Telegram"
3. Нажмите "Подключить Telegram"
4. Скопируйте полученный 6-значный код
5. Отправьте код боту @ww_parking_bot
6. Получите подтверждение успешной привязки

#### 2. Получение уведомлений

После привязки аккаунта продавец автоматически получает уведомления о:
- Новых заказах
- Изменениях статуса заказов
- Новых сообщениях от клиентов
- Системных уведомлениях

#### 3. Использование Web App

1. Отправьте команду `/cabinet` боту @ww_parking_bot
2. Откроется Web App с личным кабинетом
3. Автоматическая авторизация без ввода логина/пароля

### Для администраторов

#### 1. Мониторинг интеграции

- Просмотр статистики подключенных пользователей
- Мониторинг успешности отправки уведомлений
- Анализ логов ошибок

#### 2. Массовые уведомления

```javascript
const telegramNotificationService = require('./services/telegramNotificationService');

// Отправка уведомления всем продавцам
await telegramNotificationService.sendMassNotificationToSellers(
    'Важное обновление',
    'Платформа будет недоступна с 2:00 до 4:00 МСК',
    '/announcements'
);
```

## API Endpoints

### Авторизованные пользователи

- `POST /api/telegram/binding/generate` - Генерация кода привязки
- `GET /api/telegram/status` - Статус Telegram-интеграции
- `POST /api/telegram/disconnect` - Отключение Telegram-аккаунта
- `POST /api/telegram/notifications/toggle` - Переключение уведомлений
- `POST /api/telegram/test/send` - Отправка тестового уведомления

### Публичные

- `POST /api/telegram/binding/confirm` - Подтверждение привязки
- `POST /api/telegram/webapp/auth` - Авторизация через Web App

## Интеграция с существующими системами

### 1. Система уведомлений

Telegram-уведомления интегрируются с существующей системой уведомлений:

```javascript
// В bookingController.js при создании заказа
const telegramNotificationService = require('../services/telegramNotificationService');

// После успешного создания заказа
await telegramNotificationService.sendNewOrderNotification(bookingId);
```

### 2. Система сообщений

```javascript
// В messageController.js при отправке сообщения
await telegramNotificationService.sendNewMessageNotification(messageId);
```

### 3. Система статусов заказов

```javascript
// В bookingController.js при изменении статуса
await telegramNotificationService.sendStatusChangeNotification(
    bookingId, 
    newStatus, 
    oldStatus
);
```

## Безопасность

### 1. Проверка подписи Telegram Web App

Все данные от Telegram Web App проверяются криптографически:

```javascript
// Проверка подписи
if (!telegramService.verifyWebAppData(initData)) {
    return res.status(401).json({ error: 'Invalid signature' });
}
```

### 2. Одноразовые коды привязки

- Коды генерируются случайно
- Срок действия: 10 минут
- Использование только один раз
- Автоматическое удаление истекших кодов

### 3. JWT токены

- Отдельные токены для Web App
- Ограниченное время жизни (24 часа)
- Специальный флаг `telegramAuth`

## Мониторинг и логирование

### 1. Логи уведомлений

Все отправленные уведомления логируются в таблице `telegram_notification_logs`:

```sql
SELECT 
    message_type,
    status,
    COUNT(*) as count,
    DATE(sent_at) as date
FROM telegram_notification_logs 
WHERE user_id = $1 
GROUP BY message_type, status, DATE(sent_at);
```

### 2. Статистика интеграции

```javascript
// Получение статистики для пользователя
const stats = await telegramNotificationService.getNotificationStats(userId, 30);
```

### 3. Обработка ошибок

```javascript
try {
    await telegramService.sendMessage(chatId, message);
} catch (error) {
    console.error('Telegram notification error:', error);
    // Логирование ошибки
    await logNotificationError(userId, error);
}
```

## Тестирование

### 1. Тест привязки аккаунта

```bash
# Генерация кода
curl -X POST http://localhost:3000/api/telegram/binding/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Подтверждение привязки
curl -X POST http://localhost:3000/api/telegram/binding/confirm \
  -H "Content-Type: application/json" \
  -d '{"code":"123456","chatId":123456789,"username":"test_user"}'
```

### 2. Тест отправки уведомлений

```bash
# Тестовое уведомление
curl -X POST http://localhost:3000/api/telegram/test/send \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Тест Web App авторизации

```bash
# Авторизация через Web App
curl -X POST http://localhost:3000/api/telegram/webapp/auth \
  -H "Content-Type: application/json" \
  -d '{"initData":"YOUR_TELEGRAM_INIT_DATA"}'
```

## Устранение неполадок

### 1. Ошибки привязки

- **"Код истек"** - Генерируйте новый код
- **"Код уже использован"** - Используйте новый код
- **"Chat ID уже привязан"** - Отключите предыдущую привязку

### 2. Ошибки отправки уведомлений

- **"Bot token не настроен"** - Проверьте переменную `TELEGRAM_BOT_TOKEN`
- **"Chat not found"** - Пользователь заблокировал бота
- **"Forbidden"** - Бот не может отправлять сообщения

### 3. Ошибки Web App

- **"Invalid signature"** - Проверьте токен бота и алгоритм проверки
- **"User not found"** - Telegram-аккаунт не привязан
- **"App not initialized"** - Web App запущен вне Telegram

## Производительность

### 1. Оптимизация запросов

- Кэширование данных пользователей
- Пакетная отправка уведомлений
- Асинхронная обработка

### 2. Ограничения Telegram API

- Максимум 30 сообщений в секунду
- Размер сообщения: до 4096 символов
- Ограничения на inline-кнопки

### 3. Масштабирование

```javascript
// Очередь для массовых уведомлений
const queue = require('bull');
const notificationQueue = queue('telegram-notifications');

// Добавление в очередь
await notificationQueue.add('mass-notification', {
    title: 'Обновление',
    message: 'Новая функциональность',
    userIds: sellerIds
});
```

## Развертывание

### 1. Production настройки

```env
# Production переменные
NODE_ENV=production
TELEGRAM_WEBAPP_URL=https://your-production-domain.com/telegram-app
DATABASE_URL=postgresql://user:pass@prod-db:5432/dbname
```

### 2. SSL сертификаты

Web App требует HTTPS для работы в Telegram:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location /telegram-app {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 3. Мониторинг

```javascript
// Health check endpoint
app.get('/health/telegram', async (req, res) => {
    try {
        const botInfo = await telegramService.getBotInfo();
        res.json({ 
            status: 'healthy', 
            bot: botInfo?.username || 'unknown' 
        });
    } catch (error) {
        res.status(500).json({ 
            status: 'unhealthy', 
            error: error.message 
        });
    }
});
```

## Поддержка и обновления

### 1. Версионирование

- API версии: `/api/v1/telegram/...`
- Совместимость с предыдущими версиями
- Миграции базы данных

### 2. Обновления

- Регулярные обновления зависимостей
- Мониторинг изменений Telegram API
- Тестирование на staging окружении

### 3. Документация

- Обновление README при изменениях
- Примеры использования
- Troubleshooting guide

## Заключение

Telegram-интеграция значительно повышает вовлеченность продавцов и скорость их реакции на события платформы. Система обеспечивает безопасность, надежность и удобство использования, что делает её ценным дополнением к основной функциональности площадки аренды декораций.

Для получения дополнительной помощи или сообщения об ошибках, обратитесь к команде разработки или создайте issue в репозитории проекта.
