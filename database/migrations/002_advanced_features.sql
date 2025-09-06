-- Миграция 002: Расширенные функции
-- Добавление дополнительных возможностей и оптимизаций

-- ========================================
-- ГЕОПРОСТРАНСТВЕННЫЕ ИНДЕКСЫ
-- ========================================

-- Добавление расширения для геопространственных данных
CREATE EXTENSION IF NOT EXISTS "earthdistance" CASCADE;

-- Геопространственный индекс для товаров
CREATE INDEX idx_products_location ON products USING GIST (
    ll_to_earth(pickup_latitude, pickup_longitude)
);

-- ========================================
-- ПОЛНОТЕКСТОВЫЙ ПОИСК
-- ========================================

-- Полнотекстовый поиск для товаров
CREATE INDEX idx_products_search ON products USING GIN (
    to_tsvector('russian', title || ' ' || COALESCE(description, ''))
);

-- Полнотекстовый поиск для отзывов
CREATE INDEX idx_reviews_search ON reviews USING GIN (
    to_tsvector('russian', COALESCE(title, '') || ' ' || COALESCE(comment, ''))
);

-- ========================================
-- ДОПОЛНИТЕЛЬНЫЕ ТАБЛИЦЫ
-- ========================================

-- Таблица уведомлений
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- booking_confirmed, payment_received, message_received, etc.
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB, -- Дополнительные данные
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблица сессий пользователей
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    ip_address INET,
    user_agent TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблица документов пользователей (для верификации)
CREATE TABLE user_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL, -- passport, driver_license, etc.
    document_number VARCHAR(100),
    document_url TEXT NOT NULL,
    verification_status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
    verified_at TIMESTAMP WITH TIME ZONE,
    verified_by UUID REFERENCES users(id),
    rejection_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблица настроек платформы
CREATE TABLE platform_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(20) DEFAULT 'string', -- string, number, boolean, json
    description TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблица промокодов
CREATE TABLE promo_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_type VARCHAR(20) NOT NULL, -- percentage, fixed_amount
    discount_value DECIMAL(10,2) NOT NULL,
    min_booking_amount DECIMAL(10,2) DEFAULT 0,
    max_discount DECIMAL(10,2),
    usage_limit INTEGER,
    used_count INTEGER DEFAULT 0,
    valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    valid_until TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблица использования промокодов
