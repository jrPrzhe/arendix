const db = require('../config/database');
const { generateSlug } = require('../utils/slugGenerator');
const telegramService = require('../services/telegramNewsService');

class NewsController {
    // Получить все опубликованные новости с пагинацией и фильтрами
    async getAllNews(req, res) {
        try {
            console.log('🔍 getAllNews вызван с параметрами:', req.query);
            
            const {
                page = 1,
                limit = 12,
                category,
                tag,
                search,
                sort = 'published_at',
                order = 'desc',
                featured
            } = req.query;

            const offset = (page - 1) * limit;
            let whereClause = 'WHERE n.status = $1';
            let params = ['published'];
            let paramIndex = 2;

            // Фильтр по категории
            if (category) {
                whereClause += ` AND n.category = $${paramIndex}`;
                params.push(category);
                paramIndex++;
            }

            // Фильтр по тегу
            if (tag) {
                whereClause += ` AND $${paramIndex} = ANY(n.tags)`;
                params.push(tag);
                paramIndex++;
            }

            // Поиск по тексту
            if (search) {
                whereClause += ` AND (n.title ILIKE $${paramIndex} OR n.content ILIKE $${paramIndex + 1} OR n.excerpt ILIKE $${paramIndex + 2})`;
                const searchTerm = `%${search}%`;
                params.push(searchTerm, searchTerm, searchTerm);
                paramIndex += 3;
            }

            // Фильтр по избранным
            if (featured === 'true') {
                whereClause += ` AND n.is_featured = true`;
            }

            // Валидация сортировки
            const allowedSortFields = ['published_at', 'created_at', 'views_count', 'likes_count', 'title'];
            const allowedOrders = ['asc', 'desc'];
            
            const sortField = allowedSortFields.includes(sort) ? sort : 'published_at';
            const sortOrder = allowedOrders.includes(order) ? order : 'desc';

            // Основной запрос
            const query = `
                SELECT 
                    n.*,
                    CONCAT(u.first_name, ' ', u.last_name) as author_name,
                    u.avatar_url as author_avatar,
                    (SELECT COUNT(*) FROM news_likes WHERE news_id = n.id) as likes_count,
                    (SELECT COUNT(*) FROM news_views WHERE news_id = n.id) as views_count
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                ${whereClause}
                ORDER BY n.${sortField} ${sortOrder.toUpperCase()}
                LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
            `;

            params.push(parseInt(limit), offset);

            console.log('📝 SQL запрос:', query);
            console.log('🔢 Параметры:', params);
            
            const newsResult = await db.query(query, params);
            const news = newsResult.rows;
            
            console.log('📊 Результат запроса:', {
                count: news.length,
                firstNews: news[0] ? { id: news[0].id, title: news[0].title } : null
            });

            // Получить общее количество новостей для пагинации
            const countQuery = `
                SELECT COUNT(*) as total
                FROM news n
                ${whereClause}
            `;

            const countResult = await db.query(countQuery, params.slice(0, -2));
            const total = countResult.rows[0].total;

            // Получить категории для фильтров
            const categoriesQuery = `
                SELECT DISTINCT category, COUNT(*) as count
                FROM news 
                WHERE status = 'published'
                GROUP BY category
                ORDER BY count DESC
            `;
            const categoriesResult = await db.query(categoriesQuery);
            const categories = categoriesResult.rows;

            // Получить популярные теги
            const tagsQuery = `
                SELECT tag as name, tag as slug, COUNT(*) as count
                FROM (
                    SELECT unnest(tags) as tag
                    FROM news 
                    WHERE status = 'published' AND tags IS NOT NULL AND array_length(tags, 1) > 0
                ) t
                GROUP BY tag
                ORDER BY count DESC
                LIMIT 20
            `;
            const tagsResult = await db.query(tagsQuery);
            const tags = tagsResult.rows;

            res.json({
                success: true,
                data: {
                    news,
                    pagination: {
                        page: parseInt(page),
                        limit: parseInt(limit),
                        total,
                        pages: Math.ceil(total / limit)
                    },
                    filters: {
                        categories,
                        tags
                    }
                }
            });

        } catch (error) {
            console.error('Ошибка при получении новостей:', error);
            console.error('Детали ошибки:', {
                message: error.message,
                code: error.code,
                detail: error.detail,
                hint: error.hint,
                stack: error.stack
            });
            res.status(500).json({
                success: false,
                error: 'Ошибка при получении новостей',
                details: error.message
            });
        }
    }

