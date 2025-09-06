const db = require('../config/database');
const TelegramService = require('./telegramService');
const telegramService = new TelegramService();

class TelegramNotificationService {
    /**
     * Отправляет уведомление о новом заказе
     */
    async sendNewOrderNotification(bookingId) {
        try {
            // Получаем данные заказа
            const bookingResult = await db.query(
                `SELECT b.id, b.start_date, b.end_date, b.total_amount, b.status,
                        p.title as product_title, p.id as product_id,
                        u.first_name, u.last_name, u.telegram_chat_id, u.tg_notifications_enabled
                 FROM bookings b
                 JOIN products p ON b.product_id = p.id
                 JOIN users u ON p.seller_id = u.id
                 WHERE b.id = $1`,
                [bookingId]
            );

            if (bookingResult.rows.length === 0) {
                console.log(`Заказ ${bookingId} не найден`);
                return;
            }

            const booking = bookingResult.rows[0];

            // Проверяем, включены ли Telegram-уведомления
            if (!booking.telegram_chat_id || !booking.tg_notifications_enabled) {
                return;
            }

            // Форматируем даты
            const startDate = new Date(booking.start_date).toLocaleDateString('ru-RU');
            const endDate = new Date(booking.end_date).toLocaleDateString('ru-RU');

            const orderData = {
                orderId: booking.id,
                productTitle: booking.product_title,
                clientName: `${booking.first_name} ${booking.last_name}`,
                startDate: startDate,
                endDate: endDate,
                totalAmount: booking.total_amount
            };

            // Отправляем уведомление
            const result = await telegramService.sendNewOrderNotification(
                booking.telegram_chat_id,
                orderData
            );

            // Логируем отправку
            await this.logNotification(booking.id, booking.telegram_chat_id, 
                'new_order', result.success ? 'sent' : 'failed');

            return result;

        } catch (error) {
            console.error('Ошибка отправки уведомления о новом заказе:', error);
            throw error;
        }
    }

    /**
     * Отправляет уведомление об изменении статуса заказа
     */
    async sendStatusChangeNotification(bookingId, newStatus, oldStatus) {
        try {
            // Получаем данные заказа
            const bookingResult = await db.query(
                `SELECT b.id, b.status, p.title as product_title,
                        s.telegram_chat_id as seller_telegram_chat_id, 
                        s.tg_notifications_enabled as seller_notifications_enabled,
                        c.telegram_chat_id as client_telegram_chat_id,
                        c.tg_notifications_enabled as client_notifications_enabled,
                        c.first_name, c.last_name
                 FROM bookings b
                 JOIN products p ON b.product_id = p.id
                 JOIN users s ON b.seller_id = s.id
                 JOIN users c ON b.client_id = c.id
                 WHERE b.id = $1`,
                [bookingId]
            );

            if (bookingResult.rows.length === 0) {
                return;
            }

            const booking = bookingResult.rows[0];

            // Определяем, кому отправлять уведомление
            let targetChatId = null;
            let targetNotificationsEnabled = false;
            let isClientNotification = false;

            // Для подтверждения заказа (confirmed) - уведомляем клиента
            if (newStatus === 'confirmed') {
                targetChatId = booking.client_telegram_chat_id;
                targetNotificationsEnabled = booking.client_notifications_enabled;
                isClientNotification = true;
            }
            // Для других статусов - уведомляем продавца
            else {
                targetChatId = booking.seller_telegram_chat_id;
                targetNotificationsEnabled = booking.seller_notifications_enabled;
                isClientNotification = false;
            }

            // Проверяем, включены ли Telegram-уведомления
            if (!targetChatId || !targetNotificationsEnabled) {
                console.log(`Telegram уведомления отключены для ${isClientNotification ? 'клиента' : 'продавца'} заказа ${bookingId}`);
                return;
            }

            // Отправляем уведомление только для важных изменений статуса
            const importantStatuses = ['confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'];
            if (!importantStatuses.includes(newStatus)) {
                console.log(`Статус ${newStatus} не является важным для уведомлений`);
                return;
            }

            const orderData = {
                orderId: booking.id,
                productTitle: booking.product_title,
                newStatus: newStatus,
                oldStatus: oldStatus,
                clientName: `${booking.first_name} ${booking.last_name}`
            };

            console.log(`📤 Отправляем уведомление об изменении статуса ${oldStatus} → ${newStatus} для ${isClientNotification ? 'клиента' : 'продавца'} (chat_id: ${targetChatId})`);

            const result = await telegramService.sendStatusChangeNotification(
                targetChatId,
                orderData
            );

            // Логируем отправку
            await this.logNotification(booking.id, targetChatId, 
                'status_change', result.success ? 'sent' : 'failed');

            return result;

        } catch (error) {
            console.error('Ошибка отправки уведомления об изменении статуса:', error);
            throw error;
        }
    }

