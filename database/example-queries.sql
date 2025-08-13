-- Примеры SQL-запросов для платформы аренды декоративных элементов
-- Демонстрация возможностей базы данных

-- ========================================
-- ПОИСК И ФИЛЬТРАЦИЯ ТОВАРОВ
-- ========================================

-- 1. Поиск товаров по ключевым словам с полнотекстовым поиском
SELECT 
    p.id,
    p.title,
    p.price_per_day,
    p.rating,
    p.pickup_city,
    u.first_name || ' ' || u.last_name as seller_name,
    c.name as category_name
FROM products p
JOIN users u ON p.seller_id = u.id
JOIN categories c ON p.category_id = c.id
WHERE p.status = 'active'
    AND to_tsvector('russian', p.title || ' ' || COALESCE(p.description, '')) @@ plainto_tsquery('russian', 'свадебный декор')
ORDER BY p.rating DESC, p.created_at DESC;

-- 2. Поиск товаров по местоположению (в радиусе 10 км)
SELECT 
    p.id,
    p.title,
    p.price_per_day,
    p.pickup_city,
    earth_distance(
        ll_to_earth(p.pickup_latitude, p.pickup_longitude),
        ll_to_earth(55.7558, 37.6176) -- Москва
    ) as distance_meters
FROM products p
WHERE p.status = 'active'
    AND earth_distance(
        ll_to_earth(p.pickup_latitude, p.pickup_longitude),
        ll_to_earth(55.7558, 37.6176)
    ) <= 10000 -- 10 км
ORDER BY distance_meters;

-- 3. Фильтрация товаров по цене и категории
SELECT 
    p.id,
    p.title,
    p.price_per_day,
    p.rating,
    p.pickup_city
FROM products p
JOIN categories c ON p.category_id = c.id
WHERE p.status = 'active'
    AND p.price_per_day BETWEEN 1000 AND 5000
    AND c.slug = 'wedding-decor'
    AND p.rating >= 4.0
ORDER BY p.price_per_day;

-- 4. Поиск доступных товаров на определенные даты
SELECT 
    p.id,
    p.title,
    p.price_per_day,
    p.pickup_city
FROM products p
WHERE p.status = 'active'
    AND p.id NOT IN (
        SELECT DISTINCT b.product_id
        FROM bookings b
        WHERE b.status IN ('confirmed', 'in_progress')
            AND (
                (b.start_date <= '2024-08-15' AND b.end_date >= '2024-08-10')
                OR (b.start_date <= '2024-08-10' AND b.end_date >= '2024-08-15')
            )
    )
ORDER BY p.price_per_day;

-- ========================================
-- УПРАВЛЕНИЕ БРОНИРОВАНИЯМИ
-- ========================================

-- 5. Получение активных бронирований пользователя
SELECT 
    b.id,
    p.title as product_title,
    p.price_per_day,
    b.start_date,
    b.end_date,
    b.total_amount,
    b.status,
    u.first_name || ' ' || u.last_name as seller_name
FROM bookings b
JOIN products p ON b.product_id = p.id
JOIN users u ON b.seller_id = u.id
WHERE b.client_id = 'user-uuid-here'
    AND b.status IN ('confirmed', 'in_progress')
ORDER BY b.start_date;

-- 6. Статистика бронирований продавца
SELECT 
    COUNT(*) as total_bookings,
    COUNT(CASE WHEN b.status = 'completed' THEN 1 END) as completed_bookings,
    COUNT(CASE WHEN b.status = 'cancelled' THEN 1 END) as cancelled_bookings,
    AVG(b.total_amount) as avg_booking_amount,
    SUM(b.total_amount) as total_revenue
FROM bookings b
WHERE b.seller_id = 'seller-uuid-here'
    AND b.created_at >= CURRENT_DATE - INTERVAL '30 days';

-- 7. Поиск конфликтующих бронирований
SELECT 
    b1.id as booking1_id,
    b1.start_date as booking1_start,
    b1.end_date as booking1_end,
    b2.id as booking2_id,
    b2.start_date as booking2_start,
    b2.end_date as booking2_end
FROM bookings b1
JOIN bookings b2 ON b1.product_id = b2.product_id
WHERE b1.id != b2.id
    AND b1.status IN ('confirmed', 'in_progress')
    AND b2.status IN ('confirmed', 'in_progress')
    AND (
        (b1.start_date <= b2.end_date AND b1.end_date >= b2.start_date)
    );

