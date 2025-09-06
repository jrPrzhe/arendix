# Примеры использования Telegram-интеграции

## 1. Базовые уведомления

### Отправка простого сообщения

```javascript
const telegramService = require('./services/telegramService');

// Отправка простого сообщения
await telegramService.sendMessage(chatId, 'Привет! Это тестовое сообщение.');

// Отправка с HTML-разметкой
await telegramService.sendMessage(chatId, 
    '<b>Важное уведомление</b>\n\n' +
    'У вас новый заказ на сумму <b>5000 ₽</b>'
);
```

### Отправка уведомления о новом заказе

```javascript
const telegramNotificationService = require('./services/telegramNotificationService');

// Автоматическая отправка при создании заказа
await telegramNotificationService.sendNewOrderNotification(bookingId);

// Ручная отправка с кастомными данными
const orderData = {
    orderId: '12345',
    productTitle: 'Декоративная ваза',
    clientName: 'Иван Иванов',
    startDate: '15.01.2024',
    endDate: '20.01.2024',
    totalAmount: 5000
};

await telegramService.sendNewOrderNotification(chatId, orderData);
```

## 2. Уведомления об изменениях статуса

### Отправка при изменении статуса заказа

```javascript
// В контроллере бронирований
async function updateBookingStatus(req, res) {
    try {
        const { bookingId } = req.params;
        const { newStatus } = req.body;
        
        // Получаем текущий статус
        const currentBooking = await db.query(
            'SELECT status FROM bookings WHERE id = $1',
            [bookingId]
        );
        
        const oldStatus = currentBooking.rows[0].status;
        
        // Обновляем статус
        await db.query(
            'UPDATE bookings SET status = $1, updated_at = NOW() WHERE id = $2',
            [newStatus, bookingId]
        );
        
        // Отправляем Telegram уведомление
        try {
            await telegramNotificationService.sendStatusChangeNotification(
                bookingId, 
                newStatus, 
                oldStatus
            );
        } catch (telegramError) {
            console.error('Ошибка Telegram уведомления:', telegramError);
        }
        
        res.json({ 
            success: true, 
            message: 'Статус заказа обновлен',
            newStatus 
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка обновления статуса' 
        });
    }
}
```

## 3. Уведомления о сообщениях

### Отправка при новом сообщении в чате

```javascript
// В контроллере сообщений
async function sendMessage(req, res) {
    try {
        const { bookingId, messageText } = req.body;
        const { userId } = req.user;
        
        // Создаем сообщение
        const messageResult = await db.query(
            'INSERT INTO messages (booking_id, sender_id, message_text) VALUES ($1, $2, $3) RETURNING id',
            [bookingId, userId, messageText]
        );
        
        const messageId = messageResult.rows[0].id;
        
        // Отправляем Telegram уведомление (только если отправитель не продавец)
        try {
            const sender = await db.query(
                'SELECT role FROM users WHERE id = $1',
                [userId]
            );
            
            if (sender.rows[0].role !== 'seller') {
                await telegramNotificationService.sendNewMessageNotification(messageId);
            }
        } catch (telegramError) {
            console.error('Ошибка Telegram уведомления:', telegramError);
        }
        
        res.json({ 
            success: true, 
            message: 'Сообщение отправлено',
            messageId 
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка отправки сообщения' 
        });
    }
}
```

## 4. Системные уведомления

### Отправка системного уведомления конкретному пользователю

```javascript
// Уведомление о верификации аккаунта
await telegramNotificationService.sendSystemNotification(
    userId,
    'Аккаунт верифицирован',
    'Поздравляем! Ваш аккаунт продавца успешно верифицирован. Теперь вы можете публиковать товары.',
    '/seller/dashboard'
);
```

### Массовая рассылка всем продавцам

```javascript
// Уведомление о технических работах
await telegramNotificationService.sendMassNotificationToSellers(
    'Технические работы',
    'Платформа будет недоступна с 2:00 до 4:00 МСК для проведения обновлений.',
    '/announcements'
);

// Уведомление о новой функциональности
await telegramNotificationService.sendMassNotificationToSellers(
    'Новая функция: Telegram-уведомления',
    'Теперь вы можете получать уведомления о заказах прямо в Telegram! Подключите бота @ww_parking_bot.',
    '/settings/telegram'
);
```

## 5. Кастомные уведомления

### Создание кастомного шаблона уведомления

```javascript
// Кастомное уведомление о скидке
async function sendDiscountNotification(userId, discountData) {
    const message = `
🎉 <b>Специальное предложение!</b>

