# Система Email-уведомлений для Arendix

## 🎯 Обзор

Система автоматических email-уведомлений для платформы аренды декоративных элементов Arendix. Система отправляет уведомления клиентам и продавцам на их email адреса, указанные в личных кабинетах.

## ✨ Возможности

### Автоматические уведомления
- **Статусы бронирования**: Изменение статуса заказа (подтверждение, оплата, готовность, завершение и т.д.)
- **Новые сообщения**: Уведомления о новых сообщениях в чате
- **Отзывы**: Уведомления о новых отзывах о товарах
- **Системные события**: Важные системные уведомления

### Настройки пользователей
- Включение/отключение email-уведомлений
- Тестирование системы уведомлений
- Управление настройками через личный кабинет

## 🚀 Установка и настройка

### 1. Переменные окружения

Создайте файл `.env` в папке `api/` со следующими настройками:

```env
# Email Configuration
EMAIL_FROM=topbloggirs@gmail.com
EMAIL_USER=topbloggirs@gmail.com
EMAIL_PASSWORD=your-app-password-here
EMAIL_SERVICE=gmail
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

# Email Transport
EMAIL_TRANSPORT=smtp
FORCE_ETHEREAL=false

# Frontend URL for email links
FRONTEND_URL=http://localhost:3000
```

### 2. Настройка Gmail

Для использования Gmail в качестве SMTP-сервера:

1. **Включите двухфакторную аутентификацию** в вашем Google аккаунте
2. **Создайте пароль приложения**:
   - Перейдите в настройки безопасности Google
   - Выберите "Пароли приложений"
   - Создайте новый пароль для "Почта"
   - Используйте этот пароль в `EMAIL_PASSWORD`

### 3. Альтернативные SMTP-серверы

Для использования других SMTP-серверов:

```env
# Для Yandex
EMAIL_SERVICE=yandex
SMTP_HOST=smtp.yandex.ru
SMTP_PORT=465
EMAIL_USER=your-email@yandex.ru
EMAIL_PASSWORD=your-password

# Для Mail.ru
EMAIL_SERVICE=mail.ru
SMTP_HOST=smtp.mail.ru
SMTP_PORT=465
EMAIL_USER=your-email@mail.ru
EMAIL_PASSWORD=your-password

# Для произвольного SMTP
SMTP_HOST=your-smtp-server.com
SMTP_PORT=587
EMAIL_USER=your-email@domain.com
EMAIL_PASSWORD=your-password
```

## 🔧 Техническая реализация

### Backend (Node.js + Express)

#### Основные компоненты:
- `emailService.js` - Сервис отправки email
- `notificationController.js` - Контроллер уведомлений с интеграцией email
- `notifications.js` - API маршруты

#### API Endpoints:
```javascript
// Получение настроек email-уведомлений
GET /api/notifications/email-settings

// Обновление настроек email-уведомлений
PUT /api/notifications/email-settings

// Отправка тестового email-уведомления
POST /api/notifications/send-test-email
```

#### Автоматическая отправка:
```javascript
// При создании уведомления автоматически отправляется email
const createNotification = async (userId, bookingId, status, metadata) => {
  // ... создание уведомления в БД
  
  // Автоматическая отправка email
  try {
    await sendEmailNotification(userId, status, {
      type: status,
      message: message,
      ...metadata
    });
  } catch (emailError) {
    console.error('Ошибка отправки email:', emailError);
    // Не прерываем создание уведомления
  }
};
```

### Frontend (React)

#### Компоненты:
- `EmailNotificationSettings.js` - Настройки email-уведомлений
- `EmailSettingsPage.js` - Страница настроек

#### Функциональность:
- Переключение email-уведомлений
- Тестирование системы
- Отображение текущего email адреса
- Статус операций

## 📧 Шаблоны email-уведомлений

