const rateLimit = require('express-rate-limit');
const Redis = require('ioredis');

// Конфигурация Redis для кэширования
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

// Middleware для защиты от накрутки просмотров товаров
const productViewProtection = async (req, res, next) => {
    try {
        const productId = req.params.id || req.body.productId;
        const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
        const userAgent = req.headers['user-agent'];
        const sessionId = req.session?.id || req.headers['x-session-id'];

        if (!productId) {
            return res.status(400).json({ error: 'Product ID is required' });
        }

        // Проверяем кэш Redis для быстрой блокировки
        const cacheKey = `product_view:${clientIP}:${productId}`;
        const cached = await redis.get(cacheKey);
        
        if (cached) {
            return res.status(429).json({ 
                error: 'View limit exceeded for this product',
                retryAfter: 3600 // 1 час
            });
        }

        // Проверяем количество просмотров с этого IP за последний час
        const hourlyKey = `product_hourly:${clientIP}:${new Date().getHours()}`;
        const hourlyViews = await redis.get(hourlyKey) || 0;
        
        if (parseInt(hourlyViews) >= 20) {
            // Блокируем IP на час
            await redis.setex(cacheKey, 3600, 'blocked');
            return res.status(429).json({ 
                error: 'Hourly view limit exceeded',
                retryAfter: 3600
            });
        }

        // Увеличиваем счетчик часовых просмотров
        await redis.incr(hourlyKey);
        await redis.expire(hourlyKey, 3600); // Истекает через час

        // Добавляем информацию о просмотре в request для дальнейшего использования
        req.viewData = {
            productId,
            clientIP,
            userAgent,
            sessionId,
            timestamp: new Date()
        };

        next();
    } catch (error) {
        console.error('Product view protection error:', error);
        // В случае ошибки Redis, пропускаем защиту
        next();
    }
};

// Middleware для защиты от накрутки просмотров магазинов
const sellerViewProtection = async (req, res, next) => {
    try {
        const sellerId = req.params.id || req.body.sellerId;
        const clientIP = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
        const userAgent = req.headers['user-agent'];
        const sessionId = req.session?.id || req.headers['x-session-id'];

        if (!sellerId) {
            return res.status(400).json({ error: 'Seller ID is required' });
        }

        // Проверяем кэш Redis для быстрой блокировки
        const cacheKey = `seller_view:${clientIP}:${sellerId}`;
        const cached = await redis.get(cacheKey);
        
        if (cached) {
            return res.status(429).json({ 
                error: 'View limit exceeded for this seller',
                retryAfter: 3600 // 1 час
            });
        }

        // Проверяем количество просмотров магазинов с этого IP за последний час
        const hourlyKey = `seller_hourly:${clientIP}:${new Date().getHours()}`;
        const hourlyViews = await redis.get(hourlyKey) || 0;
        
        if (parseInt(hourlyViews) >= 10) {
            // Блокируем IP на час
            await redis.setex(cacheKey, 3600, 'blocked');
            return res.status(429).json({ 
                error: 'Hourly seller view limit exceeded',
                retryAfter: 3600
            });
        }

        // Увеличиваем счетчик часовых просмотров
        await redis.incr(hourlyKey);
        await redis.expire(hourlyKey, 3600); // Истекает через час

        // Добавляем информацию о просмотре в request для дальнейшего использования
        req.viewData = {
            sellerId,
            clientIP,
            userAgent,
            sessionId,
            timestamp: new Date()
        };

        next();
    } catch (error) {
        console.error('Seller view protection error:', error);
        // В случае ошибки Redis, пропускаем защиту
        next();
    }
};

// Rate limiter для API endpoints просмотров
const viewRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 час
    max: 100, // максимум 100 запросов в час
    message: {
        error: 'Too many view requests from this IP',
        retryAfter: 3600
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        return req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];
    }
});

// Функция для получения реального IP адреса
const getClientIP = (req) => {
    return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
           req.headers['x-real-ip'] ||
           req.connection.remoteAddress ||
           req.socket.remoteAddress ||
           req.ip;
};

// Middleware для логирования подозрительной активности
const logSuspiciousActivity = async (req, res, next) => {
    try {
        const clientIP = getClientIP(req);
        const userAgent = req.headers['user-agent'];
        const path = req.path;
        const method = req.method;

        // Проверяем подозрительные паттерны
        const suspiciousPatterns = [
            /bot/i,
            /crawler/i,
            /spider/i,
            /scraper/i,
            /curl/i,
            /wget/i,
            /python/i,
            /java/i,
            /node/i
        ];

        const isSuspicious = suspiciousPatterns.some(pattern => 
            pattern.test(userAgent) || pattern.test(path)
        );

        if (isSuspicious) {
            // Логируем подозрительную активность
            const logData = {
                ip: clientIP,
                userAgent,
                path,
                method,
                timestamp: new Date(),
                suspicious: true
            };

            await redis.lpush('suspicious_activity', JSON.stringify(logData));
            await redis.ltrim('suspicious_activity', 0, 999); // Храним только последние 1000 записей

            console.warn('Suspicious activity detected:', logData);
        }

        next();
    } catch (error) {
        console.error('Error logging suspicious activity:', error);
        next();
    }
};

// Функция для очистки старых записей
const cleanupOldRecords = async () => {
    try {
        // Очищаем записи старше 24 часов
        const keys = await redis.keys('*_hourly:*');
        const now = new Date();
        
        for (const key of keys) {
            const parts = key.split(':');
            const hour = parseInt(parts[parts.length - 1]);
            const currentHour = now.getHours();
            
            // Если час прошел, удаляем ключ
            if (hour !== currentHour) {
                await redis.del(key);
            }
        }
    } catch (error) {
        console.error('Error cleaning up old records:', error);
    }
};

// Запускаем очистку каждые 10 минут
setInterval(cleanupOldRecords, 10 * 60 * 1000);

module.exports = {
    productViewProtection,
    sellerViewProtection,
    viewRateLimiter,
    logSuspiciousActivity,
    getClientIP,
    redis
};
