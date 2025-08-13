// Middleware для автоматического отслеживания просмотров страниц
const { getClientIP } = require('./viewProtectionSimple');

// Автоматическое отслеживание просмотров товаров
const autoProductViewTracker = async (req, res, next) => {
    try {
        const productId = req.params.id;
        
        if (productId) {
            const clientIP = getClientIP(req);
            const userAgent = req.headers['user-agent'];
            const sessionId = req.session?.id || req.headers['x-session-id'] || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            // Добавляем просмотр в фоне (не блокируем ответ)
            setImmediate(async () => {
                try {
                    const db = require('../config/database');
                    await db.query(
                        'SELECT add_product_view_safe($1, $2, $3, $4)',
                        [productId, clientIP, userAgent, sessionId]
                    );
                    console.log(`📊 Автоматически добавлен просмотр товара ${productId} с IP ${clientIP}`);
                } catch (error) {
                    console.error('Ошибка автоматического добавления просмотра товара:', error);
                }
            });
        }
        
        next();
    } catch (error) {
        console.error('Auto product view tracker error:', error);
        next();
    }
};

// Автоматическое отслеживание просмотров магазинов
const autoSellerViewTracker = async (req, res, next) => {
    try {
        const sellerId = req.params.id;
        
        if (sellerId) {
            const clientIP = getClientIP(req);
            const userAgent = req.headers['user-agent'];
            const sessionId = req.session?.id || req.headers['x-session-id'] || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            // Добавляем просмотр в фоне (не блокируем ответ)
            setImmediate(async () => {
                try {
                    const db = require('../config/database');
                    await db.query(
                        'SELECT add_seller_view_safe($1, $2, $3, $4)',
                        [sellerId, clientIP, userAgent, sessionId]
                    );
                    console.log(`📊 Автоматически добавлен просмотр магазина ${sellerId} с IP ${clientIP}`);
                } catch (error) {
                    console.error('Ошибка автоматического добавления просмотра магазина:', error);
                }
            });
        }
        
        next();
    } catch (error) {
        console.error('Auto seller view tracker error:', error);
        next();
    }
};

module.exports = {
    autoProductViewTracker,
    autoSellerViewTracker
};