-- ========================================
-- ФИНАНСОВАЯ АНАЛИТИКА
-- ========================================

-- 8. Общая выручка платформы за период
SELECT 
    DATE_TRUNC('month', p.created_at) as month,
    SUM(p.amount) as total_revenue,
    COUNT(*) as total_transactions,
    AVG(p.amount) as avg_transaction_amount
FROM payments p
WHERE p.status = 'completed'
    AND p.payment_type = 'rental'
    AND p.created_at >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY DATE_TRUNC('month', p.created_at)
ORDER BY month;

-- 9. Топ продавцов по выручке
SELECT 
    u.first_name || ' ' || u.last_name as seller_name,
    u.rating,
    COUNT(DISTINCT p.id) as total_products,
    COUNT(b.id) as total_bookings,
    SUM(b.total_amount) as total_revenue
FROM users u
JOIN products p ON u.id = p.seller_id
LEFT JOIN bookings b ON p.id = b.product_id AND b.status = 'completed'
WHERE u.role = 'seller'
    AND b.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY u.id, u.first_name, u.last_name, u.rating
ORDER BY total_revenue DESC
LIMIT 10;

-- 10. Анализ комиссий платформы
SELECT 
    DATE_TRUNC('day', p.created_at) as date,
    SUM(CASE WHEN p.payment_type = 'service_fee' THEN p.amount ELSE 0 END) as service_fees,
    SUM(CASE WHEN p.payment_type = 'rental' THEN p.amount ELSE 0 END) as rental_payments,
    ROUND(
        SUM(CASE WHEN p.payment_type = 'service_fee' THEN p.amount ELSE 0 END) * 100.0 / 
        NULLIF(SUM(CASE WHEN p.payment_type = 'rental' THEN p.amount ELSE 0 END), 0), 2
    ) as fee_percentage
FROM payments p
WHERE p.status = 'completed'
    AND p.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE_TRUNC('day', p.created_at)
ORDER BY date;

-- ========================================
-- СИСТЕМА ОТЗЫВОВ И РЕЙТИНГОВ
-- ========================================

-- 11. Детальная статистика отзывов пользователя
SELECT 
    u.first_name || ' ' || u.last_name as user_name,
    u.rating as overall_rating,
    u.total_reviews,
    AVG(r.rating) as avg_received_rating,
    AVG(r.cleanliness_rating) as avg_cleanliness,
    AVG(r.communication_rating) as avg_communication,
    AVG(r.value_rating) as avg_value,
    COUNT(CASE WHEN r.rating = 5 THEN 1 END) as five_star_reviews,
    COUNT(CASE WHEN r.rating = 1 THEN 1 END) as one_star_reviews
FROM users u
LEFT JOIN reviews r ON u.id = r.reviewed_id AND r.is_approved = TRUE
WHERE u.id = 'user-uuid-here'
GROUP BY u.id, u.first_name, u.last_name, u.rating, u.total_reviews;

-- 12. Топ товаров по рейтингу
SELECT 
    p.title,
    p.rating,
    p.total_rentals,
    p.views_count,
    c.name as category,
    u.first_name || ' ' || u.last_name as seller_name
FROM products p
JOIN categories c ON p.category_id = c.id
JOIN users u ON p.seller_id = u.id
WHERE p.status = 'active'
    AND p.rating >= 4.0
    AND p.total_rentals >= 5
ORDER BY p.rating DESC, p.total_rentals DESC
LIMIT 20;

-- ========================================
-- КОММУНИКАЦИИ
-- ========================================

-- 13. Непрочитанные сообщения пользователя
SELECT 
    m.id,
    m.subject,
    m.message_text,
    m.created_at,
    u.first_name || ' ' || u.last_name as sender_name,
    p.title as product_title
FROM messages m
JOIN users u ON m.sender_id = u.id
LEFT JOIN bookings b ON m.booking_id = b.id
LEFT JOIN products p ON b.product_id = p.id
WHERE m.receiver_id = 'user-uuid-here'
    AND m.is_read = FALSE
ORDER BY m.created_at DESC;

-- 14. История переписки по бронированию
SELECT 
    m.id,
    m.message_text,
    m.created_at,
    m.is_read,
    CASE 
        WHEN m.sender_id = 'user-uuid-here' THEN 'sent'
        ELSE 'received'
    END as message_type,
    u.first_name || ' ' || u.last_name as sender_name
FROM messages m
JOIN users u ON m.sender_id = u.id
WHERE m.booking_id = 'booking-uuid-here'
ORDER BY m.created_at;