${discountData.title}

💰 Скидка: ${discountData.percentage}%
📅 Действует до: ${discountData.expiryDate}
🎯 Минимальная сумма: ${discountData.minAmount} ₽

<a href="${discountData.actionUrl}">Использовать скидку</a>
    `.trim();
    
    try {
        await telegramService.sendMessage(userId, message, {
            reply_markup: {
                inline_keyboard: [[
                    { text: 'Подробнее', web_app: { url: discountData.actionUrl } }
                ]]
            }
        });
    } catch (error) {
        console.error('Ошибка отправки уведомления о скидке:', error);
    }
}

// Использование
await sendDiscountNotification(userId, {
    title: 'Скидка 20% на все товары!',
    percentage: 20,
    expiryDate: '31.01.2024',
    minAmount: 1000,
    actionUrl: 'https://your-site.com/discounts'
});
```

## 6. Обработка ошибок и логирование

### Расширенная обработка ошибок

```javascript
async function sendTelegramNotificationWithRetry(chatId, message, maxRetries = 3) {
    let retryCount = 0;
    
    while (retryCount < maxRetries) {
        try {
            const result = await telegramService.sendMessage(chatId, message);
            
            // Логируем успешную отправку
            await logNotificationSuccess(chatId, message, result);
            return result;
            
        } catch (error) {
            retryCount++;
            
            // Логируем ошибку
            await logNotificationError(chatId, message, error, retryCount);
            
            if (retryCount >= maxRetries) {
                console.error(`Не удалось отправить уведомление после ${maxRetries} попыток:`, error);
                throw error;
            }
            
            // Ждем перед повторной попыткой
            await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
        }
    }
}

// Логирование успешной отправки
async function logNotificationSuccess(chatId, message, result) {
    try {
        await db.query(
            `INSERT INTO telegram_notification_logs 
             (user_id, chat_id, message_text, message_type, status, sent_at)
             VALUES (
                 (SELECT id FROM users WHERE telegram_chat_id = $1),
                 $1, 
                 $2, 
                 'custom', 
                 'sent', 
                 NOW()
             )`,
            [chatId, message.substring(0, 100)]
        );
    } catch (error) {
        console.error('Ошибка логирования успешной отправки:', error);
    }
}

// Логирование ошибок
async function logNotificationError(chatId, message, error, retryCount) {
    try {
        await db.query(
            `INSERT INTO telegram_notification_logs 
             (user_id, chat_id, message_text, message_type, status, error_message, sent_at)
             VALUES (
                 (SELECT id FROM users WHERE telegram_chat_id = $1),
                 $1, 
                 $2, 
                 'custom', 
                 'failed', 
                 $3, 
                 NOW()
             )`,
            [chatId, message.substring(0, 100), `${error.message} (попытка ${retryCount})`]
        );
    } catch (dbError) {
        console.error('Ошибка логирования ошибки отправки:', dbError);
    }
}
```

## 7. Интеграция с очередями

### Использование Bull для асинхронной отправки

```javascript
const Queue = require('bull');
const telegramQueue = new Queue('telegram-notifications');

// Добавление задачи в очередь
async function queueTelegramNotification(notificationData) {
    await telegramQueue.add('send-notification', notificationData, {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 2000
        }
    });
}

// Обработчик задач
telegramQueue.process('send-notification', async (job) => {
    const { chatId, message, options } = job.data;
    
    try {
        const result = await telegramService.sendMessage(chatId, message, options);
        
        // Логируем успех
        await logNotificationSuccess(chatId, message, result);
        
        return result;
        
    } catch (error) {
        // Логируем ошибку
        await logNotificationError(chatId, message, error, 1);
        throw error;
    }
});

// Мониторинг очереди
telegramQueue.on('completed', (job, result) => {
    console.log(`Уведомление отправлено: ${job.id} -> ${result.message_id}`);
});

telegramQueue.on('failed', (job, error) => {
    console.error(`Ошибка отправки уведомления: ${job.id} -> ${error.message}`);
});

// Использование
await queueTelegramNotification({
    chatId: 123456789,
    message: 'Новый заказ!',
    options: { parse_mode: 'HTML' }
});
```

## 8. Тестирование

### Unit тесты для Telegram-сервиса