### Статусы бронирования
- **Черновик создан** - Красный (#FF6B6B)
- **Запрос отправлен** - Красный (#FF6B6B)
- **Подтверждено** - Желтый (#FFD93D)
- **Оплачено** - Желтый (#FFD93D)
- **Готов к передаче** - Желтый (#FFD93D)
- **Аренда началась** - Желтый (#FFD93D)
- **Завершено** - Светло-зеленый (#4ECDC4)
- **Отменено** - Зеленый (#4CAF50)

### Структура email:
```html
<div class="email-template">
  <!-- Header с логотипом -->
  <!-- Основная информация -->
  <!-- Детали бронирования -->
  <!-- Кнопка действия -->
  <!-- Footer с контактами -->
</div>
```

## 🧪 Тестирование

### 1. Тестовый режим (Ethereal)
Для разработки можно использовать тестовый SMTP-сервер:

```env
EMAIL_TRANSPORT=ethereal
FORCE_ETHEREAL=true
```

### 2. Тестовая отправка
Используйте API endpoint для отправки тестового email:
```bash
POST /api/notifications/send-test-email
Authorization: Bearer <user-token>
```

### 3. Проверка логов
В консоли сервера будут отображаться:
- ✅ Успешная отправка
- ❌ Ошибки отправки
- 🔗 Preview URL для Ethereal

## 📊 Мониторинг и логирование

### Логирование операций:
```javascript
console.log(`✅ Email-уведомление о статусе ${status} отправлено на ${userEmail}`);
console.error(`❌ Ошибка отправки email-уведомления на ${userEmail}:`, error);
```

### Обработка ошибок:
- Email-ошибки не прерывают создание уведомлений
- Логирование всех ошибок для диагностики
- Fallback на внутренние уведомления

## 🔒 Безопасность

### Защита данных:
- Отправка только на верифицированные email адреса
- Проверка настроек пользователя
- Логирование операций для аудита

### Настройки пользователя:
- Возможность отключения email-уведомлений
- Персональные настройки для каждого пользователя
- Сохранение настроек в базе данных

## 🚀 Развертывание

### 1. Production настройки:
```env
NODE_ENV=production
EMAIL_TRANSPORT=smtp
FORCE_ETHEREAL=false
EMAIL_FROM=topbloggirs@gmail.com
```

### 2. Проверка работоспособности:
- Отправка тестового email
- Проверка логов сервера
- Мониторинг доставки

### 3. Масштабирование:
- Очереди для массовых рассылок
- Rate limiting для SMTP
- Мониторинг производительности

## 📝 Примеры использования

### Создание уведомления с email:
```javascript
// В контроллере бронирований
await createBookingStatusNotification(bookingId, 'confirmed', {
  additionalInfo: 'Дополнительная информация'
});
```

### Ручная отправка email:
```javascript
import { sendBookingStatusEmailNotification } from '../services/emailService';

await sendBookingStatusEmailNotification(
  userEmail,
  userName,
  notificationData
);
```

## 🐛 Устранение неполадок

### Частые проблемы:

1. **Email не отправляется**:
   - Проверьте настройки SMTP
   - Убедитесь в правильности пароля приложения
   - Проверьте логи сервера

2. **Ошибки аутентификации**:
   - Включите двухфакторную аутентификацию
   - Создайте пароль приложения
   - Проверьте настройки безопасности Gmail

3. **Письма попадают в спам**:
   - Настройте SPF, DKIM записи
   - Используйте проверенный домен
   - Добавьте обратную связь

## 📚 Дополнительные ресурсы

- [Nodemailer документация](https://nodemailer.com/)
- [Gmail SMTP настройки](https://support.google.com/mail/answer/7126229)
- [Email шаблоны и дизайн](https://www.emailjs.com/)
- [SMTP тестирование](https://ethereal.email/)

## 🤝 Поддержка

При возникновении проблем:
1. Проверьте логи сервера
2. Убедитесь в корректности настроек
3. Протестируйте с Ethereal
4. Обратитесь к документации

---

**Система email-уведомлений Arendix** - автоматизированное решение для информирования пользователей о важных событиях платформы.

