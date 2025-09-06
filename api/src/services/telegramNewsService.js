const TelegramBot = require('node-telegram-bot-api');
const db = require('../config/database');

class TelegramNewsService {
    constructor() {
        // Инициализация бота для новостей (отдельный от основного)
        this.bot = new TelegramBot(process.env.TELEGRAM_NEWS_BOT_TOKEN, { polling: false });
        this.chatId = process.env.TELEGRAM_NEWS_CHAT_ID || '@arendix_decor';
    }

    // Отправить новость в Telegram
    async sendNewsToTelegram(newsId, isUpdate = false) {
        try {
            console.log(`🚀 Начинаем отправку новости в Telegram. ID новости: ${newsId}${isUpdate ? ' (обновление)' : ''}`);
            
            // Получить данные новости
            const news = await this.getNewsData(newsId);
            if (!news) {
                console.error(`❌ Новость с ID ${newsId} не найдена в базе данных`);
                throw new Error('Новость не найдена');
            }

            console.log(`📰 Найдена новость: "${news.title}" (статус: ${news.status})`);
            
            // Проверить статус новости
            if (news.status !== 'published') {
                console.log(`⚠️ Новость "${news.title}" не опубликована (статус: ${news.status}). Пропускаем отправку в Telegram.`);
                return null;
            }

            // Проверить, была ли уже отправлена в Telegram (только если это не обновление)
            if (!isUpdate && news.telegram_message_id) {
                console.log(`⚠️ Новость "${news.title}" уже была отправлена в Telegram (ID: ${news.telegram_message_id}). Обновляем существующее сообщение.`);
                return await this.updateNewsInTelegram(newsId);
            }

            // Создать красивое сообщение
            const message = this.createNewsMessage(news);
            console.log(`📝 Создано сообщение для Telegram (длина: ${message.length} символов)`);
            
            // Отправить сообщение
            console.log(`📤 Отправляем сообщение в канал: ${this.chatId}`);
            const sentMessage = await this.bot.sendMessage(this.chatId, message, {
                parse_mode: 'HTML',
                disable_web_page_preview: false
            });

            console.log(`✅ Основное сообщение отправлено. ID сообщения: ${sentMessage.message_id}`);

            // Если есть изображение, отправить его отдельно
            if (news.featured_image) {
                try {
                    console.log(`🖼️ Отправляем изображение: ${news.featured_image}`);
                    
                    // Преобразуем локальный путь в полный URL
                    let imageUrl = news.featured_image;
                    if (imageUrl.startsWith('/uploads/')) {
                        const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
                        imageUrl = `${siteUrl}${imageUrl}`;
                        console.log(`🔗 Преобразован URL изображения: ${imageUrl}`);
                    }
                    
                    await this.bot.sendPhoto(this.chatId, imageUrl, {
                        caption: this.createImageCaption(news),
                        parse_mode: 'HTML'
                    });
                    console.log(`✅ Изображение успешно отправлено`);
                } catch (imageError) {
                    console.error('❌ Ошибка отправки изображения:', imageError.message);
                    console.log(`ℹ️ Продолжаем без изображения...`);
                    // Не прерываем выполнение из-за ошибки с изображением
                }
            } else {
                console.log(`ℹ️ У новости нет изображения для отправки`);
            }

            // Сохранить ID сообщения в базе
            await this.saveTelegramMessageId(newsId, sentMessage.message_id);
            console.log(`💾 ID сообщения сохранен в базе данных`);

            console.log(`🎉 Новость "${news.title}" успешно отправлена в Telegram`);
            return sentMessage;

        } catch (error) {
            console.error('💥 Ошибка отправки новости в Telegram:', error.message);
            console.error('📋 Детали ошибки:', error);
            throw error;
        }
    }

    // Получить данные новости
    async getNewsData(newsId) {
        try {
            const query = `
                SELECT 
                    n.*,
                    CONCAT(u.first_name, ' ', u.last_name) as author_name
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                WHERE n.id = $1
            `;

            const result = await db.query(query, [newsId]);
            const news = result.rows[0];
            return news;

        } catch (error) {
            console.error('Ошибка получения данных новости:', error);
            return null;
        }
    }

