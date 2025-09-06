const { query } = require('../config/database');

class NotificationTemplateService {
    
    /**
     * Получить шаблон по типу действия и типу пользователя
     */
    async getTemplate(actionType, userType) {
        try {
            const result = await query(`
                SELECT * FROM notification_templates 
                WHERE action_type = $1 
                AND user_type = $2 
                AND is_active = true
            `, [actionType, userType]);
            
            if (result.rows.length === 0) {
                console.log(`❌ Шаблон не найден для action_type: ${actionType}, user_type: ${userType}`);
                return null;
            }
            
            return result.rows[0];
        } catch (error) {
            console.error('❌ Ошибка получения шаблона:', error);
            return null;
        }
    }
    
    /**
     * Заменить переменные в шаблоне
     */
    replaceVariables(template, data) {
        if (!template) return '';
        
        console.log('🔍 Замена переменных в шаблоне:', {
            template: template.substring(0, 100) + '...',
            data: data
        });
        
        let result = template;
        
        // Заменяем все переменные из data
        for (const [key, value] of Object.entries(data)) {
            const regex = new RegExp(`{${key}}`, 'g');
            const oldResult = result;
            result = result.replace(regex, value || '');
            
            if (oldResult !== result) {
                console.log(`✅ Заменена переменная {${key}} на "${value}"`);
            }
        }
        
        // Специальная обработка для booking_id
        if (data.booking_id) {
            result = result.replace(/#{booking_id}/g, data.booking_id);
        }
        
        console.log('🎯 Результат замены:', result.substring(0, 100) + '...');
        
        return result;
    }
    
    /**
     * Получить готовый текст уведомления для конкретного канала
     */
    async getNotificationText(actionType, userType, channel, data) {
        try {
            const template = await this.getTemplate(actionType, userType);
            
            if (!template) {
                console.log(`❌ Шаблон не найден для ${actionType} - ${userType}`);
                return null;
            }
            
            // Проверяем, включен ли канал
            const channelEnabled = {
                'email': template.email_enabled,
                'system': template.system_notification_enabled,
                'telegram': template.telegram_enabled
            };
            
            if (!channelEnabled[channel]) {
                console.log(`❌ Канал ${channel} отключен для шаблона ${actionType}`);
                return null;
            }
            
            // Получаем соответствующий шаблон
            let templateText = '';
            switch (channel) {
                case 'email':
                    templateText = template.email_template;
                    break;
                case 'system':
                    templateText = template.system_notification_template;
                    break;
                case 'telegram':
                    templateText = template.telegram_template;
                    break;
                default:
                    console.log(`❌ Неизвестный канал: ${channel}`);
                    return null;
            }
            
            if (!templateText) {
                console.log(`❌ Пустой шаблон для канала ${channel}`);
                return null;
            }
            
            // Заменяем переменные
            const finalText = this.replaceVariables(templateText, data);
            
            console.log(`✅ Шаблон готов для ${channel}:`, {
                actionType,
                userType,
                originalLength: templateText.length,
                finalLength: finalText.length
            });
            
            return finalText;
            
        } catch (error) {
            console.error('❌ Ошибка получения текста уведомления:', error);
            return null;
        }
    }
    
    /**
     * Получить все активные шаблоны для мониторинга
     */
    async getAllActiveTemplates() {
        try {
            const result = await query(`
                SELECT action_type, user_type, 
                       email_enabled, system_notification_enabled, telegram_enabled
                FROM notification_templates 
                WHERE is_active = true
                ORDER BY process_order
            `);
            
            return result.rows;
        } catch (error) {
            console.error('❌ Ошибка получения активных шаблонов:', error);
            return [];
        }
    }
    
    /**
     * Проверить, есть ли активный шаблон для события
     */
    async hasActiveTemplate(actionType, userType) {
        try {
            const result = await query(`
                SELECT COUNT(*) as count 
                FROM notification_templates 
                WHERE action_type = $1 
                AND user_type = $2 
                AND is_active = true
            `, [actionType, userType]);
            
            return result.rows[0].count > 0;
        } catch (error) {
            console.error('❌ Ошибка проверки активного шаблона:', error);
            return false;
        }
    }
}

module.exports = new NotificationTemplateService();
