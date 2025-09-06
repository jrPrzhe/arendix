const axios = require('axios');
const crypto = require('crypto');

class TelegramService {
    constructor() {
        this.botToken = process.env.TELEGRAM_BOT_TOKEN;
        this.webAppUrl = process.env.TELEGRAM_WEBAPP_URL || 'https://yourdomain.com';
        
        if (!this.botToken) {
            throw new Error('TELEGRAM_BOT_TOKEN не настроен в переменных окружения');
        }
        
        this.apiBaseUrl = `https://api.telegram.org/bot${this.botToken}`;
    }

    /**
     * Проверяет, является ли URL локальным (для отладки)
     */
    isLocalUrl(url) {
        return url.includes('localhost') || url.includes('127.0.0.1') || url.startsWith('http://');
    }

    /**
     * Получает безопасный URL для Web App (HTTPS для продакшена, без Web App для локальной разработки)
     */
    getSafeWebAppUrl(orderId, additionalParams = '') {
        const baseUrl = `${this.webAppUrl}?order=${orderId}${additionalParams}`;
        
        // Для локальной разработки не используем Web App кнопки
        if (this.isLocalUrl(this.webAppUrl)) {
            return null;
        }
        
        return baseUrl;
    }



    /**
     * Отправляет базовое сообщение в Telegram
     */
    async sendMessage(chatId, text, options = {}) {
        if (!chatId) {
            throw new Error('chat_id обязателен для отправки сообщения');
        }

        try {
            const payload = {
                chat_id: chatId,
                text: text,
                parse_mode: 'HTML',
                ...options
            };

            const response = await axios.post(`${this.apiBaseUrl}/sendMessage`, payload);
            
            if (response.data.ok) {
                return {
                    success: true,
                    message_id: response.data.result.message_id,
                    data: response.data.result
                };
            } else {
                throw new Error(`Telegram API error: ${response.data.description}`);
            }
        } catch (error) {
            console.error('Ошибка отправки Telegram сообщения:', error);
            throw error;
        }
    }

    /**
     * Отправляет уведомление о новом заказе
     */
    async sendNewOrderNotification(chatId, orderData) {
        const message = `
🆕 <b>Новый заказ!</b>

📦 Товар: ${orderData.productTitle}
👤 Клиент: ${orderData.clientName}
📅 Даты: ${orderData.startDate} - ${orderData.endDate}
💰 Сумма: ${orderData.totalAmount} ₽

<a href="${this.webAppUrl}?order=${orderData.orderId}">Посмотреть заказ</a>
        `.trim();

        const webAppUrl = this.getSafeWebAppUrl(orderData.orderId);
        
        const options = {};
        if (webAppUrl) {
            options.reply_markup = {
                inline_keyboard: [[
                    { text: 'Открыть заказ', web_app: { url: webAppUrl } }
                ]]
            };
        }
        
        return this.sendMessage(chatId, message, options);
    }

    /**
     * Отправляет уведомление об изменении статуса заказа
     */
    async sendStatusChangeNotification(chatId, orderData) {
        const statusEmojis = {
            'confirmed': '✅',
            'in_progress': '🚚',
            'completed': '🎉',
            'cancelled': '❌',
            'disputed': '⚠️'
        };

        const emoji = statusEmojis[orderData.newStatus] || '📋';
        const statusText = this.getStatusText(orderData.newStatus);

        const message = `
${emoji} <b>Статус заказа изменен</b>

📦 Товар: ${orderData.productTitle}
🆔 Заказ: #${orderData.orderId}
📊 Новый статус: ${statusText}
👤 Клиент: ${orderData.clientName}

<a href="${this.webAppUrl}?order=${orderData.orderId}">Посмотреть заказ</a>
        `.trim();

        const webAppUrl = this.getSafeWebAppUrl(orderData.orderId);
        
        const options = {};
        if (webAppUrl) {
            options.reply_markup = {
                inline_keyboard: [[
                    { text: 'Открыть заказ', web_app: { url: webAppUrl } }
                ]]
            };
        }
        
        return this.sendMessage(chatId, message, options);
    }

