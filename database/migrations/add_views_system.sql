-- Миграция для добавления системы просмотров
-- Защита от накрутки через IP, User-Agent и временные ограничения

-- Создание таблицы просмотров товаров
CREATE TABLE IF NOT EXISTS product_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    viewer_ip INET NOT NULL,
    viewer_user_agent TEXT,
    viewer_session_id VARCHAR(255),
    view_date DATE NOT NULL DEFAULT CURRENT_DATE,
    view_hour INTEGER NOT NULL DEFAULT EXTRACT(HOUR FROM NOW()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Уникальный индекс для предотвращения дублирования просмотров
    UNIQUE(product_id, viewer_ip, view_date, view_hour)
);

-- Создание таблицы просмотров магазинов (продавцов)
CREATE TABLE IF NOT EXISTS seller_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewer_ip INET NOT NULL,
    viewer_user_agent TEXT,
    viewer_session_id VARCHAR(255),
    view_date DATE NOT NULL DEFAULT CURRENT_DATE,
    view_hour INTEGER NOT NULL DEFAULT EXTRACT(HOUR FROM NOW()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Уникальный индекс для предотвращения дублирования просмотров
    UNIQUE(seller_id, viewer_ip, view_date, view_hour)
);

-- Создание таблицы для отслеживания подозрительной активности
CREATE TABLE IF NOT EXISTS view_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ip_address INET NOT NULL,
    user_agent TEXT,
    view_type VARCHAR(20) NOT NULL, -- 'product' или 'seller'
    views_count INTEGER DEFAULT 1,
    first_view_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_view_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_suspicious BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для оптимизации запросов
CREATE INDEX idx_product_views_product_id ON product_views(product_id);
CREATE INDEX idx_product_views_date ON product_views(view_date);
CREATE INDEX idx_product_views_ip_date ON product_views(viewer_ip, view_date);

CREATE INDEX idx_seller_views_seller_id ON seller_views(seller_id);
CREATE INDEX idx_seller_views_date ON seller_views(view_date);
CREATE INDEX idx_seller_views_ip_date ON seller_views(viewer_ip, view_date);

CREATE INDEX idx_view_analytics_ip ON view_analytics(ip_address);
CREATE INDEX idx_view_analytics_suspicious ON view_analytics(is_suspicious);

