const db = require('../config/database');
const { getClientIP } = require('../middleware/viewProtectionSimple');

class ViewController {
    // Добавление просмотра товара
    static async addProductView(req, res) {
        try {
            const { id } = req.params;
            const clientIP = req.viewData?.clientIP || getClientIP(req);
            const userAgent = req.viewData?.userAgent || req.headers['user-agent'];
            const sessionId = req.viewData?.sessionId || req.session?.id || req.headers['x-session-id'] || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

            if (!id) {
                return res.status(400).json({ error: 'Product ID is required' });
            }

            // Проверяем существование товара
            const productExists = await db.query(
                'SELECT id FROM products WHERE id = $1 AND status = $2',
                [id, 'active']
            );

            if (productExists.rows.length === 0) {
                return res.status(404).json({ error: 'Product not found or not active' });
            }

            // Добавляем просмотр через безопасную функцию
            const result = await db.query(
                'SELECT add_product_view_safe($1, $2, $3, $4)',
                [id, clientIP, userAgent, sessionId]
            );

            const viewAdded = result.rows[0].add_product_view_safe;

            if (viewAdded) {
                // Получаем обновленную статистику
                const stats = await db.query(
                    'SELECT * FROM get_product_views_stats($1)',
                    [id]
                );

                res.json({
                    success: true,
                    message: 'View added successfully',
                    stats: stats.rows[0]
                });
            } else {
                res.status(429).json({
                    success: false,
                    message: 'View limit exceeded for this product',
                    retryAfter: 3600
                });
            }
        } catch (error) {
            console.error('Error adding product view:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Добавление просмотра магазина
    static async addSellerView(req, res) {
        try {
            const { id } = req.params;
            const clientIP = req.viewData?.clientIP || getClientIP(req);
            const userAgent = req.viewData?.userAgent || req.headers['user-agent'];
            const sessionId = req.viewData?.sessionId || req.session?.id || req.headers['x-session-id'] || `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

            if (!id) {
                return res.status(400).json({ error: 'Seller ID is required' });
            }

            // Проверяем существование продавца
            const sellerExists = await db.query(
                'SELECT id FROM users WHERE id = $1 AND role = $2 AND status = $3',
                [id, 'seller', 'active']
            );

            if (sellerExists.rows.length === 0) {
                return res.status(404).json({ error: 'Seller not found or not active' });
            }

            // Добавляем просмотр через безопасную функцию
            const result = await db.query(
                'SELECT add_seller_view_safe($1, $2, $3, $4)',
                [id, clientIP, userAgent, sessionId]
            );

            const viewAdded = result.rows[0].add_seller_view_safe;

            if (viewAdded) {
                // Получаем обновленную статистику
                const stats = await db.query(
                    'SELECT * FROM get_seller_views_stats($1)',
                    [id]
                );

                res.json({
                    success: true,
                    message: 'View added successfully',
                    stats: stats.rows[0]
                });
            } else {
                res.status(429).json({
                    success: false,
                    message: 'View limit exceeded for this seller',
                    retryAfter: 3600
                });
            }
        } catch (error) {
            console.error('Error adding seller view:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Получение статистики просмотров товара
    static async getProductViewsStats(req, res) {
        try {
            const { id } = req.params;

            if (!id) {
                return res.status(400).json({ error: 'Product ID is required' });
            }

            const stats = await db.query(
                'SELECT * FROM get_product_views_stats($1)',
                [id]
            );

            if (stats.rows.length === 0) {
                return res.status(404).json({ error: 'Product not found' });
            }

            res.json({
                success: true,
                stats: stats.rows[0]
            });
        } catch (error) {
            console.error('Error getting product views stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Получение статистики просмотров магазина
    static async getSellerViewsStats(req, res) {
        try {
            const { id } = req.params;

            if (!id) {
                return res.status(400).json({ error: 'Seller ID is required' });
            }

            const stats = await db.query(
                'SELECT * FROM get_seller_views_stats($1)',
                [id]
            );

            if (stats.rows.length === 0) {
                return res.status(404).json({ error: 'Seller not found' });
            }

            res.json({
                success: true,
                stats: stats.rows[0]
            });
        } catch (error) {
            console.error('Error getting seller views stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Получение топ товаров по просмотрам
    static async getTopProductsByViews(req, res) {
        try {
            const { limit = 10, period = 'month' } = req.query;
            
            let dateFilter;
            switch (period) {
                case 'today':
                    dateFilter = 'view_date = CURRENT_DATE';
                    break;
                case 'week':
                    dateFilter = 'view_date >= CURRENT_DATE - INTERVAL \'7 days\'';
                    break;
                case 'month':
                    dateFilter = 'view_date >= CURRENT_DATE - INTERVAL \'30 days\'';
                    break;
                default:
                    dateFilter = 'view_date >= CURRENT_DATE - INTERVAL \'30 days\'';
            }

            const query = `
                SELECT 
                    p.id,
                    p.title,
                    p.price_per_day,
                    p.rating,
                    p.views_count,
                    COUNT(DISTINCT pv.viewer_ip) as period_views,
                    u.first_name as seller_name,
                    u.city as seller_city
                FROM products p
                LEFT JOIN product_views pv ON p.id = pv.product_id AND ${dateFilter}
                LEFT JOIN users u ON p.seller_id = u.id
                WHERE p.status = 'active'
                GROUP BY p.id, p.title, p.price_per_day, p.rating, p.views_count, u.first_name, u.city
                ORDER BY period_views DESC, p.views_count DESC
                LIMIT $1
            `;

            const result = await db.query(query, [parseInt(limit)]);

            res.json({
                success: true,
                products: result.rows,
                period: period
            });
        } catch (error) {
            console.error('Error getting top products by views:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Получение топ магазинов по просмотрам
    static async getTopSellersByViews(req, res) {
        try {
            const { limit = 10, period = 'month' } = req.query;
            
            let dateFilter;
            switch (period) {
                case 'today':
                    dateFilter = 'view_date = CURRENT_DATE';
                    break;
                case 'week':
                    dateFilter = 'view_date >= CURRENT_DATE - INTERVAL \'7 days\'';
                    break;
                case 'month':
                    dateFilter = 'view_date >= CURRENT_DATE - INTERVAL \'30 days\'';
                    break;
                default:
                    dateFilter = 'view_date >= CURRENT_DATE - INTERVAL \'30 days\'';
            }

            const query = `
                SELECT 
                    u.id,
                    u.first_name,
                    u.last_name,
                    u.city,
                    u.rating,
                    COUNT(DISTINCT sv.viewer_ip) as period_views,
                    COUNT(DISTINCT p.id) as products_count
                FROM users u
                LEFT JOIN seller_views sv ON u.id = sv.seller_id AND ${dateFilter}
                LEFT JOIN products p ON u.id = p.seller_id AND p.status = 'active'
                WHERE u.role = 'seller' AND u.status = 'active'
                GROUP BY u.id, u.first_name, u.last_name, u.city, u.rating
                ORDER BY period_views DESC, u.rating DESC
                LIMIT $1
            `;

            const result = await db.query(query, [parseInt(limit)]);

            res.json({
                success: true,
                sellers: result.rows,
                period: period
            });
        } catch (error) {
            console.error('Error getting top sellers by views:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Получение суммарной статистики просмотров магазина (включая товары)
    static async getSellerStoreStats(req, res) {
        try {
            const { sellerId } = req.params;

            if (!sellerId) {
                return res.status(400).json({ error: 'Seller ID is required' });
            }

            // Проверяем существование продавца
            const sellerExists = await db.query(
                'SELECT id FROM users WHERE id = $1 AND role = $2',
                [sellerId, 'seller']
            );

            if (sellerExists.rows.length === 0) {
                return res.status(404).json({ error: 'Seller not found' });
            }

            // Получаем статистику просмотров магазина
            const sellerStats = await db.query(
                'SELECT * FROM get_seller_views_stats($1)',
                [sellerId]
            );

            // Получаем статистику просмотров всех товаров продавца
            const productsStats = await db.query(`
                SELECT 
                    COALESCE(SUM(pv.views_count), 0) as total_products_views,
                    COALESCE(COUNT(DISTINCT pv.viewer_ip), 0) as unique_products_visitors,
                    COALESCE(COUNT(DISTINCT p.id), 0) as total_products
                FROM products p
                LEFT JOIN (
                    SELECT 
                        product_id,
                        COUNT(*) as views_count,
                        viewer_ip
                    FROM product_views
                    GROUP BY product_id, viewer_ip
                ) pv ON p.id = pv.product_id
                WHERE p.seller_id = $1 AND p.status = 'active'
            `, [sellerId]);

            // Получаем статистику за разные периоды
            const today = new Date();
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

            const periodStats = await db.query(`
                SELECT 
                    -- Просмотры магазина за периоды
                    COALESCE(SUM(CASE WHEN sv.view_date >= $1 THEN 1 ELSE 0 END), 0) as today_store_views,
                    COALESCE(SUM(CASE WHEN sv.view_date >= $2 THEN 1 ELSE 0 END), 0) as week_store_views,
                    COALESCE(SUM(CASE WHEN sv.view_date >= $3 THEN 1 ELSE 0 END), 0) as month_store_views,
                    
                    -- Просмотры товаров за периоды
                    COALESCE(SUM(CASE WHEN pv.view_date >= $1 THEN 1 ELSE 0 END), 0) as today_products_views,
                    COALESCE(SUM(CASE WHEN pv.view_date >= $2 THEN 1 ELSE 0 END), 0) as week_products_views,
                    COALESCE(SUM(CASE WHEN pv.view_date >= $3 THEN 1 ELSE 0 END), 0) as month_products_views
                FROM users u
                LEFT JOIN seller_views sv ON u.id = sv.seller_id
                LEFT JOIN products p ON u.id = p.seller_id AND p.status = 'active'
                LEFT JOIN product_views pv ON p.id = pv.product_id
                WHERE u.id = $4
            `, [today.toISOString().split('T')[0], weekAgo.toISOString().split('T')[0], monthAgo.toISOString().split('T')[0], sellerId]);

            const sellerData = sellerStats.rows[0] || {};
            const productsData = productsStats.rows[0] || {};
            const periodData = periodStats.rows[0] || {};

            // Формируем итоговую статистику
            const totalStats = {
                total_views: (sellerData.total_views || 0) + (productsData.total_products_views || 0),
                unique_views: (sellerData.unique_views || 0) + (productsData.unique_products_visitors || 0),
                store_views: sellerData.total_views || 0,
                products_views: productsData.total_products_views || 0,
                today_views: (periodData.today_store_views || 0) + (periodData.today_products_views || 0),
                week_views: (periodData.week_store_views || 0) + (periodData.week_products_views || 0),
                month_views: (periodData.month_store_views || 0) + (periodData.month_products_views || 0),
                total_products: productsData.total_products || 0
            };

            res.json({
                success: true,
                stats: totalStats
            });
        } catch (error) {
            console.error('Error getting seller store stats:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Получение аналитики подозрительной активности
    static async getSuspiciousActivity(req, res) {
        try {
            // Проверяем права администратора
            if (req.user?.role !== 'admin') {
                return res.status(403).json({ error: 'Access denied' });
            }

            const { limit = 100 } = req.query;

            const query = `
                SELECT 
                    ip_address,
                    user_agent,
                    view_type,
                    views_count,
                    is_suspicious,
                    first_view_at,
                    last_view_at
                FROM view_analytics
                WHERE is_suspicious = true
                ORDER BY last_view_at DESC
                LIMIT $1
            `;

            const result = await db.query(query, [parseInt(limit)]);

            res.json({
                success: true,
                suspicious_activity: result.rows
            });
        } catch (error) {
            console.error('Error getting suspicious activity:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    // Блокировка подозрительного IP
    static async blockSuspiciousIP(req, res) {
        try {
            // Проверяем права администратора
            if (req.user?.role !== 'admin') {
                return res.status(403).json({ error: 'Access denied' });
            }

            const { ipAddress, reason } = req.body;

            if (!ipAddress) {
                return res.status(400).json({ error: 'IP address is required' });
            }

            // Добавляем IP в черный список
            await db.query(
                'INSERT INTO blocked_ips (ip_address, reason, blocked_by, blocked_at) VALUES ($1, $2, $3, NOW()) ON CONFLICT (ip_address) DO UPDATE SET reason = $2, blocked_by = $3, blocked_at = NOW()',
                [ipAddress, reason, req.user.id]
            );

            res.json({
                success: true,
                message: 'IP address blocked successfully'
            });
        } catch (error) {
            console.error('Error blocking IP:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

module.exports = ViewController;
