-- Миграция для добавления таблицы заблокированных IP адресов
-- Используется для блокировки подозрительных IP после выявления накрутки просмотров

-- Создание таблицы заблокированных IP
CREATE TABLE IF NOT EXISTS blocked_ips (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ip_address INET NOT NULL UNIQUE,
    reason TEXT NOT NULL,
    blocked_by UUID NOT NULL REFERENCES users(id),
    blocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Дополнительная информация
    view_type VARCHAR(20), -- 'product', 'seller', или NULL для всех
    suspicious_activity_count INTEGER DEFAULT 0,
    last_suspicious_activity TIMESTAMP WITH TIME ZONE,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для оптимизации запросов
CREATE INDEX idx_blocked_ips_ip_address ON blocked_ips(ip_address);
CREATE INDEX idx_blocked_ips_is_active ON blocked_ips(is_active);
CREATE INDEX idx_blocked_ips_expires_at ON blocked_ips(expires_at);
CREATE INDEX idx_blocked_ips_blocked_at ON blocked_ips(blocked_at DESC);

-- Функция для проверки, заблокирован ли IP
CREATE OR REPLACE FUNCTION is_ip_blocked(p_ip_address INET)
RETURNS BOOLEAN AS $$
DECLARE
    v_blocked BOOLEAN := FALSE;
    v_expires_at TIMESTAMP WITH TIME ZONE;
BEGIN
    SELECT 
        is_active,
        expires_at
    INTO 
        v_blocked,
        v_expires_at
    FROM blocked_ips 
    WHERE ip_address = p_ip_address;
    
    -- Если IP не найден, значит не заблокирован
    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;
    
    -- Если IP заблокирован, но срок истек, разблокируем
    IF v_blocked AND v_expires_at IS NOT NULL AND v_expires_at < NOW() THEN
        UPDATE blocked_ips 
        SET is_active = FALSE, updated_at = NOW()
        WHERE ip_address = p_ip_address;
        RETURN FALSE;
    END IF;
    
    RETURN v_blocked;
END;
$$ LANGUAGE plpgsql;

-- Функция для автоматического блокирования IP при превышении лимитов
CREATE OR REPLACE FUNCTION auto_block_suspicious_ip(
    p_ip_address INET,
    p_reason TEXT DEFAULT 'Automatic blocking due to suspicious activity',
    p_duration_hours INTEGER DEFAULT 24
)
RETURNS BOOLEAN AS $$
DECLARE
    v_admin_id UUID;
BEGIN
    -- Находим ID администратора для автоматической блокировки
    SELECT id INTO v_admin_id 
    FROM users 
    WHERE role = 'admin' 
    LIMIT 1;
    
    -- Если нет администраторов, используем системный ID
    IF v_admin_id IS NULL THEN
        v_admin_id := '00000000-0000-0000-0000-000000000000'::UUID;
    END IF;
    
    -- Добавляем IP в черный список
    INSERT INTO blocked_ips (
        ip_address, 
        reason, 
        blocked_by, 
        expires_at,
        suspicious_activity_count,
        last_suspicious_activity
    ) VALUES (
        p_ip_address,
        p_reason,
        v_admin_id,
        NOW() + INTERVAL '1 hour' * p_duration_hours,
        1,
        NOW()
    ) ON CONFLICT (ip_address) 
    DO UPDATE SET 
        reason = p_reason,
        blocked_by = v_admin_id,
        expires_at = NOW() + INTERVAL '1 hour' * p_duration_hours,
        suspicious_activity_count = blocked_ips.suspicious_activity_count + 1,
        last_suspicious_activity = NOW(),
        is_active = TRUE,
        updated_at = NOW();
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Триггер для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_blocked_ips_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_blocked_ips_updated_at
    BEFORE UPDATE ON blocked_ips
    FOR EACH ROW
    EXECUTE FUNCTION update_blocked_ips_updated_at();

-- Функция для получения статистики заблокированных IP
CREATE OR REPLACE FUNCTION get_blocked_ips_stats()
RETURNS TABLE(
    total_blocked BIGINT,
    active_blocked BIGINT,
    expired_blocked BIGINT,
    today_blocked BIGINT,
    week_blocked BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_blocked,
        COUNT(*) FILTER (WHERE is_active = TRUE) as active_blocked,
        COUNT(*) FILTER (WHERE is_active = FALSE) as expired_blocked,
        COUNT(*) FILTER (WHERE blocked_at >= CURRENT_DATE) as today_blocked,
        COUNT(*) FILTER (WHERE blocked_at >= CURRENT_DATE - INTERVAL '7 days') as week_blocked
    FROM blocked_ips;
END;
$$ LANGUAGE plpgsql;

-- Функция для разблокировки IP
CREATE OR REPLACE FUNCTION unblock_ip(p_ip_address INET, p_unblocked_by UUID)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE blocked_ips 
    SET 
        is_active = FALSE,
        updated_at = NOW()
    WHERE ip_address = p_ip_address;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Комментарии к таблице и функциям
COMMENT ON TABLE blocked_ips IS 'Таблица заблокированных IP адресов для предотвращения накрутки просмотров';
COMMENT ON FUNCTION is_ip_blocked IS 'Проверяет, заблокирован ли указанный IP адрес';
COMMENT ON FUNCTION auto_block_suspicious_ip IS 'Автоматически блокирует подозрительный IP адрес';
COMMENT ON FUNCTION get_blocked_ips_stats IS 'Возвращает статистику заблокированных IP адресов';
COMMENT ON FUNCTION unblock_ip IS 'Разблокирует указанный IP адрес';