-- Функция для безопасного добавления просмотра товара
CREATE OR REPLACE FUNCTION add_product_view_safe(
    p_product_id UUID,
    p_viewer_ip INET,
    p_user_agent TEXT DEFAULT NULL,
    p_session_id VARCHAR DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
    v_view_date DATE := CURRENT_DATE;
    v_view_hour INTEGER := EXTRACT(HOUR FROM NOW());
    v_views_in_hour INTEGER;
    v_is_suspicious BOOLEAN := FALSE;
BEGIN
    -- Проверяем количество просмотров с этого IP за последний час
    SELECT COUNT(*) INTO v_views_in_hour
    FROM product_views 
    WHERE viewer_ip = p_viewer_ip 
    AND view_date = v_view_date 
    AND view_hour = v_view_hour;
    
    -- Если больше 10 просмотров в час - подозрительно
    IF v_views_in_hour >= 10 THEN
        v_is_suspicious := TRUE;
    END IF;
    
    -- Обновляем аналитику
    INSERT INTO view_analytics (ip_address, user_agent, view_type, views_count, is_suspicious)
    VALUES (p_viewer_ip, p_user_agent, 'product', 1, v_is_suspicious)
    ON CONFLICT (ip_address, user_agent, view_type) 
    DO UPDATE SET 
        views_count = view_analytics.views_count + 1,
        last_view_at = NOW(),
        is_suspicious = GREATEST(view_analytics.is_suspicious, v_is_suspicious);
    
    -- Добавляем просмотр только если не превышен лимит
    IF v_views_in_hour < 20 THEN
        INSERT INTO product_views (product_id, viewer_ip, viewer_user_agent, viewer_session_id, view_date, view_hour)
        VALUES (p_product_id, p_viewer_ip, p_user_agent, p_session_id, v_view_date, v_view_hour)
        ON CONFLICT (product_id, viewer_ip, view_date, view_hour) DO NOTHING;
        
        -- Обновляем счетчик просмотров в таблице товаров
        UPDATE products 
        SET views_count = (
            SELECT COUNT(DISTINCT viewer_ip) 
            FROM product_views 
            WHERE product_id = p_product_id
        )
        WHERE id = p_product_id;
        
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Функция для безопасного добавления просмотра магазина
CREATE OR REPLACE FUNCTION add_seller_view_safe(
    p_seller_id UUID,
    p_viewer_ip INET,
    p_user_agent TEXT DEFAULT NULL,
    p_session_id VARCHAR DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
    v_view_date DATE := CURRENT_DATE;
    v_view_hour INTEGER := EXTRACT(HOUR FROM NOW());
    v_views_in_hour INTEGER;
    v_is_suspicious BOOLEAN := FALSE;
BEGIN
    -- Проверяем количество просмотров с этого IP за последний час
    SELECT COUNT(*) INTO v_views_in_hour
    FROM seller_views 
    WHERE viewer_ip = p_viewer_ip 
    AND view_date = v_view_date 
    AND view_hour = v_view_hour;
    
    -- Если больше 5 просмотров магазинов в час - подозрительно
    IF v_views_in_hour >= 5 THEN
        v_is_suspicious := TRUE;
    END IF;
    
    -- Обновляем аналитику
    INSERT INTO view_analytics (ip_address, user_agent, view_type, views_count, is_suspicious)
    VALUES (p_viewer_ip, p_user_agent, 'seller', 1, v_is_suspicious)
    ON CONFLICT (ip_address, user_agent, view_type) 
    DO UPDATE SET 
        views_count = view_analytics.views_count + 1,
        last_view_at = NOW(),
        is_suspicious = GREATEST(view_analytics.is_suspicious, v_is_suspicious);
    
    -- Добавляем просмотр только если не превышен лимит
    IF v_views_in_hour < 10 THEN
        INSERT INTO seller_views (seller_id, viewer_ip, viewer_user_agent, viewer_session_id, view_date, view_hour)
        VALUES (p_seller_id, p_viewer_ip, p_user_agent, p_session_id, v_view_date, v_view_hour)
        ON CONFLICT (seller_id, viewer_ip, view_date, view_hour) DO NOTHING;
        
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Функция для получения статистики просмотров товара
CREATE OR REPLACE FUNCTION get_product_views_stats(p_product_id UUID)
RETURNS TABLE(
    total_views BIGINT,
    unique_views BIGINT,
    today_views BIGINT,
    week_views BIGINT,
    month_views BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id) as total_views,
        (SELECT COUNT(DISTINCT viewer_ip) FROM product_views WHERE product_id = p_product_id) as unique_views,
        (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id AND view_date = CURRENT_DATE) as today_views,
        (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id AND view_date >= CURRENT_DATE - INTERVAL '7 days') as week_views,
        (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id AND view_date >= CURRENT_DATE - INTERVAL '30 days') as month_views;
END;
$$ LANGUAGE plpgsql;

-- Функция для получения статистики просмотров магазина
CREATE OR REPLACE FUNCTION get_seller_views_stats(p_seller_id UUID)
RETURNS TABLE(
    total_views BIGINT,
    unique_views BIGINT,
    today_views BIGINT,
    week_views BIGINT,
    month_views BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM seller_views WHERE seller_id = p_seller_id) as total_views,
        (SELECT COUNT(DISTINCT viewer_ip) FROM seller_views WHERE seller_id = p_seller_id) as unique_views,
        (SELECT COUNT(*) FROM seller_views WHERE seller_id = p_seller_id AND view_date = CURRENT_DATE) as today_views,
        (SELECT COUNT(*) FROM seller_views WHERE seller_id = p_seller_id AND view_date >= CURRENT_DATE - INTERVAL '7 days') as week_views,
        (SELECT COUNT(*) FROM seller_views WHERE seller_id = p_seller_id AND view_date >= CURRENT_DATE - INTERVAL '30 days') as month_views;
END;
$$ LANGUAGE plpgsql;

-- Триггер для автоматического обновления счетчика просмотров в таблице товаров
CREATE OR REPLACE FUNCTION update_product_views_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE products 
        SET views_count = (
            SELECT COUNT(DISTINCT viewer_ip) 
            FROM product_views 
            WHERE product_id = NEW.product_id
        )
        WHERE id = NEW.product_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE products 
        SET views_count = (
            SELECT COUNT(DISTINCT viewer_ip) 
            FROM product_views 
            WHERE product_id = OLD.product_id
        )
        WHERE id = OLD.product_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_views_count
    AFTER INSERT OR DELETE ON product_views
    FOR EACH ROW
    EXECUTE FUNCTION update_product_views_count();

-- Комментарии к таблицам
COMMENT ON TABLE product_views IS 'Просмотры товаров с защитой от накрутки';
COMMENT ON TABLE seller_views IS 'Просмотры магазинов с защитой от накрутки';
COMMENT ON TABLE view_analytics IS 'Аналитика просмотров для выявления подозрительной активности';
COMMENT ON FUNCTION add_product_view_safe IS 'Безопасное добавление просмотра товара с проверкой лимитов';
COMMENT ON FUNCTION add_seller_view_safe IS 'Безопасное добавление просмотра магазина с проверкой лимитов';
