const { query } = require('../config/database');

class NotificationTemplateController {
    // Получить все шаблоны уведомлений
    async getAllTemplates(req, res) {
        try {
            const result = await query(`
                SELECT 
                    id,
                    name,
                    description,
                    user_type,
                    action_type,
                    process_order,
                    email_template,
                    system_notification_template,
                    telegram_template,
                    is_active,
                    email_enabled,
                    system_notification_enabled,
                    telegram_enabled,
                    created_at,
                    updated_at
                FROM notification_templates 
                ORDER BY process_order ASC, user_type ASC
            `);

            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            console.error('Ошибка получения шаблонов:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка получения шаблонов уведомлений',
                error: error.message
            });
        }
    }

    // Получить шаблон по ID
    async getTemplateById(req, res) {
        try {
            const { id } = req.params;
            
            const result = await query(`
                SELECT * FROM notification_templates 
                WHERE id = $1
            `, [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Шаблон не найден'
                });
            }

            res.json({
                success: true,
                data: result.rows[0]
            });
        } catch (error) {
            console.error('Ошибка получения шаблона:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка получения шаблона',
                error: error.message
            });
        }
    }

    // Создать новый шаблон
    async createTemplate(req, res) {
        try {
            const {
                name,
                description,
                user_type,
                action_type,
                process_order,
                email_template,
                system_notification_template,
                telegram_template,
                email_enabled = true,
                system_notification_enabled = true,
                telegram_enabled = true
            } = req.body;

            // Валидация обязательных полей
            if (!name || !user_type || !action_type || !process_order) {
                return res.status(400).json({
                    success: false,
                    message: 'Необходимо заполнить все обязательные поля'
                });
            }

            const result = await query(`
                INSERT INTO notification_templates (
                    name, description, user_type, action_type, process_order,
                    email_template, system_notification_template, telegram_template,
                    email_enabled, system_notification_enabled, telegram_enabled
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                RETURNING *
            `, [
                name, description, user_type, action_type, process_order,
                email_template, system_notification_template, telegram_template,
                email_enabled, system_notification_enabled, telegram_enabled
            ]);

            res.status(201).json({
                success: true,
                message: 'Шаблон успешно создан',
                data: result.rows[0]
            });
        } catch (error) {
            console.error('Ошибка создания шаблона:', error);
            
            // Проверяем на дублирование
            if (error.code === '23505') {
                return res.status(400).json({
                    success: false,
                    message: 'Шаблон с таким типом пользователя и действием уже существует'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Ошибка создания шаблона',
                error: error.message
            });
        }
    }

    // Обновить шаблон
    async updateTemplate(req, res) {
        try {
            const { id } = req.params;
            const {
                name,
                description,
                user_type,
                action_type,
                process_order,
                email_template,
                system_notification_template,
                telegram_template,
                is_active,
                email_enabled,
                system_notification_enabled,
                telegram_enabled
            } = req.body;

            // Проверяем существование шаблона
            const existingTemplate = await query(`
                SELECT id FROM notification_templates WHERE id = $1
            `, [id]);

            if (existingTemplate.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Шаблон не найден'
                });
            }

            const result = await query(`
                UPDATE notification_templates SET
                    name = COALESCE($1, name),
                    description = COALESCE($2, description),
                    user_type = COALESCE($3, user_type),
                    action_type = COALESCE($4, action_type),
                    process_order = COALESCE($5, process_order),
                    email_template = COALESCE($6, email_template),
                    system_notification_template = COALESCE($7, system_notification_template),
                    telegram_template = COALESCE($8, telegram_template),
                    is_active = COALESCE($9, is_active),
                    email_enabled = COALESCE($10, email_enabled),
                    system_notification_enabled = COALESCE($11, system_notification_enabled),
                    telegram_enabled = COALESCE($12, telegram_enabled),
                    updated_at = NOW()
                WHERE id = $13
                RETURNING *
            `, [
                name, description, user_type, action_type, process_order,
                email_template, system_notification_template, telegram_template,
                is_active, email_enabled, system_notification_enabled, telegram_enabled, id
            ]);

            res.json({
                success: true,
                message: 'Шаблон успешно обновлен',
                data: result.rows[0]
            });
        } catch (error) {
            console.error('Ошибка обновления шаблона:', error);
            
            // Проверяем на дублирование
            if (error.code === '23505') {
                return res.status(400).json({
                    success: false,
                    message: 'Шаблон с таким типом пользователя и действием уже существует'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Ошибка обновления шаблона',
                error: error.message
            });
        }
    }

    // Удалить шаблон
    async deleteTemplate(req, res) {
        try {
            const { id } = req.params;

            const result = await query(`
                DELETE FROM notification_templates 
                WHERE id = $1
                RETURNING id
            `, [id]);

            if (result.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Шаблон не найден'
                });
            }

            res.json({
                success: true,
                message: 'Шаблон успешно удален'
            });
        } catch (error) {
            console.error('Ошибка удаления шаблона:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка удаления шаблона',
                error: error.message
            });
        }
    }

    // Переупорядочить шаблоны
    async reorderTemplates(req, res) {
        try {
            const { templates } = req.body; // Массив объектов с id и process_order

            if (!Array.isArray(templates) || templates.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Необходимо передать массив шаблонов для переупорядочивания'
                });
            }

            // Начинаем транзакцию
            await query('BEGIN');

            try {
                for (const template of templates) {
                    await query(`
                        UPDATE notification_templates 
                        SET process_order = $1, updated_at = NOW()
                        WHERE id = $2
                    `, [template.process_order, template.id]);
                }

                await query('COMMIT');

                res.json({
                    success: true,
                    message: 'Порядок шаблонов успешно обновлен'
                });
            } catch (error) {
                await query('ROLLBACK');
                throw error;
            }
        } catch (error) {
            console.error('Ошибка переупорядочивания шаблонов:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка переупорядочивания шаблонов',
                error: error.message
            });
        }
    }

    // Получить статистику использования шаблонов
    async getTemplateStats(req, res) {
        try {
            const result = await query(`
                SELECT 
                    nt.user_type,
                    nt.action_type,
                    nt.name,
                    nt.email_enabled,
                    nt.system_notification_enabled,
                    nt.telegram_enabled,
                    COUNT(n.id) as notification_count
                FROM notification_templates nt
                LEFT JOIN notifications n ON n.type = nt.action_type
                GROUP BY nt.id, nt.user_type, nt.action_type, nt.name, nt.email_enabled, nt.system_notification_enabled, nt.telegram_enabled
                ORDER BY nt.process_order ASC
            `);

            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            console.error('Ошибка получения статистики шаблонов:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка получения статистики шаблонов',
                error: error.message
            });
        }
    }

    // Тестирование шаблона
    async testTemplate(req, res) {
        try {
            const { id } = req.params;
            const { test_data } = req.body;

            // Получаем шаблон
            const templateResult = await query(`
                SELECT * FROM notification_templates WHERE id = $1
            `, [id]);

            if (templateResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Шаблон не найден'
                });
            }

            const template = templateResult.rows[0];

            // Функция для замены переменных в шаблоне
            const replaceVariables = (text, data) => {
                if (!text) return '';
                
                let result = text;
                for (const [key, value] of Object.entries(data)) {
                    const regex = new RegExp(`{${key}}`, 'g');
                    result = result.replace(regex, value);
                }
                
                // Заменяем #booking_id на случайный ID для тестирования
                result = result.replace(/#{booking_id}/g, 'TEST-' + Math.random().toString(36).substr(2, 9));
                
                return result;
            };

            // Генерируем тестовые данные
            const testData = test_data || {
                client_name: 'Тестовый Клиент',
                seller_name: 'Тестовый Продавец',
                booking_id: 'TEST-12345'
            };

            const testResults = {
                email: template.email_enabled ? replaceVariables(template.email_template, testData) : 'Отключен',
                system_notification: template.system_notification_enabled ? replaceVariables(template.system_notification_template, testData) : 'Отключен',
                telegram: template.telegram_enabled ? replaceVariables(template.telegram_template, testData) : 'Отключен'
            };

            res.json({
                success: true,
                data: {
                    template: template,
                    test_data: testData,
                    test_results: testResults
                }
            });
        } catch (error) {
            console.error('Ошибка тестирования шаблона:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка тестирования шаблона',
                error: error.message
            });
        }
    }
}

module.exports = new NotificationTemplateController();