    // Создать HTML сообщение для Telegram
    createNewsMessage(news) {
        // Форматирование даты
        const publishDate = new Date(news.published_at).toLocaleDateString('ru-RU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Создаем сообщение в нужном формате
        let message = '';
        
        // Название новости с гиперссылкой
        const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
        message += `<b><a href="${siteUrl}/news/${news.slug}">${news.title}</a></b>\n\n`;
        
        // Краткое описание
        if (news.excerpt) {
            message += `${news.excerpt}\n\n`;
        }
        
        // Дата публикации
        message += `📅 ${publishDate}`;
        
        // Категория (если есть)
        if (news.category) {
            message += ` | 📂 ${news.category}`;
        }
        
        // Автор (если есть)
        if (news.author_name) {
            message += ` | 👤 ${news.author_name}`;
        }

        return message;
    }

    // Создать подпись для изображения
    createImageCaption(news) {
        const siteUrl = process.env.SITE_URL || 'http://localhost:3000';
        return `<b><a href="${siteUrl}/news/${news.slug}">${news.title}</a></b>`;
    }

    // Сохранить ID сообщения Telegram в базе
    async saveTelegramMessageId(newsId, messageId) {
        try {
            await db.query(
                'UPDATE news SET telegram_message_id = $1, telegram_chat_id = $2 WHERE id = $3',
                [messageId.toString(), this.chatId, newsId]
            );
        } catch (error) {
            console.error('Ошибка сохранения ID сообщения Telegram:', error);
        }
    }

    // Обновить новость в Telegram (если уже была отправлена)
    async updateNewsInTelegram(newsId) {
        try {
            const news = await this.getNewsData(newsId);
            if (!news || !news.telegram_message_id) {
                // Если новость еще не была отправлена, отправить новую
                console.log(`ℹ️ Новость "${news?.title || 'Unknown'}" еще не была отправлена в Telegram. Отправляем новую.`);
                return await this.sendNewsToTelegram(newsId);
            }

            console.log(`🔄 Обновляем существующее сообщение в Telegram для новости "${news.title}" (ID сообщения: ${news.telegram_message_id})`);

            // Обновить существующее сообщение
            const message = this.createNewsMessage(news);
            await this.bot.editMessageText(message, {
                chat_id: this.chatId,
                message_id: parseInt(news.telegram_message_id),
                parse_mode: 'HTML',
                disable_web_page_preview: false
            });

            console.log(`✅ Новость "${news.title}" успешно обновлена в Telegram`);
            return true;

        } catch (error) {
            console.error(`❌ Ошибка обновления новости "${newsId}" в Telegram:`, error.message);
            
            // Проверяем, является ли ошибка "message is not modified"
            if (error.message.includes('message is not modified')) {
                console.log(`ℹ️ Сообщение не изменилось, обновление не требуется`);
                return true;
            }
            
            // Если не удалось обновить, попробуем удалить старое сообщение и отправить новое
            try {
                const newsForDelete = await this.getNewsData(newsId);
                if (newsForDelete && newsForDelete.telegram_message_id) {
                    console.log(`🗑️ Удаляем старое сообщение Telegram (ID: ${newsForDelete.telegram_message_id})`);
                    await this.bot.deleteMessage(this.chatId, parseInt(newsForDelete.telegram_message_id));
                    
                    // Очищаем ID сообщения в базе
                    await db.query(
                        'UPDATE news SET telegram_message_id = NULL, telegram_chat_id = NULL WHERE id = $1',
                        [newsId]
                    );
                    console.log(`💾 ID сообщения Telegram очищен в базе данных`);
                }
                
                // Отправляем новое сообщение
                console.log(`📤 Отправляем новое сообщение в Telegram`);
                return await this.sendNewsToTelegram(newsId, true);
                
            } catch (deleteError) {
                console.error(`❌ Ошибка удаления старого сообщения:`, deleteError.message);
                console.log(`📤 Отправляем новое сообщение в Telegram`);
                return await this.sendNewsToTelegram(newsId, true);
            }
        }
    }

    // Удалить новость из Telegram
    async deleteNewsFromTelegram(newsId) {
        try {
            const result = await db.query(
                'SELECT telegram_message_id FROM news WHERE id = $1',
                [newsId]
            );
            const news = result.rows[0];

            if (news && news.telegram_message_id) {
                await this.bot.deleteMessage(this.chatId, parseInt(news.telegram_message_id));
                
                // Очистить ID сообщения в базе
                await db.query(
                    'UPDATE news SET telegram_message_id = NULL, telegram_chat_id = NULL WHERE id = $1',
                    [newsId]
                );

                console.log(`✅ Новость удалена из Telegram`);
                return true;
            }

            return false;

        } catch (error) {
            console.error('Ошибка удаления новости из Telegram:', error);
            return false;
        }
    }

    // Отправить тестовое сообщение
    async sendTestMessage() {
        try {
            const testMessage = `🧪 <b>Тестовое сообщение</b>\n\nЭто тестовое сообщение от бота новостей.\n\n⏰ ${new Date().toLocaleString('ru-RU')}`;
            
            const sentMessage = await this.bot.sendMessage(this.chatId, testMessage, {
                parse_mode: 'HTML'
            });

            console.log('✅ Тестовое сообщение отправлено в Telegram');
            return sentMessage;

        } catch (error) {
            console.error('Ошибка отправки тестового сообщения:', error);
            throw error;
        }
    }

    // Получить статистику отправки в Telegram
    async getTelegramStats() {
        try {
            const result = await db.query(`
                SELECT 
                    COUNT(*) as total_news,
                    COUNT(telegram_message_id) as sent_to_telegram,
                    COUNT(CASE WHEN telegram_message_id IS NOT NULL AND status = 'published' THEN 1 END) as published_in_telegram
                FROM news
            `);

            return result.rows[0];

        } catch (error) {
            console.error('Ошибка получения статистики Telegram:', error);
            return null;
        }
    }
}

module.exports = new TelegramNewsService();