    /**
     * Отправляет уведомление о новом сообщении в чате заказа
     */
    async sendNewMessageNotification(chatId, messageData) {
        const message = `
💬 <b>Новое сообщение в заказе</b>

📦 Товар: ${messageData.productTitle}
🆔 Заказ: #${messageData.orderId}
👤 От: ${messageData.senderName}
📝 Сообщение: ${messageData.messageText.substring(0, 100)}${messageData.messageText.length > 100 ? '...' : ''}

<a href="${this.webAppUrl}?order=${messageData.orderId}&chat=1">Открыть чат</a>
        `.trim();

        const webAppUrl = this.getSafeWebAppUrl(messageData.orderId, '&chat=1');
        
        const options = {};
        if (webAppUrl) {
            options.reply_markup = {
                inline_keyboard: [[
                    { text: 'Открыть чат', web_app: { url: webAppUrl } }
                ]]
            };
        }
        
        return this.sendMessage(chatId, message, options);
    }

    /**
     * Отправляет системное уведомление
     */
    async sendSystemNotification(chatId, systemData) {
        const message = `
🔔 <b>Системное уведомление</b>

${systemData.title}
${systemData.message}

${systemData.actionUrl ? `<a href="${this.webAppUrl}${systemData.actionUrl}">Подробнее</a>` : ''}
        `.trim();

        return this.sendMessage(chatId, message);
    }

    /**
     * Проверяет подпись данных от Telegram Web App
     */
    verifyWebAppData(initData) {
        if (!this.botToken) {
            throw new Error('Telegram bot token не настроен');
        }

        try {
            // Разбираем initData
            const params = new URLSearchParams(initData);
            const hash = params.get('hash');
            
            if (!hash) {
                return false;
            }

            // Удаляем hash из параметров для проверки подписи
            params.delete('hash');
            
            // Сортируем параметры по алфавиту
            const sortedParams = Array.from(params.entries())
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => `${key}=${value}`)
                .join('\n');

            // Создаем секретный ключ
            const secretKey = crypto.createHmac('sha256', 'WebAppData')
                .update(this.botToken)
                .digest();

            // Вычисляем подпись
            const calculatedHash = crypto.createHmac('sha256', secretKey)
                .update(sortedParams)
                .digest('hex');

            return calculatedHash === hash;
        } catch (error) {
            console.error('Ошибка проверки подписи Web App данных:', error);
            return false;
        }
    }

    /**
     * Получает текст статуса на русском языке
     */
    getStatusText(status) {
        const statusTexts = {
            'draft': 'Черновик',
            'pending': 'Ожидает подтверждения',
            'confirmed': 'Подтвержден',
            'in_progress': 'В процессе',
            'completed': 'Завершен',
            'cancelled': 'Отменен',
            'rejected': 'Отклонен',
            'disputed': 'Оспорен'
        };

        return statusTexts[status] || status;
    }

    /**
     * Отправляет тестовое уведомление
     */
    async sendTestNotification(chatId) {
        const message = `
🧪 <b>Тестовое уведомление</b>

✅ Telegram-интеграция работает корректно!
⏰ Время: ${new Date().toLocaleString('ru-RU')}
🔗 Бот: @ww_parking_bot

Это уведомление отправлено для проверки работоспособности системы.
        `.trim();

        return this.sendMessage(chatId, message);
    }

    /**
     * Генерирует 6-значный код для привязки Telegram аккаунта
     */
    generateBindingCode() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    /**
     * Устанавливает команды бота
     */
    async setBotCommands() {
        try {
            const commands = [
                { command: 'start', description: 'Запустить бота' },
                { command: 'bind', description: 'Привязать аккаунт' },
                { command: 'notifications', description: 'Управление уведомлениями' },
                { command: 'help', description: 'Помощь' }
            ];

            const response = await axios.post(`${this.apiBaseUrl}/setMyCommands`, {
                commands: commands
            });

            if (response.data.ok) {
                console.log('✅ Команды бота установлены');
                return true;
            } else {
                console.error('❌ Ошибка установки команд бота:', response.data.description);
                return false;
            }
        } catch (error) {
            console.error('❌ Ошибка установки команд бота:', error.message);
            return false;
        }
    }

    /**
     * Получает информацию о боте
     */
    async getBotInfo() {
        try {
            const response = await axios.get(`${this.apiBaseUrl}/getMe`);
            
            if (response.data.ok) {
                return response.data.result;
            } else {
                throw new Error(`Telegram API error: ${response.data.description}`);
            }
        } catch (error) {
            console.error('❌ Ошибка получения информации о боте:', error.message);
            throw error;
        }
    }
}

module.exports = TelegramService;
