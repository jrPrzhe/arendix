const { query } = require('../config/database');
const notificationTemplateService = require('./notificationTemplateService');

class NotificationService {
    
    /**
     * Создать системное уведомление с использованием шаблона
     */
    async createSystemNotification(userId, actionType, userType, data) {
        try {
            // Получаем текст уведомления из шаблона
            const notificationText = await notificationTemplateService.getNotificationText(
                actionType, 
                userType, 
                'system', 
                data
            );
            
            if (!notificationText) {
                console.log(`❌ Не удалось получить текст уведомления для ${actionType} - ${userType}`);
                return null;
            }
            
            // Создаем уведомление в базе данных
            const result = await query(`
                INSERT INTO notifications (user_id, type, message, data, created_at)
                VALUES ($1, $2, $3, $4, NOW())
                RETURNING id
            `, [userId, actionType, notificationText, JSON.stringify(data)]);
            
            console.log(`✅ Системное уведомление создано:`, {
                userId,
                actionType,
                userType,
                notificationId: result.rows[0].id
            });
            
            return result.rows[0].id;
            
        } catch (error) {
            console.error('❌ Ошибка создания системного уведомления:', error);
            return null;
        }
    }
    
    /**
     * Отправить email уведомление с использованием шаблона
     */
    async sendEmailNotification(userEmail, actionType, userType, data) {
        try {
            // Получаем текст email из шаблона
            const emailText = await notificationTemplateService.getNotificationText(
                actionType, 
                userType, 
                'email', 
                data
            );
            
            if (!emailText) {
                console.log(`❌ Не удалось получить email шаблон для ${actionType} - ${userType}`);
                return false;
            }
            
            // TODO: Здесь будет интеграция с email сервисом
            console.log(`📧 Email уведомление готово для отправки:`, {
                to: userEmail,
                actionType,
                userType,
                subject: `Уведомление: ${actionType}`,
                text: emailText.substring(0, 100) + '...'
            });
            
            // Пока просто логируем, что email готов
            return true;
            
        } catch (error) {
            console.error('❌ Ошибка отправки email уведомления:', error);
            return false;
        }
    }
    
    /**
     * Отправить Telegram уведомление с использованием шаблона
     */
    async sendTelegramNotification(telegramChatId, actionType, userType, data) {
        try {
            // Получаем текст Telegram из шаблона
            const telegramText = await notificationTemplateService.getNotificationText(
                actionType, 
                userType, 
                'telegram', 
                data
            );
            
            if (!telegramText) {
                console.log(`❌ Не удалось получить Telegram шаблон для ${actionType} - ${userType}`);
                return false;
            }
            
            // TODO: Здесь будет интеграция с Telegram ботом
            console.log(`📱 Telegram уведомление готово для отправки:`, {
                chatId: telegramChatId,
                actionType,
                userType,
                text: telegramText.substring(0, 100) + '...'
            });
            
            // Пока просто логируем, что Telegram готов
            return true;
            
        } catch (error) {
            console.error('❌ Ошибка отправки Telegram уведомления:', error);
            return false;
        }
    }
    
    /**
     * Отправить многоканальное уведомление
     */
    async sendMultiChannelNotification(userId, userEmail, telegramChatId, actionType, userType, data) {
        try {
            console.log(`🚀 Отправка многоканального уведомления:`, {
                userId,
                actionType,
                userType,
                data: data,
                channels: {
                    system: true,
                    email: !!userEmail,
                    telegram: !!telegramChatId
                }
            });
            
            const results = {
                system: false,
                email: false,
                telegram: false
            };
            
            // 1. Системное уведомление
            const systemNotificationId = await this.createSystemNotification(userId, actionType, userType, data);
            results.system = !!systemNotificationId;
            
            // 2. Email уведомление (если есть email)
            if (userEmail) {
                results.email = await this.sendEmailNotification(userEmail, actionType, userType, data);
            }
            
            // 3. Telegram уведомление (если есть chatId)
            if (telegramChatId) {
                results.telegram = await this.sendTelegramNotification(telegramChatId, actionType, userType, data);
            }
            
            console.log(`✅ Результаты отправки уведомлений:`, results);
            
            return {
                success: true,
                results,
                systemNotificationId
            };
            
        } catch (error) {
            console.error('❌ Ошибка отправки многоканального уведомления:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    /**
     * Проверить, нужно ли отправлять уведомление
     */
    async shouldSendNotification(actionType, userType) {
        return await notificationTemplateService.hasActiveTemplate(actionType, userType);
    }
    
    /**
     * Получить статистику отправленных уведомлений
     */
    async getNotificationStats() {
        try {
            const result = await query(`
                SELECT 
                    type,
                    COUNT(*) as count,
                    DATE(created_at) as date
                FROM notifications 
                WHERE created_at >= NOW() - INTERVAL '30 days'
                GROUP BY type, DATE(created_at)
                ORDER BY date DESC, count DESC
            `);
            
            return result.rows;
        } catch (error) {
            console.error('❌ Ошибка получения статистики уведомлений:', error);
            return [];
        }
    }
}

module.exports = new NotificationService();
