# 🚀 Быстрый старт Telegram-интеграции

## Что получите

✅ **Мгновенные уведомления** о заказах в Telegram  
✅ **Быстрый доступ** к личному кабинету через Web App  
✅ **Безопасная авторизация** без ввода логина/пароля  
✅ **Гибкие настройки** уведомлений  

## ⚡ Быстрая установка (5 минут)

### 1. Применение миграции БД

```bash
# Подключитесь к вашей базе данных
psql -d your_database_name

# Выполните миграцию
\i database/migrations/034_add_telegram_integration.sql
```

### 2. Установка зависимостей

```bash
# Backend
cd api
npm install axios crypto

# Frontend (если не установлены)
cd ../frontend
npm install react-icons styled-components
```

### 3. Настройка переменных окружения

Создайте/дополните `.env` файл:

```env
# Telegram Bot
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather
TELEGRAM_BOT_USERNAME=ww_parking_bot
TELEGRAM_WEBAPP_URL=https://your-site.com/telegram-app

# JWT
JWT_SECRET=your_secure_jwt_secret
```

### 4. Создание Telegram-бота

1. Найдите @BotFather в Telegram
2. Отправьте `/newbot`
3. Название: `Площадка аренды декораций`
4. Username: `ww_parking_bot`
5. Сохраните токен в `.env`

### 5. Интеграция в приложение

#### Backend - добавьте в `api/src/server.js`:

```javascript
const telegramRoutes = require('./routes/telegram');
app.use('/api/telegram', telegramRoutes);
```

#### Frontend - добавьте в настройки продавца:

```javascript
import TelegramIntegration from '../components/seller/TelegramIntegration';

// В компоненте настроек
<TelegramIntegration />
```

#### Frontend - добавьте маршрут Web App в `App.js`:

```javascript
import TelegramApp from './pages/TelegramApp';

// В роутере
<Route path="/telegram-app" element={<TelegramApp />} />
```

## 🧪 Тестирование

### 1. Проверка привязки аккаунта

```bash
# Генерация кода привязки
curl -X POST http://localhost:3000/api/telegram/binding/generate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 2. Проверка отправки уведомлений

```bash
# Тестовое уведомление
curl -X POST http://localhost:3000/api/telegram/test/send \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 3. Проверка Web App авторизации

```bash
# Авторизация через Web App
curl -X POST http://localhost:3000/api/telegram/webapp/auth \
  -H "Content-Type: application/json" \
  -d '{"initData":"YOUR_TELEGRAM_INIT_DATA"}'
```

## 🔧 Автоматическая интеграция

Запустите скрипт для автоматической интеграции с существующими контроллерами:

```bash
node integrate-telegram-notifications.js
```

Скрипт автоматически добавит Telegram-уведомления в:
- `bookingController.js` - уведомления о заказах
- `messageController.js` - уведомления о сообщениях  
- `notificationController.js` - системные уведомления

## 📱 Использование для продавцов

### 1. Подключение Telegram

1. Войдите в личный кабинет продавца
2. Перейдите в "Интеграция с Telegram"
3. Нажмите "Подключить Telegram"
4. Скопируйте 6-значный код
5. Отправьте код боту @ww_parking_bot

### 2. Получение уведомлений

После привязки автоматически получаете уведомления о:
- 🆕 Новых заказах
- 📊 Изменениях статуса
- 💬 Новых сообщениях от клиентов
- 🔔 Системных уведомлениях

### 3. Доступ к Web App

1. Отправьте `/cabinet` боту @ww_parking_bot
2. Откроется мобильная версия личного кабинета
3. Автоматическая авторизация без пароля

## 🚨 Устранение неполадок

### Ошибка "Bot token не настроен"
```bash
# Проверьте переменную в .env
echo $TELEGRAM_BOT_TOKEN
```

### Ошибка "Invalid signature" в Web App
- Проверьте правильность токена бота
- Убедитесь, что Web App запущен из Telegram

### Ошибка "Chat not found"
- Пользователь заблокировал бота
- Переподключите аккаунт

### Ошибка "User not found"
- Telegram-аккаунт не привязан
- Выполните привязку через личный кабинет

## 📊 Мониторинг

### Проверка статуса интеграции

```bash
curl -X GET http://localhost:3000/api/telegram/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Статистика уведомлений

```sql
-- Количество успешных/неуспешных уведомлений
SELECT 
    message_type,
    status,
    COUNT(*) as count
FROM telegram_notification_logs 
WHERE sent_at >= NOW() - INTERVAL '24 hours'
GROUP BY message_type, status;
```

### Подключенные пользователи

```sql
-- Список продавцов с Telegram
SELECT 
    u.first_name,
    u.last_name,
    u.telegram_username,
    u.tg_notifications_enabled
FROM users u 
WHERE u.role = 'seller' 
AND u.telegram_chat_id IS NOT NULL;
```

## 🔒 Безопасность

- ✅ Токен бота хранится только на backend
- ✅ Проверка подписи Telegram Web App
- ✅ Одноразовые коды привязки (10 минут)
- ✅ JWT токены с ограниченным временем жизни
- ✅ Логирование всех операций

## 📈 Производительность

- 🚀 Асинхронная отправка уведомлений
- 📊 Логирование и мониторинг
- 🔄 Автоматические повторы при ошибках
- ⚡ Кэширование данных пользователей

## 🎯 Следующие шаги

1. **Настройте SSL** для production (HTTPS обязателен для Web App)
2. **Добавьте мониторинг** и алерты
3. **Настройте очереди** для массовых уведомлений
4. **Создайте дашборд** для администраторов
5. **Добавьте аналитику** использования интеграции

## 📞 Поддержка

- 📖 Полная документация: `TELEGRAM_INTEGRATION_README.md`
- 🔧 Примеры использования: `telegram-integration-examples.md`
- 🤖 Настройка бота: `telegram-bot-config.md`
- 🚀 Автоматическая интеграция: `integrate-telegram-notifications.js`

---

**🎉 Поздравляем!** Telegram-интеграция успешно настроена и готова к использованию.

Продавцы теперь могут получать мгновенные уведомления о заказах и быстро реагировать на события платформы!