    // Получить новость по ID (для админа)
    async getNewsById(req, res) {
        try {
            const { id } = req.params;

            const query = `
                SELECT 
                    n.*,
                    CONCAT(u.first_name, ' ', u.last_name) as author_name,
                    u.avatar_url as author_avatar,
                    (SELECT COUNT(*) FROM news_likes WHERE news_id = n.id) as likes_count,
                    (SELECT COUNT(*) FROM news_views WHERE news_id = n.id) as views_count
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                WHERE n.id = $1
            `;

            const newsResult = await db.query(query, [id]);
            const news = newsResult.rows[0];

            if (!news) {
                return res.status(404).json({
                    success: false,
                    error: 'Новость не найдена'
                });
            }

            res.json({
                success: true,
                data: news
            });

        } catch (error) {
            console.error('Ошибка при получении новости:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при получении новости'
            });
        }
    }

    // Получить новость по slug
    async getNewsBySlug(req, res) {
        try {
            const { slug } = req.params;
            const { userId } = req;

            // Получить новость
            const query = `
                SELECT 
                    n.*,
                    CONCAT(u.first_name, ' ', u.last_name) as author_name,
                    u.avatar_url as author_avatar,
                    (SELECT COUNT(*) FROM news_likes WHERE news_id = n.id) as likes_count,
                    (SELECT COUNT(*) FROM news_views WHERE news_id = n.id) as views_count
                FROM news n
                LEFT JOIN users u ON n.author_id = u.id
                WHERE n.slug = $1 AND n.status = 'published'
            `;

            const newsResult = await db.query(query, [slug]);
            const news = newsResult.rows[0];

            if (!news) {
                return res.status(404).json({
                    success: false,
                    error: 'Новость не найдена'
                });
            }

            // Увеличить счетчик просмотров
            try {
                // Проверить, не просматривал ли пользователь эту новость недавно
                const recentViewResult = await db.query(
                    'SELECT id FROM news_views WHERE news_id = $1 AND (user_id = $2 OR ip_address = $3) AND viewed_at > NOW() - INTERVAL \'1 hour\'',
                    [news.id, userId, req.ip, req.get('User-Agent')]
                );

                if (recentViewResult.rows.length === 0) {
                    await db.query(
                        'INSERT INTO news_views (news_id, user_id, ip_address, user_agent) VALUES ($1, $2, $3, $4)',
                        [news.id, userId, req.ip, req.get('User-Agent')]
                    );
                }
            } catch (error) {
                console.error('Ошибка при увеличении просмотров:', error);
            }

            // Проверить, лайкнул ли пользователь
            let isLiked = false;
            if (userId) {
                const likeQuery = 'SELECT id FROM news_likes WHERE news_id = $1 AND user_id = $2';
                const likeResult = await db.query(likeQuery, [news.id, userId]);
                isLiked = likeResult.rows.length > 0;
            }

            // Получить похожие новости
            const similarQuery = `
                SELECT 
                    n.id, n.title, n.slug, n.excerpt, n.featured_image, n.published_at,
                    n.category, n.reading_time
                FROM news n
                WHERE n.status = 'published' 
                AND n.id != $1 
                AND (n.category = $2 OR (n.tags IS NOT NULL AND n.tags && $3))
                ORDER BY n.published_at DESC
                LIMIT 6
            `;
            const similarNewsResult = await db.query(similarQuery, [news.id, news.category, news.tags]);
            const similarNews = similarNewsResult.rows;

            res.json({
                success: true,
                data: {
                    ...news,
                    isLiked,
                    similarNews
                }
            });

        } catch (error) {
            console.error('Ошибка при получении новости:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при получении новости'
            });
        }
    }

    // Создать новую новость (только админ)
    async createNews(req, res) {
        try {
            const {
                title,
                content,
                excerpt,
                category,
                tags,
                metaTitle,
                metaDescription,
                metaKeywords,
                isFeatured,
                status,
                featuredImage
            } = req.body;

            const authorId = req.user.id; // UUID из существующей системы

            // Валидация
            if (!title || !content) {
                return res.status(400).json({
                    success: false,
                    error: 'Заголовок и содержание обязательны'
                });
            }

            // Генерация slug
            const slug = await generateSlug(title, 'news');

            // Создание новости
            const insertQuery = `
                INSERT INTO news (
                    title, slug, content, excerpt, category, meta_title, 
                    meta_description, meta_keywords, author_id, is_featured, 
                    status, published_at, reading_time, tags, featured_image
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
                RETURNING id
            `;

            const readingTime = Math.ceil(content.split(' ').length / 200); // Примерный расчет времени чтения
            const publishedAt = status === 'published' ? new Date().toISOString() : null;

            const result = await db.query(insertQuery, [
                title, slug, content, excerpt, category, metaTitle,
                metaDescription, metaKeywords, authorId, isFeatured ? true : false,
                status, publishedAt, readingTime, tags || [], featuredImage || null
            ]);

            const newsId = result.rows[0].id;

            // Если новость опубликована, отправить в Telegram
            if (status === 'published') {
                console.log(`📢 Новость "${title}" опубликована. Отправляем в Telegram...`);
                try {
                    // Добавляем небольшую задержку для предотвращения race conditions
                    await new Promise(resolve => setTimeout(resolve, 100));
                    
                    await telegramService.sendNewsToTelegram(newsId);
                    console.log(`✅ Новость "${title}" успешно отправлена в Telegram`);
                } catch (telegramError) {
                    console.error(`❌ Ошибка отправки новости "${title}" в Telegram:`, telegramError.message);
                    // Не прерываем создание новости из-за ошибки Telegram
                }
            } else {
                console.log(`ℹ️ Новость "${title}" создана со статусом "${status}". В Telegram не отправляется.`);
            }

            // Получить созданную новость
            const createdNewsResult = await db.query(
                'SELECT * FROM news WHERE id = $1',
                [newsId]
            );
            const createdNews = createdNewsResult.rows[0];

            res.status(201).json({
                success: true,
                data: createdNews,
                message: 'Новость успешно создана'
            });

        } catch (error) {
            console.error('Ошибка при создании новости:', error);
            console.error('Детали ошибки:', {
                message: error.message,
                code: error.code,
                detail: error.detail,
                hint: error.hint
            });
            res.status(500).json({
                success: false,
                error: 'Ошибка при создании новости',
                details: error.message
            });
        }
    }

    // Обновить новость (только админ)
    async updateNews(req, res) {
        try {
            const { id } = req.params;
            const {
                title,
                content,
                excerpt,
                category,
                tags,
                metaTitle,
                metaDescription,
                metaKeywords,
                isFeatured,
                status,
                featuredImage
            } = req.body;

            // Проверить существование новости
            const existingNewsResult = await db.query('SELECT * FROM news WHERE id = $1', [id]);
            if (existingNewsResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Новость не найдена'
                });
            }
            const existingNews = existingNewsResult.rows[0];

            // Генерация нового slug если изменился заголовок
            let slug = existingNews.slug;
            if (title && title !== existingNews.title) {
                slug = await generateSlug(title, 'news', id);
            }

            // Обновление новости
            const updateQuery = `
                UPDATE news SET
                    title = $1, slug = $2, content = $3, excerpt = $4, category = $5,
                    meta_title = $6, meta_description = $7, meta_keywords = $8,
                    is_featured = $9, status = $10, updated_at = CURRENT_TIMESTAMP,
                    published_at = $11, reading_time = $12, tags = $13, featured_image = $14
                WHERE id = $15
            `;

            const readingTime = Math.ceil(content.split(' ').length / 200);
            let publishedAt = existingNews.published_at;
            
            if (status === 'published' && existingNews.status !== 'published') {
                publishedAt = new Date().toISOString();
            } else if (status !== 'published') {
                publishedAt = null;
            }

            await db.query(updateQuery, [
                title, slug, content, excerpt, category, metaTitle,
                metaDescription, metaKeywords, isFeatured ? true : false, status,
                publishedAt, readingTime, tags || [], featuredImage || existingNews.featured_image, id
            ]);

            // Если новость стала опубликованной, отправить в Telegram
            if (status === 'published' && existingNews.status !== 'published') {
                console.log(`📢 Новость "${title}" переведена в статус "published". Отправляем в Telegram...`);
                try {
                    // Добавляем небольшую задержку для предотвращения race conditions
                    await new Promise(resolve => setTimeout(resolve, 100));
                    
                    await telegramService.sendNewsToTelegram(id);
                    console.log(`✅ Новость "${title}" успешно отправлена в Telegram`);
                } catch (telegramError) {
                    console.error(`❌ Ошибка отправки новости "${title}" в Telegram:`, telegramError.message);
                    // Не прерываем обновление новости из-за ошибки Telegram
                }
            } else if (status === 'published' && existingNews.status === 'published') {
                console.log(`ℹ️ Новость "${title}" уже была опубликована. Обновляем в Telegram...`);
                try {
                    // Добавляем небольшую задержку для предотвращения race conditions
                    await new Promise(resolve => setTimeout(resolve, 100));
                    
                    await telegramService.updateNewsInTelegram(id);
                    console.log(`✅ Новость "${title}" обновлена в Telegram`);
                } catch (telegramError) {
                    console.error(`❌ Ошибка обновления новости "${title}" в Telegram:`, telegramError.message);
                }
            }

            // Получить обновленную новость
            const updatedNewsResult = await db.query('SELECT * FROM news WHERE id = $1', [id]);
            const updatedNews = updatedNewsResult.rows[0];

            res.json({
                success: true,
                data: updatedNews,
                message: 'Новость успешно обновлена'
            });

        } catch (error) {
            console.error('Ошибка при обновлении новости:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при обновлении новости'
            });
        }
    }

    // Удалить новость (только админ)
    async deleteNews(req, res) {
        try {
            const { id } = req.params;

            // Проверить существование новости
            const existingNewsResult = await db.query('SELECT * FROM news WHERE id = $1', [id]);
            if (existingNewsResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Новость не найдена'
                });
            }

            // Удаление новости (каскадное удаление через FOREIGN KEY)
            await db.query('DELETE FROM news WHERE id = $1', [id]);

            res.json({
                success: true,
                message: 'Новость успешно удалена'
            });

        } catch (error) {
            console.error('Ошибка при удалении новости:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при удалении новости'
            });
        }
    }

    // Лайк/анлайк новости
    async toggleLike(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;

            // Проверить существование новости
            const newsResult = await db.query('SELECT id FROM news WHERE id = $1 AND status = $2', [id, 'published']);
            if (newsResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Новость не найдена'
                });
            }

            // Проверить существующий лайк
            const existingLikeResult = await db.query(
                'SELECT id FROM news_likes WHERE news_id = $1 AND user_id = $2',
                [id, userId]
            );

            if (existingLikeResult.rows.length > 0) {
                // Убрать лайк
                await db.query(
                    'DELETE FROM news_likes WHERE news_id = $1 AND user_id = $2',
                    [id, userId]
                );
                
                res.json({
                    success: true,
                    liked: false,
                    message: 'Лайк убран'
                });
            } else {
                // Добавить лайк
                await db.query(
                    'INSERT INTO news_likes (news_id, user_id) VALUES ($1, $2)',
                    [id, userId]
                );
                
                res.json({
                    success: true,
                    liked: true,
                    message: 'Лайк добавлен'
                });
            }

        } catch (error) {
            console.error('Ошибка при переключении лайка:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при переключении лайка'
            });
        }
    }

    // Увеличить счетчик просмотров
    async incrementViews(newsId, userId, ipAddress, userAgent) {
        try {
            // Проверить, не просматривал ли пользователь эту новость недавно
            const recentViewResult = await db.query(
                'SELECT id FROM news_views WHERE news_id = $1 AND (user_id = $2 OR ip_address = $3) AND viewed_at > NOW() - INTERVAL \'1 hour\'',
                [newsId, userId, ipAddress]
            );

            if (recentViewResult.rows.length === 0) {
                await db.query(
                    'INSERT INTO news_views (news_id, user_id, ip_address, user_agent) VALUES ($1, $2, $3, $4)',
                    [newsId, userId, ipAddress, userAgent]
                );
            }
        } catch (error) {
            console.error('Ошибка при увеличении просмотров:', error);
        }
    }

    // Обработка тегов (больше не используется, теги сохраняются в поле tags как массив)
    async processTags(newsId, tags) {
        // Этот метод больше не используется, так как теги сохраняются в поле tags как массив
        console.log('processTags больше не используется, теги сохраняются в поле tags');
    }

    // Обновление тегов (больше не используется, теги сохраняются в поле tags как массив)
    async updateTags(newsId, tags) {
        // Этот метод больше не используется, так как теги сохраняются в поле tags как массив
        console.log('updateTags больше не используется, теги сохраняются в поле tags');
    }

    // Получить статистику новостей (для админа)
    async getNewsStats(req, res) {
        try {
            const statsResult = await db.query(`
                SELECT 
                    COUNT(*) as total,
                    COUNT(CASE WHEN status = 'published' THEN 1 END) as published,
                    COUNT(CASE WHEN status = 'draft' THEN 1 END) as draft,
                    COUNT(CASE WHEN status = 'archived' THEN 1 END) as archived,
                    SUM(views_count) as total_views,
                    SUM(likes_count) as total_likes
                FROM news
            `);
            const stats = statsResult.rows[0];

            const recentNewsResult = await db.query(`
                SELECT id, title, status, created_at, views_count, likes_count
                FROM news
                ORDER BY created_at DESC
                LIMIT 10
            `);
            const recentNews = recentNewsResult.rows;

            const categoryStatsResult = await db.query(`
                SELECT category, COUNT(*) as count
                FROM news
                WHERE status = 'published'
                GROUP BY category
                ORDER BY count DESC
            `);
            const categoryStats = categoryStatsResult.rows;

            res.json({
                success: true,
                data: {
                    stats,
                    recentNews,
                    categoryStats
                }
            });

        } catch (error) {
            console.error('Ошибка при получении статистики:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при получении статистики'
            });
        }
    }

    // Загрузить изображение для новости
    async uploadImage(req, res) {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: 'Файл не загружен'
                });
            }

            // Получить URL изображения
            let imageUrl;
            if (req.file.path) {
                // Локальное хранение
                imageUrl = `/uploads/news/${req.file.filename}`;
            } else if (req.file.url) {
                // Cloudinary
                imageUrl = req.file.url;
            } else {
                return res.status(500).json({
                    success: false,
                    error: 'Ошибка при загрузке изображения'
                });
            }

            res.json({
                success: true,
                data: {
                    imageUrl,
                    filename: req.file.filename,
                    originalName: req.file.originalname,
                    size: req.file.size,
                    mimetype: req.file.mimetype
                },
                message: 'Изображение успешно загружено'
            });

        } catch (error) {
            console.error('Ошибка при загрузке изображения:', error);
            res.status(500).json({
                success: false,
                error: 'Ошибка при загрузке изображения'
            });
        }
    }
}

module.exports = new NewsController();
