const db = require('../config/database');
const TelegramService = require('./telegramService');

class TelegramCampaignService {
    constructor() {
        this.telegramService = new TelegramService();
    }

    /**
     * Создание новой кампании рассылки
     */
    async createCampaign(campaignData, createdBy) {
        const {
            name,
            description,
            message_text,
            target_type,
            target_categories = [],
            target_sellers = [],
            scheduled_at
        } = campaignData;

        // Обрабатываем scheduled_at - если пустая строка, то NULL
        const processedScheduledAt = scheduled_at && scheduled_at.trim() !== '' ? scheduled_at : null;

        const query = `
            INSERT INTO telegram_campaigns (
                name, description, message_text, target_type, 
                target_categories, target_sellers, scheduled_at, created_by
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *
        `;

        const values = [
            name, description, message_text, target_type,
            target_categories, target_sellers, processedScheduledAt, createdBy
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Получение всех кампаний
     */
    async getAllCampaigns() {
        const query = `
            SELECT tc.*, u.first_name, u.last_name as creator_name
            FROM telegram_campaigns tc
            LEFT JOIN users u ON tc.created_by = u.id
            ORDER BY tc.created_at DESC
        `;

        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Получение кампании по ID
     */
    async getCampaignById(campaignId) {
        const query = `
            SELECT tc.*, u.first_name, u.last_name as creator_name
            FROM telegram_campaigns tc
            LEFT JOIN users u ON tc.created_by = u.id
            WHERE tc.id = $1
        `;

        const result = await db.query(query, [campaignId]);
        return result.rows[0];
    }

    /**
     * Обновление кампании
     */
    async updateCampaign(campaignId, updateData) {
        const {
            name,
            description,
            message_text,
            target_type,
            target_categories,
            target_sellers,
            scheduled_at,
            status
        } = updateData;

        // Обрабатываем scheduled_at - если пустая строка, то NULL
        const processedScheduledAt = scheduled_at && scheduled_at.trim() !== '' ? scheduled_at : null;

        const query = `
            UPDATE telegram_campaigns 
            SET name = COALESCE($2, name),
                description = COALESCE($3, description),
                message_text = COALESCE($4, message_text),
                target_type = COALESCE($5, target_type),
                target_categories = COALESCE($6, target_categories),
                target_sellers = COALESCE($7, target_sellers),
                scheduled_at = COALESCE($8, scheduled_at),
                status = COALESCE($9, status),
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
        `;

        const values = [
            campaignId, name, description, message_text, target_type,
            target_categories, target_sellers, processedScheduledAt, status
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Удаление кампании
     */
    async deleteCampaign(campaignId) {
        const query = 'DELETE FROM telegram_campaigns WHERE id = $1 RETURNING *';
        const result = await db.query(query, [campaignId]);
        return result.rows[0];
    }

    /**
     * Получение списка получателей для кампании
     */
    async getCampaignRecipients(campaignId) {
        const campaign = await this.getCampaignById(campaignId);
        if (!campaign) {
            throw new Error('Кампания не найдена');
        }

        let query;
        let values = [];

        switch (campaign.target_type) {
            case 'all_sellers':
                query = `
                    SELECT id, first_name, last_name, store_name, telegram_chat_id, telegram_username, city
                    FROM users 
                    WHERE role = 'seller' 
                    AND telegram_chat_id IS NOT NULL 
                    AND status = 'active'
                `;
                break;

            case 'by_category':
                query = `
                    SELECT DISTINCT u.id, u.first_name, u.last_name, u.store_name, 
                           u.telegram_chat_id, u.telegram_username, u.city
                    FROM users u
                    JOIN products p ON u.id = p.seller_id
                    WHERE u.role = 'seller' 
                    AND u.telegram_chat_id IS NOT NULL 
                    AND u.status = 'active'
                    AND p.category_id = ANY($1)
                `;
                values = [campaign.target_categories];
                break;

            case 'specific_sellers':
                query = `
                    SELECT id, first_name, last_name, store_name, telegram_chat_id, telegram_username, city
                    FROM users 
                    WHERE id = ANY($1)
                    AND role = 'seller' 
                    AND telegram_chat_id IS NOT NULL 
                    AND status = 'active'
                `;
                values = [campaign.target_sellers];
                break;

            default:
                throw new Error('Неизвестный тип целевой аудитории');
        }

        const result = await db.query(query, values);
        return result.rows;
    }

    /**
     * Выполнение кампании рассылки
     */
    async executeCampaign(campaignId) {
        const campaign = await this.getCampaignById(campaignId);
        if (!campaign) {
            throw new Error('Кампания не найдена');
        }

        if (campaign.status !== 'draft' && campaign.status !== 'scheduled') {
            throw new Error('Кампания не может быть выполнена в текущем статусе');
        }

        // Обновляем статус на активный
        await this.updateCampaign(campaignId, { status: 'active' });

        // Получаем список получателей
        const recipients = await this.getCampaignRecipients(campaignId);
        
        if (recipients.length === 0) {
            await this.updateCampaign(campaignId, { 
                status: 'completed',
                completed_at: new Date()
            });
            return { message: 'Нет получателей для рассылки', recipientsCount: 0 };
        }

        // Создаем записи в логах
        const logQuery = `
            INSERT INTO telegram_campaign_logs (
                campaign_id, user_id, chat_id, message_text, status
            ) VALUES ($1, $2, $3, $4, $5)
        `;

        const logs = [];
        for (const recipient of recipients) {
            const logResult = await db.query(logQuery, [
                campaignId,
                recipient.id,
                recipient.telegram_chat_id,
                campaign.message_text,
                'pending'
            ]);
            logs.push(logResult.rows[0]);
        }

        // Отправляем сообщения
        let successCount = 0;
        let failCount = 0;

        for (const recipient of recipients) {
            try {
                // Подготавливаем персонализированное сообщение
                const personalizedMessage = this.preparePersonalizedMessage(
                    campaign.message_text, 
                    recipient, 
                    campaign
                );

                await this.telegramService.sendMessage(
                    recipient.telegram_chat_id,
                    personalizedMessage
                );

                // Обновляем статус в логах
                await db.query(
                    'UPDATE telegram_campaign_logs SET status = $1, delivered_at = NOW() WHERE campaign_id = $2 AND user_id = $3',
                    ['delivered', campaignId, recipient.id]
                );

                successCount++;
            } catch (error) {
                console.error(`Ошибка отправки сообщения пользователю ${recipient.id}:`, error);
                
                // Обновляем статус в логах
                await db.query(
                    'UPDATE telegram_campaign_logs SET status = $1, error_message = $2 WHERE campaign_id = $3 AND user_id = $4',
                    ['failed', error.message, campaignId, recipient.id]
                );

                failCount++;
            }
        }

        // Обновляем статус кампании
        await this.updateCampaign(campaignId, { 
            status: 'completed',
            completed_at: new Date()
        });

        return {
            message: 'Кампания выполнена',
            totalRecipients: recipients.length,
            successCount,
            failCount
        };
    }

    /**
     * Получение статистики кампании
     */
    async getCampaignStats(campaignId) {
        const query = `
            SELECT 
                COUNT(*) as total_messages,
                COUNT(CASE WHEN status = 'delivered' THEN 1 END) as delivered_count,
                COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_count,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count
            FROM telegram_campaign_logs 
            WHERE campaign_id = $1
        `;

        const result = await db.query(query, [campaignId]);
        return result.rows[0];
    }

    /**
     * Получение логов кампании
     */
    async getCampaignLogs(campaignId) {
        const query = `
            SELECT tcl.*, u.first_name, u.last_name, u.store_name
            FROM telegram_campaign_logs tcl
            JOIN users u ON tcl.user_id = u.id
            WHERE tcl.campaign_id = $1
            ORDER BY tcl.sent_at DESC
        `;

        const result = await db.query(query, [campaignId]);
        return result.rows;
    }

    /**
     * Создание шаблона сообщения
     */
    async createMessageTemplate(templateData, createdBy) {
        const { name, description, template_text, variables = {} } = templateData;

        const query = `
            INSERT INTO telegram_message_templates (
                name, description, template_text, variables, created_by
            ) VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const values = [name, description, template_text, variables, createdBy];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Получение всех шаблонов сообщений
     */
    async getAllMessageTemplates() {
        const query = `
            SELECT tmt.*, u.first_name, u.last_name as creator_name
            FROM telegram_message_templates tmt
            LEFT JOIN users u ON tmt.created_by = u.id
            WHERE tmt.is_active = true
            ORDER BY tmt.created_at DESC
        `;

        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Получение шаблона по ID
     */
    async getMessageTemplateById(templateId) {
        const query = 'SELECT * FROM telegram_message_templates WHERE id = $1';
        const result = await db.query(query, [templateId]);
        return result.rows[0];
    }

    /**
     * Обновление шаблона
     */
    async updateMessageTemplate(templateId, updateData) {
        const { name, description, template_text, variables, is_active } = updateData;

        const query = `
            UPDATE telegram_message_templates 
            SET name = COALESCE($2, name),
                description = COALESCE($3, description),
                template_text = COALESCE($4, template_text),
                variables = COALESCE($5, variables),
                is_active = COALESCE($6, is_active),
                updated_at = NOW()
            WHERE id = $1
            RETURNING *
        `;

        const values = [templateId, name, description, template_text, variables, is_active];
        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Удаление шаблона
     */
    async deleteMessageTemplate(templateId) {
        const query = 'DELETE FROM telegram_message_templates WHERE id = $1 RETURNING *';
        const result = await db.query(query, [templateId]);
        return result.rows[0];
    }

    /**
     * Получение доступных переменных для шаблонов
     */
    getTemplateVariables() {
        return {
            user: ['first_name', 'last_name', 'store_name', 'city'],
            system: ['platform_name', 'current_date', 'support_email'],
            custom: ['campaign_name', 'sender_name']
        };
    }

    /**
     * Подготовка персонализированного сообщения с заменой переменных
     */
    preparePersonalizedMessage(templateText, recipient, campaign) {
        let message = templateText;

        // Заменяем переменные пользователя
        if (recipient.first_name) {
            message = message.replace(/\{\{first_name\}\}/g, recipient.first_name);
        }
        if (recipient.last_name) {
            message = message.replace(/\{\{last_name\}\}/g, recipient.last_name);
        }
        if (recipient.store_name) {
            message = message.replace(/\{\{store_name\}\}/g, recipient.store_name);
        }
        if (recipient.city) {
            message = message.replace(/\{\{city\}\}/g, recipient.city);
        }

        // Заменяем системные переменные
        message = message.replace(/\{\{platform_name\}\}/g, 'Arenda Platform');
        message = message.replace(/\{\{current_date\}\}/g, new Date().toLocaleDateString('ru-RU'));
        message = message.replace(/\{\{support_email\}\}/g, 'support@arenda.com');

        // Заменяем пользовательские переменные
        if (campaign.name) {
            message = message.replace(/\{\{campaign_name\}\}/g, campaign.name);
        }
        if (campaign.creator_name) {
            message = message.replace(/\{\{sender_name\}\}/g, campaign.creator_name);
        }

        return message;
    }

    /**
     * Получение списка всех продавцов с Telegram аккаунтами
     */
    async getTelegramSellers() {
        const query = `
            SELECT id, first_name, last_name, store_name, telegram_username, telegram_chat_id, city
            FROM users 
            WHERE role = 'seller' 
            AND telegram_chat_id IS NOT NULL 
            AND status = 'active'
            ORDER BY first_name, last_name
        `;

        const result = await db.query(query);
        return result.rows;
    }
}

module.exports = TelegramCampaignService;