-- ========================================
-- АДМИНИСТРАТИВНЫЕ ЗАПРОСЫ
-- ========================================

-- 15. Активность пользователей
SELECT 
    u.email,
    u.first_name || ' ' || u.last_name as full_name,
    u.role,
    u.status,
    u.created_at,
    COUNT(p.id) as products_count,
    COUNT(b.id) as bookings_count,
    u.last_login_at
FROM users u
LEFT JOIN products p ON u.id = p.seller_id
LEFT JOIN bookings b ON u.id = b.client_id
WHERE u.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY u.id, u.email, u.first_name, u.last_name, u.role, u.status, u.created_at, u.last_login_at
ORDER BY u.created_at DESC;

-- 16. Товары на модерации
SELECT 
    p.id,
    p.title,
    p.status,
    p.created_at,
    u.first_name || ' ' || u.last_name as seller_name,
    u.email as seller_email,
    c.name as category_name
FROM products p
JOIN users u ON p.seller_id = u.id
JOIN categories c ON p.category_id = c.id
WHERE p.status = 'moderation'
ORDER BY p.created_at;

-- 17. Логи административных действий
SELECT 
    al.id,
    al.action_type,
    al.description,
    al.created_at,
    u.first_name || ' ' || u.last_name as admin_name,
    al.ip_address
FROM admin_logs al
JOIN users u ON al.admin_id = u.id
WHERE al.created_at >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY al.created_at DESC;

-- ========================================
-- АНАЛИТИКА И ОТЧЕТЫ
-- ========================================

-- 18. Статистика по категориям
SELECT 
    c.name as category_name,
    COUNT(p.id) as products_count,
    AVG(p.price_per_day) as avg_price,
    AVG(p.rating) as avg_rating,
    COUNT(b.id) as bookings_count,
    SUM(b.total_amount) as total_revenue
FROM categories c
LEFT JOIN products p ON c.id = p.category_id AND p.status = 'active'
LEFT JOIN bookings b ON p.id = b.product_id AND b.status = 'completed'
WHERE c.is_active = TRUE
GROUP BY c.id, c.name
ORDER BY total_revenue DESC NULLS LAST;

-- 19. Ежедневная статистика
SELECT 
    DATE_TRUNC('day', b.created_at) as date,
    COUNT(DISTINCT b.id) as new_bookings,
    COUNT(DISTINCT b.client_id) as unique_clients,
    COUNT(DISTINCT b.seller_id) as unique_sellers,
    SUM(b.total_amount) as total_revenue,
    AVG(b.total_amount) as avg_booking_amount
FROM bookings b
WHERE b.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE_TRUNC('day', b.created_at)
ORDER BY date;

-- 20. Географическая статистика
SELECT 
    p.pickup_city,
    COUNT(p.id) as products_count,
    COUNT(b.id) as bookings_count,
    AVG(p.price_per_day) as avg_price,
    SUM(b.total_amount) as total_revenue
FROM products p
LEFT JOIN bookings b ON p.id = b.product_id AND b.status = 'completed'
WHERE p.status = 'active'
GROUP BY p.pickup_city
HAVING COUNT(p.id) >= 5
ORDER BY total_revenue DESC NULLS LAST;

-- ========================================
-- ОПТИМИЗАЦИОННЫЕ ЗАПРОСЫ
-- ========================================

-- 21. Медленные запросы (для мониторинга)
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows
FROM pg_stat_statements
WHERE mean_time > 100 -- более 100ms
ORDER BY mean_time DESC
LIMIT 10;

-- 22. Размер таблиц и индексов
SELECT 
    schemaname,
    tablename,
    attname,
    n_distinct,
    correlation
FROM pg_stats
WHERE schemaname = 'public'
    AND tablename IN ('products', 'bookings', 'users', 'payments')
ORDER BY tablename, attname;

-- 23. Проверка целостности данных
SELECT 
    'orphaned_bookings' as issue,
    COUNT(*) as count
FROM bookings b
LEFT JOIN products p ON b.product_id = p.id
WHERE p.id IS NULL

UNION ALL

SELECT 
    'orphaned_payments' as issue,
    COUNT(*) as count
FROM payments p
LEFT JOIN bookings b ON p.booking_id = b.id
WHERE p.booking_id IS NOT NULL AND b.id IS NULL

UNION ALL

SELECT 
    'inconsistent_ratings' as issue,
    COUNT(*) as count
FROM users u
WHERE u.rating > 5 OR u.rating < 0; 