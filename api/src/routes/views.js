const express = require('express');
const router = express.Router();
const ViewController = require('../controllers/viewController');
const { 
    productViewProtection, 
    sellerViewProtection, 
    viewRateLimiter,
    logSuspiciousActivity 
} = require('../middleware/viewProtectionSimple');
const { authenticateToken } = require('../middleware/auth');

// Применяем логирование подозрительной активности ко всем маршрутам
router.use(logSuspiciousActivity);

// ========================================
// ПРОСМОТРЫ ТОВАРОВ
// ========================================

// Добавление просмотра товара (с защитой от накрутки)
router.post('/products/:id/view', 
    viewRateLimiter,
    productViewProtection,
    ViewController.addProductView
);

// Получение статистики просмотров товара
router.get('/products/:id/views/stats', 
    ViewController.getProductViewsStats
);

// ========================================
// ПРОСМОТРЫ МАГАЗИНОВ
// ========================================

// Добавление просмотра магазина (с защитой от накрутки)
router.post('/sellers/:id/view', 
    viewRateLimiter,
    sellerViewProtection,
    ViewController.addSellerView
);

// Получение статистики просмотров магазина
router.get('/sellers/:id/views/stats', 
    ViewController.getSellerViewsStats
);

// Получение суммарной статистики просмотров магазина (включая товары)
router.get('/sellers/:id/stats', 
    ViewController.getSellerStoreStats
);

// ========================================
// ТОП ПО ПРОСМОТРАМ
// ========================================

// Получение топ товаров по просмотрам
router.get('/top/products', 
    ViewController.getTopProductsByViews
);

// Получение топ магазинов по просмотрам
router.get('/top/sellers', 
    ViewController.getTopSellersByViews
);

// ========================================
// АДМИНИСТРАТИВНЫЕ ФУНКЦИИ
// ========================================

// Получение подозрительной активности (только для админов)
router.get('/admin/suspicious-activity', 
    authenticateToken,
    ViewController.getSuspiciousActivity
);

// Блокировка подозрительного IP (только для админов)
router.post('/admin/block-ip', 
    authenticateToken,
    ViewController.blockSuspiciousIP
);

// ========================================
// СТАТИСТИКА И АНАЛИТИКА
// ========================================

// Получение общей статистики просмотров (для аналитики)
router.get('/stats/overview', 
    authenticateToken,
    async (req, res) => {
        try {
            // Проверяем права доступа
            if (req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Access denied' });
            }

            // Здесь можно добавить агрегированную статистику
            res.json({
                success: true,
                message: 'Views statistics overview endpoint',
                endpoints: {
                    'Add product view': 'POST /api/views/products/:id/view',
                    'Add seller view': 'POST /api/views/sellers/:id/view',
                    'Product stats': 'GET /api/views/products/:id/views/stats',
                    'Seller stats': 'GET /api/views/sellers/:id/views/stats',
                    'Top products': 'GET /api/views/top/products',
                    'Top sellers': 'GET /api/views/top/sellers'
                }
            });
        } catch (error) {
            console.error('Error getting views overview:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
);

// ========================================
// ТЕСТОВЫЕ ENDPOINTS (только для разработки)
// ========================================

if (process.env.NODE_ENV === 'development') {
    // Тестовый endpoint для проверки защиты
    router.get('/test/protection', (req, res) => {
        res.json({
            message: 'Views protection system is working',
            features: {
                'Product view protection': 'Active',
                'Seller view protection': 'Active',
                'Rate limiting': 'Active',
                'Suspicious activity detection': 'Active',
                'Redis caching': 'Active'
            },
            limits: {
                'Product views per hour per IP': 20,
                'Seller views per hour per IP': 10,
                'API requests per hour per IP': 100
            }
        });
    });

    // Тестовый endpoint для симуляции просмотра
    router.post('/test/simulate-view', (req, res) => {
        const { type, id, ip } = req.body;
        
        if (!type || !id) {
            return res.status(400).json({ error: 'Type and ID are required' });
        }

        res.json({
            message: 'View simulation endpoint',
            type,
            id,
            ip: ip || 'test-ip',
            timestamp: new Date().toISOString(),
            note: 'This is a test endpoint for development purposes only'
        });
    });
}

module.exports = router;
