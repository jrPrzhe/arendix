const db = require('../config/database');
const TelegramService = require('../services/telegramService');
const telegramService = new TelegramService();

class TelegramController {
    /**
     * Генерирует код для привязки Telegram-аккаунта
     */
    async generateBindingCode(req, res) {
        try {
            const { userId } = req.user;
            
            // Проверяем, не привязан ли уже аккаунт
            const existingBinding = await db.query(
                'SELECT telegram_chat_id, telegram_username FROM users WHERE id = $1',
                [userId]
            );

            if (existingBinding.rows[0]?.telegram_chat_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Telegram-аккаунт уже привязан'
                });
            }

            // Генерируем код
            const code = telegramService.generateBindingCode();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 минут

            // Сохраняем код в БД
            await db.query(
                'INSERT INTO telegram_binding_codes (user_id, code, expires_at) VALUES ($1, $2, $3)',
                [userId, code, expiresAt]
            );

            res.json({
                success: true,
                code: code,
                expiresAt: expiresAt,
                message: 'Код для привязки Telegram-аккаунта сгенерирован'
            });

        } catch (error) {
            console.error('Ошибка генерации кода привязки:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка генерации кода привязки'
            });
        }
    }

    /**
     * Подтверждает привязку Telegram-аккаунта
     */
    async confirmBinding(req, res) {
        try {
            const { code, chatId, username } = req.body;

            if (!code || !chatId) {
                return res.status(400).json({
                    success: false,
                    message: 'Необходимы код и chat_id'
                });
            }

            // Проверяем код
            const codeCheck = await db.query(
                `SELECT tbc.user_id, tbc.expires_at, tbc.used, u.first_name, u.last_name 
                 FROM telegram_binding_codes tbc
                 JOIN users u ON tbc.user_id = u.id
                 WHERE tbc.code = $1`,
                [code]
            );

            if (codeCheck.rows.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Неверный код привязки'
                });
            }

            const codeData = codeCheck.rows[0];

            // Проверяем срок действия
            if (new Date() > new Date(codeData.expires_at)) {
                return res.status(400).json({
                    success: false,
                    message: 'Код привязки истек'
                });
            }

            // Проверяем, не использован ли код
            if (codeData.used) {
                return res.status(400).json({
                    success: false,
                    message: 'Код привязки уже использован'
                });
            }

            // Проверяем, не привязан ли уже этот chat_id к другому пользователю
            const existingChat = await db.query(
                'SELECT id FROM users WHERE telegram_chat_id = $1',
                [chatId]
            );

            if (existingChat.rows.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Этот Telegram-аккаунт уже привязан к другому пользователю'
                });
            }

            // Привязываем аккаунт
            await db.query(
                'UPDATE users SET telegram_chat_id = $1, telegram_username = $2 WHERE id = $3',
                [chatId, username || null, codeData.user_id]
            );

            // Помечаем код как использованный
            await db.query(
                'UPDATE telegram_binding_codes SET used = TRUE WHERE code = $1',
                [code]
            );

            // Отправляем приветственное сообщение в Telegram
            try {
                await telegramService.sendMessage(chatId, 
                    `🎉 Аккаунт успешно привязан к площадке аренды декораций!\n\n` +
                    `Привет, ${codeData.first_name} ${codeData.last_name}!\n` +
                    `Теперь вы будете получать здесь уведомления о новых заказах и сообщениях.\n\n` +
                    `Используйте команду /cabinet для быстрого доступа к личному кабинету.`
                );
            } catch (telegramError) {
                console.error('Ошибка отправки приветственного сообщения:', telegramError);
            }

            res.json({
                success: true,
                message: 'Telegram-аккаунт успешно привязан',
                user: {
                    firstName: codeData.first_name,
                    lastName: codeData.last_name,
                    telegramUsername: username
                }
            });

        } catch (error) {
            console.error('Ошибка подтверждения привязки:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка подтверждения привязки'
            });
        }
    }

    /**
     * Отключает привязку Telegram-аккаунта
     */
    async disconnectTelegram(req, res) {
        try {
            const { userId } = req.user;

            // Получаем текущие данные Telegram
            const currentData = await db.query(
                'SELECT telegram_chat_id, telegram_username FROM users WHERE id = $1',
                [userId]
            );

            if (!currentData.rows[0]?.telegram_chat_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Telegram-аккаунт не привязан'
                });
            }

            const chatId = currentData.rows[0].telegram_chat_id;

            // Отправляем сообщение об отключении
            try {
                await telegramService.sendMessage(chatId,
                    '🔌 Интеграция с площадкой аренды декораций отключена.\n' +
                    'Вы больше не будете получать уведомления о заказах и сообщениях.'
                );
            } catch (telegramError) {
                console.error('Ошибка отправки сообщения об отключении:', telegramError);
            }

            // Отключаем привязку
            await db.query(
                'UPDATE users SET telegram_chat_id = NULL, telegram_username = NULL WHERE id = $1',
                [userId]
            );

            res.json({
                success: true,
                message: 'Telegram-аккаунт отключен'
            });

        } catch (error) {
            console.error('Ошибка отключения Telegram:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка отключения Telegram'
            });
        }
    }

    /**
     * Получает статус Telegram-интеграции
     */
    async getTelegramStatus(req, res) {
        try {
            const { userId } = req.user;

            const result = await db.query(
                'SELECT telegram_chat_id, telegram_username, tg_notifications_enabled FROM users WHERE id = $1',
                [userId]
            );

            const userData = result.rows[0];
            const isConnected = !!userData.telegram_chat_id;

            res.json({
                success: true,
                data: {
                    isConnected,
                    username: userData.telegram_username,
                    notificationsEnabled: userData.tg_notifications_enabled
                }
            });

        } catch (error) {
            console.error('Ошибка получения статуса Telegram:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка получения статуса Telegram'
            });
        }
    }

    /**
     * Переключает статус Telegram-уведомлений
     */
    async toggleNotifications(req, res) {
        try {
            const { userId } = req.user;
            const { enabled } = req.body;

            if (typeof enabled !== 'boolean') {
                return res.status(400).json({
                    success: false,
                    message: 'Необходимо указать статус уведомлений'
                });
            }

            await db.query(
                'UPDATE users SET tg_notifications_enabled = $1 WHERE id = $1',
                [enabled, userId]
            );

            res.json({
                success: true,
                message: `Telegram-уведомления ${enabled ? 'включены' : 'отключены'}`,
                notificationsEnabled: enabled
            });

        } catch (error) {
            console.error('Ошибка переключения уведомлений:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка переключения уведомлений'
            });
        }
    }

    /**
     * Авторизация через Telegram Web App
     */
    async webAppAuth(req, res) {
        try {
            const { initData } = req.body;

            if (!initData) {
                return res.status(400).json({
                    success: false,
                    message: 'Отсутствуют данные инициализации Telegram'
                });
            }

            // Проверяем подпись данных
            if (!telegramService.verifyWebAppData(initData)) {
                return res.status(401).json({
                    success: false,
                    message: 'Неверная подпись данных Telegram'
                });
            }

            // Парсим данные
            const webAppData = telegramService.parseWebAppData(initData);
            
            if (!webAppData || !webAppData.userId) {
                return res.status(400).json({
                    success: false,
                    message: 'Неверные данные пользователя Telegram'
                });
            }

            // Ищем пользователя по telegram_chat_id
            const userResult = await db.query(
                `SELECT u.id, u.first_name, u.last_name, u.email, u.role, u.status,
                        u.telegram_username, u.avatar_url, u.store_name
                 FROM users u 
                 WHERE u.telegram_chat_id = $1 AND u.role = 'seller'`,
                [webAppData.userId]
            );

            if (userResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Аккаунт не найден. Необходимо привязать Telegram-аккаунт в личном кабинете.',
                    requiresBinding: true
                });
            }

            const user = userResult.rows[0];

            // Проверяем статус пользователя
            if (user.status !== 'active') {
                return res.status(403).json({
                    success: false,
                    message: 'Аккаунт не активен'
                });
            }

            // Создаем JWT токен для Web App
            const jwt = require('jsonwebtoken');
            const token = jwt.sign(
                { 
                    userId: user.id, 
                    role: user.role,
                    telegramAuth: true,
                    chatId: webAppData.userId
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({
                success: true,
                message: 'Авторизация через Telegram успешна',
                token: token,
                user: {
                    id: user.id,
                    firstName: user.first_name,
                    lastName: user.last_name,
                    email: user.email,
                    role: user.role,
                    telegramUsername: user.telegram_username,
                    avatarUrl: user.avatar_url,
                    storeName: user.store_name
                }
            });

        } catch (error) {
            console.error('Ошибка авторизации через Telegram:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка авторизации через Telegram'
            });
        }
    }

    /**
     * Отправляет тестовое уведомление в Telegram
     */
    async sendTestNotification(req, res) {
        try {
            const { userId } = req.user;

            const userResult = await db.query(
                'SELECT telegram_chat_id, telegram_username FROM users WHERE id = $1',
                [userId]
            );

            if (!userResult.rows[0]?.telegram_chat_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Telegram-аккаунт не привязан'
                });
            }

            const chatId = userResult.rows[0].telegram_chat_id;

            await telegramService.sendMessage(chatId,
                '🧪 <b>Тестовое уведомление</b>\n\n' +
                'Это тестовое сообщение для проверки работы интеграции с Telegram.\n' +
                'Если вы его получили, значит настройка прошла успешно! 🎉'
            );

            res.json({
                success: true,
                message: 'Тестовое уведомление отправлено'
            });

        } catch (error) {
            console.error('Ошибка отправки тестового уведомления:', error);
            res.status(500).json({
                success: false,
                message: 'Ошибка отправки тестового уведомления'
            });
        }
    }
}

module.exports = new TelegramController();