    /**
     * Отправляет уведомление о новом сообщении в чате заказа
     */
    async sendNewMessageNotification(messageId) {
        try {
            // Получаем данные сообщения
            const messageResult = await db.query(
                `SELECT m.id, m.message_text, m.created_at,
                        b.id as booking_id, p.title as product_title,
                        u.telegram_chat_id, u.tg_notifications_enabled,
                        sender.first_name as sender_first_name, sender.last_name as sender_last_name
                 FROM messages m
                 JOIN bookings b ON m.booking_id = b.id
                 JOIN products p ON b.product_id = p.id
                 JOIN users u ON p.seller_id = u.id
                 JOIN users sender ON m.sender_id = sender.id
                 WHERE m.id = $1`,
                [messageId]
            );

            if (messageResult.rows.length === 0) {
                return;
            }

            const message = messageResult.rows[0];

            // Проверяем, включены ли Telegram-уведомления
            if (!message.telegram_chat_id || !message.tg_notifications_enabled) {
                return;
            }

            // Не отправляем уведомления о собственных сообщениях продавца
            const senderResult = await db.query(
                'SELECT role FROM users WHERE id = $1',
                [message.sender_id]
            );

            if (senderResult.rows[0]?.role === 'seller') {
                return;
            }

            const messageData = {
                orderId: message.booking_id,
                productTitle: message.product_title,
                senderName: `${message.sender_first_name} ${message.sender_last_name}`,
                messageText: message.message_text
            };

            const result = await telegramService.sendNewMessageNotification(
                message.telegram_chat_id,
                messageData
            );

            // Логируем отправку
            await this.logNotification(message.booking_id, message.telegram_chat_id, 
                'new_message', result.success ? 'sent' : 'failed');

            return result;

        } catch (error) {
            console.error('Ошибка отправки уведомления о новом сообщении:', error);
            throw error;
        }
    }

    /**
     * Отправляет системное уведомление
     */
    async sendSystemNotification(userId, title, message, actionUrl = null) {
        try {
            // Получаем данные пользователя
            const userResult = await db.query(
                'SELECT telegram_chat_id, tg_notifications_enabled FROM users WHERE id = $1',
                [userId]
            );

            if (userResult.rows.length === 0) {
                return;
            }

            const user = userResult.rows[0];

            // Проверяем, включены ли Telegram-уведомления
            if (!user.telegram_chat_id || !user.tg_notifications_enabled) {
                return;
            }

            const systemData = {
                title: title,
                message: message,
                actionUrl: actionUrl
            };

            const result = await telegramService.sendSystemNotification(
                user.telegram_chat_id,
                systemData
            );

            // Логируем отправку
            await this.logNotification(null, user.telegram_chat_id, 
                'system', result.success ? 'sent' : 'failed');

            return result;

        } catch (error) {
            console.error('Ошибка отправки системного уведомления:', error);
            throw error;
        }
    }

    /**
     * Отправляет массовое уведомление всем продавцам
     */
    async sendMassNotificationToSellers(title, message, actionUrl = null) {
        try {
            // Получаем всех продавцов с подключенным Telegram
            const sellersResult = await db.query(
                `SELECT id, telegram_chat_id, tg_notifications_enabled 
                 FROM users 
                 WHERE role = 'seller' 
                 AND telegram_chat_id IS NOT NULL 
                 AND tg_notifications_enabled = TRUE`,
                []
            );

            const results = [];
            const systemData = { title, message, actionUrl };

            for (const seller of sellersResult.rows) {
                try {
                    const result = await telegramService.sendSystemNotification(
                        seller.telegram_chat_id,
                        systemData
                    );

                    results.push({
                        sellerId: seller.id,
                        chatId: seller.telegram_chat_id,
                        success: result.success
                    });

                    // Логируем отправку
                    await this.logNotification(null, seller.telegram_chat_id, 
                        'mass_system', result.success ? 'sent' : 'failed');

                } catch (error) {
                    console.error(`Ошибка отправки массового уведомления продавцу ${seller.id}:`, error);
                    results.push({
                        sellerId: seller.id,
                        chatId: seller.telegram_chat_id,
                        success: false,
                        error: error.message
                    });
                }
            }

            return results;

        } catch (error) {
            console.error('Ошибка отправки массового уведомления:', error);
            throw error;
        }
    }

    /**
     * Логирует отправку уведомления
     */
    async logNotification(bookingId, chatId, messageType, status, errorMessage = null) {
        try {
            await db.query(
                `INSERT INTO telegram_notification_logs 
                 (user_id, chat_id, message_text, message_type, status, error_message)
                 VALUES (
                     (SELECT id FROM users WHERE telegram_chat_id = $1),
                     $1, 
                     $2, 
                     $3, 
                     $4, 
                     $5
                 )`,
                [chatId, `Уведомление типа: ${messageType}`, messageType, status, errorMessage]
            );
        } catch (error) {
            console.error('Ошибка логирования уведомления:', error);
        }
    }

    /**
     * Получает статистику отправки уведомлений
     */
    async getNotificationStats(userId, days = 30) {
        try {
            const result = await db.query(
                `SELECT 
                    message_type,
                    status,
                    COUNT(*) as count,
                    DATE(sent_at) as date
                 FROM telegram_notification_logs tnl
                 JOIN users u ON tnl.user_id = u.id
                 WHERE u.id = $1 
                 AND sent_at >= NOW() - INTERVAL '${days} days'
                 GROUP BY message_type, status, DATE(sent_at)
                 ORDER BY date DESC, message_type`,
                [userId]
            );

            return result.rows;
        } catch (error) {
            console.error('Ошибка получения статистики уведомлений:', error);
            throw error;
        }
    }
}

module.exports = new TelegramNotificationService();
