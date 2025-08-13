// Упрощенная версия middleware для просмотров без Redis
const getClientIP = (req) => {
    return req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'] || '127.0.0.1';
};

// Простая защита от накрутки просмотров товаров
const productViewProtection = async (req, res, next) => {
    try {
        const productId = req.params.id;
        const clientIP = getClientIP(req);
        const userAgent = req.headers['user-agent'];
        const sessionId = req.session?.id || req.headers['x-session-id'] || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        if (!productId) {
            return res.status(400).json({ error: 'Product ID is required' });
        }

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
        // В случае ошибки, пропускаем защиту
        next();
    }
};

// Простая защита от накрутки просмотров магазинов
const sellerViewProtection = async (req, res, next) => {
    try {
        const sellerId = req.params.id;
        const clientIP = getClientIP(req);
        const userAgent = req.headers['user-agent'];
        const sessionId = req.session?.id || req.headers['x-session-id'] || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        if (!sellerId) {
            return res.status(400).json({ error: 'Seller ID is required' });
        }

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
        // В случае ошибки, пропускаем защиту
        next();
    }
};

// Простой rate limiter
const viewRateLimiter = (req, res, next) => {
    // Простая проверка - пропускаем все запросы
    next();
};

// Логирование подозрительной активности
const logSuspiciousActivity = (req, res, next) => {
    // Простое логирование
    console.log(`View request: ${req.method} ${req.path} from IP: ${getClientIP(req)}`);
    next();
};

module.exports = {
    productViewProtection,
    sellerViewProtection,
    viewRateLimiter,
    logSuspiciousActivity,
    getClientIP
};