CREATE TABLE promo_code_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    promo_code_id UUID NOT NULL REFERENCES promo_codes(id) ON DELETE CASCADE,
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    discount_amount DECIMAL(10,2) NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Таблица страховых случаев
CREATE TABLE insurance_claims (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    claimant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    claim_type VARCHAR(50) NOT NULL, -- damage, theft, late_return, etc.
    description TEXT NOT NULL,
    claim_amount DECIMAL(10,2),
    evidence_urls TEXT[], -- Массив URL с доказательствами
    status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected, settled
    admin_notes TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ========================================
-- ИНДЕКСЫ ДЛЯ НОВЫХ ТАБЛИЦ
-- ========================================

-- Индексы для уведомлений
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;

-- Индексы для сессий
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Индексы для документов
CREATE INDEX idx_user_documents_user_id ON user_documents(user_id);
CREATE INDEX idx_user_documents_type ON user_documents(document_type);
CREATE INDEX idx_user_documents_status ON user_documents(verification_status);

-- Индексы для промокодов
CREATE INDEX idx_promo_codes_code ON promo_codes(code);
CREATE INDEX idx_promo_codes_active ON promo_codes(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_promo_codes_valid_until ON promo_codes(valid_until);

-- Индексы для использования промокодов
CREATE INDEX idx_promo_code_usage_promo_id ON promo_code_usage(promo_code_id);
CREATE INDEX idx_promo_code_usage_booking_id ON promo_code_usage(booking_id);
CREATE INDEX idx_promo_code_usage_user_id ON promo_code_usage(user_id);

-- Индексы для страховых случаев
CREATE INDEX idx_insurance_claims_booking_id ON insurance_claims(booking_id);
CREATE INDEX idx_insurance_claims_claimant_id ON insurance_claims(claimant_id);
CREATE INDEX idx_insurance_claims_status ON insurance_claims(status);
CREATE INDEX idx_insurance_claims_created_at ON insurance_claims(created_at DESC);

-- ========================================
-- ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ
-- ========================================

-- Функция для проверки доступности товара на определенные даты
CREATE OR REPLACE FUNCTION check_product_availability(
    p_product_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS BOOLEAN AS $$
DECLARE
    conflicting_bookings INTEGER;
BEGIN
    SELECT COUNT(*)
    INTO conflicting_bookings
    FROM bookings
    WHERE product_id = p_product_id
        AND status IN ('confirmed', 'in_progress')
        AND (
            (start_date <= p_end_date AND end_date >= p_start_date)
        );
    
    RETURN conflicting_bookings = 0;
END;
$$ LANGUAGE plpgsql;

-- Функция для расчета стоимости аренды
CREATE OR REPLACE FUNCTION calculate_rental_cost(
    p_product_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE(
    daily_rate DECIMAL(10,2),
    total_days INTEGER,
    total_amount DECIMAL(10,2),
    deposit_amount DECIMAL(10,2)
) AS $$
DECLARE
    v_product RECORD;
    v_total_days INTEGER;
BEGIN
    -- Получаем информацию о товаре
    SELECT 
        price_per_day,
        price_per_week,
        price_per_month,
        deposit_amount
    INTO v_product
    FROM products
    WHERE id = p_product_id;
    
    -- Рассчитываем количество дней
    v_total_days := p_end_date - p_start_date;
    
    -- Рассчитываем стоимость
    RETURN QUERY
    SELECT 
        v_product.price_per_day,
        v_total_days,
        v_product.price_per_day * v_total_days,
        v_product.deposit_amount;
END;
$$ LANGUAGE plpgsql;

-- Функция для поиска товаров по местоположению
CREATE OR REPLACE FUNCTION search_products_by_location(
    p_latitude DECIMAL(10,8),
    p_longitude DECIMAL(11,8),
    p_radius_meters INTEGER DEFAULT 10000
)
RETURNS TABLE(
    id UUID,
    title VARCHAR(255),
    price_per_day DECIMAL(10,2),
    rating DECIMAL(3,2),
    distance_meters DOUBLE PRECISION
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.title,
        p.price_per_day,
        p.rating,
        earth_distance(
            ll_to_earth(p.pickup_latitude, p.pickup_longitude),
            ll_to_earth(p_latitude, p_longitude)
        ) as distance_meters
    FROM products p
    WHERE p.status = 'active'
        AND earth_distance(
            ll_to_earth(p.pickup_latitude, p.pickup_longitude),
            ll_to_earth(p_latitude, p_longitude)
        ) <= p_radius_meters
    ORDER BY distance_meters;
END;
$$ LANGUAGE plpgsql;

-- Функция для получения статистики пользователя
CREATE OR REPLACE FUNCTION get_user_statistics(p_user_id UUID)
RETURNS TABLE(
    total_products INTEGER,
    total_bookings_as_client INTEGER,
    total_bookings_as_seller INTEGER,
    total_revenue DECIMAL(12,2),
    total_spent DECIMAL(12,2),
    avg_rating DECIMAL(3,2),
    total_reviews INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(products_count, 0) as total_products,
        COALESCE(client_bookings_count, 0) as total_bookings_as_client,
        COALESCE(seller_bookings_count, 0) as total_bookings_as_seller,
        COALESCE(total_revenue, 0) as total_revenue,
        COALESCE(total_spent, 0) as total_spent,
        u.rating as avg_rating,
        u.total_reviews
    FROM users u
    LEFT JOIN (
        SELECT 
            seller_id,
            COUNT(*) as products_count
        FROM products
        WHERE seller_id = p_user_id
        GROUP BY seller_id
    ) p ON u.id = p.seller_id
    LEFT JOIN (
        SELECT 
            client_id,
            COUNT(*) as client_bookings_count,
            SUM(total_amount) as total_spent
        FROM bookings
        WHERE client_id = p_user_id AND status = 'completed'
        GROUP BY client_id
    ) cb ON u.id = cb.client_id
    LEFT JOIN (
        SELECT 
            seller_id,
            COUNT(*) as seller_bookings_count,
            SUM(total_amount) as total_revenue
        FROM bookings
        WHERE seller_id = p_user_id AND status = 'completed'
        GROUP BY seller_id
    ) sb ON u.id = sb.seller_id
    WHERE u.id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- ТРИГГЕРЫ ДЛЯ НОВЫХ ТАБЛИЦ
-- ========================================

-- Триггер для обновления updated_at в страховых случаях
CREATE TRIGGER update_insurance_claims_updated_at BEFORE UPDATE ON insurance_claims
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Триггер для обновления счетчика использования промокодов
CREATE OR REPLACE FUNCTION update_promo_code_usage_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE promo_codes 
    SET used_count = used_count + 1
    WHERE id = NEW.promo_code_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_promo_usage_count_trigger AFTER INSERT ON promo_code_usage
    FOR EACH ROW EXECUTE FUNCTION update_promo_code_usage_count();

-- ========================================
-- ТЕСТОВЫЕ ДАННЫЕ
-- ========================================

-- Вставка базовых настроек платформы
INSERT INTO platform_settings (setting_key, setting_value, setting_type, description, is_public) VALUES
('platform_name', 'Arendix Platform', 'string', 'Название платформы', TRUE),
('service_fee_percentage', '10', 'number', 'Процент комиссии платформы', FALSE),
('max_booking_days', '30', 'number', 'Максимальное количество дней аренды', TRUE),
('min_booking_days', '1', 'number', 'Минимальное количество дней аренды', TRUE),
('auto_approve_products', 'false', 'boolean', 'Автоматическое одобрение товаров', FALSE),
('require_identity_verification', 'true', 'boolean', 'Требовать верификацию личности', TRUE),
('max_images_per_product', '10', 'number', 'Максимальное количество изображений на товар', TRUE),
('support_email', 'support@arenda.ru', 'string', 'Email поддержки', TRUE);

-- Вставка тестовых промокодов
INSERT INTO promo_codes (code, discount_type, discount_value, usage_limit, valid_until) VALUES
('WELCOME10', 'percentage', 10.00, 100, NOW() + INTERVAL '30 days'),
('FIRST50', 'fixed_amount', 500.00, 50, NOW() + INTERVAL '60 days'),
('SUMMER20', 'percentage', 20.00, 200, NOW() + INTERVAL '90 days');

-- ========================================
-- ОГРАНИЧЕНИЯ И ПРОВЕРКИ
-- ========================================

-- Ограничение на количество активных бронирований одного товара
ALTER TABLE bookings ADD CONSTRAINT unique_active_booking_per_product
    UNIQUE (product_id, status) 
    WHERE status IN ('confirmed', 'in_progress');

-- Ограничение на использование промокода одним пользователем
ALTER TABLE promo_code_usage ADD CONSTRAINT unique_promo_usage_per_user
    UNIQUE (promo_code_id, user_id);

-- Проверка валидности промокода
ALTER TABLE promo_codes ADD CONSTRAINT promo_codes_validity_check
    CHECK (valid_until IS NULL OR valid_until > valid_from);

-- Проверка лимита использования промокода
ALTER TABLE promo_codes ADD CONSTRAINT promo_codes_usage_limit_check
    CHECK (usage_limit IS NULL OR used_count <= usage_limit); 