```javascript
const telegramService = require('./services/telegramService');
const axios = require('axios');

// Мокаем axios
jest.mock('axios');

describe('TelegramService', () => {
    beforeEach(() => {
        process.env.TELEGRAM_BOT_TOKEN = 'test_token';
        jest.clearAllMocks();
    });
    
    test('should send message successfully', async () => {
        const mockResponse = {
            data: {
                ok: true,
                result: {
                    message_id: 123,
                    chat: { id: 456 }
                }
            }
        };
        
        axios.post.mockResolvedValue(mockResponse);
        
        const result = await telegramService.sendMessage(456, 'Test message');
        
        expect(result.success).toBe(true);
        expect(result.message_id).toBe(123);
        expect(axios.post).toHaveBeenCalledWith(
            'https://api.telegram.org/bottest_token/sendMessage',
            expect.objectContaining({
                chat_id: 456,
                text: 'Test message'
            })
        );
    });
    
    test('should handle API errors', async () => {
        const mockResponse = {
            data: {
                ok: false,
                description: 'Chat not found'
            }
        };
        
        axios.post.mockResolvedValue(mockResponse);
        
        await expect(
            telegramService.sendMessage(999, 'Test message')
        ).rejects.toThrow('Telegram API error: Chat not found');
    });
});
```

### Интеграционные тесты

```javascript
describe('Telegram Integration', () => {
    test('should send notification on new booking', async () => {
        // Создаем тестовый заказ
        const booking = await createTestBooking();
        
        // Проверяем, что уведомление отправлено
        expect(mockTelegramService.sendNewOrderNotification)
            .toHaveBeenCalledWith(booking.id);
    });
    
    test('should not send notification if Telegram disabled', async () => {
        // Отключаем Telegram для пользователя
        await updateUserTelegramSettings(userId, { enabled: false });
        
        // Создаем заказ
        const booking = await createTestBooking();
        
        // Проверяем, что уведомление НЕ отправлено
        expect(mockTelegramService.sendNewOrderNotification)
            .not.toHaveBeenCalled();
    });
});
```

## 9. Мониторинг и метрики

### Сбор метрик производительности

```javascript
const { performance } = require('perf_hooks');

async function sendTelegramNotificationWithMetrics(chatId, message) {
    const startTime = performance.now();
    
    try {
        const result = await telegramService.sendMessage(chatId, message);
        
        const duration = performance.now() - startTime;
        
        // Записываем метрики
        await recordMetrics('telegram_notification_success', {
            duration,
            chatId,
            messageLength: message.length
        });
        
        return result;
        
    } catch (error) {
        const duration = performance.now() - startTime;
        
        // Записываем метрики ошибки
        await recordMetrics('telegram_notification_error', {
            duration,
            chatId,
            error: error.message,
            messageLength: message.length
        });
        
        throw error;
    }
}

// Запись метрик
async function recordMetrics(metricName, data) {
    try {
        await db.query(
            `INSERT INTO metrics (name, data, created_at) 
             VALUES ($1, $2, NOW())`,
            [metricName, JSON.stringify(data)]
        );
    } catch (error) {
        console.error('Ошибка записи метрик:', error);
    }
}
```

## 10. Конфигурация и настройки

### Динамическая конфигурация

```javascript
class TelegramConfig {
    constructor() {
        this.config = {
            maxRetries: 3,
            retryDelay: 1000,
            maxMessageLength: 4096,
            rateLimit: 30, // сообщений в секунду
            enabled: true
        };
    }
    
    async loadFromDatabase() {
        try {
            const result = await db.query(
                'SELECT config_value FROM system_config WHERE config_key = $1',
                ['telegram_settings']
            );
            
            if (result.rows.length > 0) {
                this.config = { ...this.config, ...JSON.parse(result.rows[0].config_value) };
            }
        } catch (error) {
            console.error('Ошибка загрузки конфигурации Telegram:', error);
        }
    }
    
    get(key) {
        return this.config[key];
    }
    
    set(key, value) {
        this.config[key] = value;
    }
    
    async saveToDatabase() {
        try {
            await db.query(
                `INSERT INTO system_config (config_key, config_value, updated_at) 
                 VALUES ($1, $2, NOW())
                 ON CONFLICT (config_key) 
                 DO UPDATE SET config_value = $2, updated_at = NOW()`,
                ['telegram_settings', JSON.stringify(this.config)]
            );
        } catch (error) {
            console.error('Ошибка сохранения конфигурации Telegram:', error);
        }
    }
}

// Использование
const telegramConfig = new TelegramConfig();
await telegramConfig.loadFromDatabase();

if (telegramConfig.get('enabled')) {
    // Отправляем уведомления
}
```

Эти примеры демонстрируют различные способы использования Telegram-интеграции в вашем проекте. Адаптируйте их под ваши конкретные потребности и архитектуру.
