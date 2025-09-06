-- Платформа аренды декоративных элементов
-- Схема базы данных PostgreSQL

-- Создание базы данных
-- CREATE DATABASE arenda_platform;

-- Расширения
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ========================================
-- ТАБЛИЦЫ ПОЛЬЗОВАТЕЛЕЙ
-- ========================================

-- Роли пользователей
CREATE TYPE user_role AS ENUM ('seller', 'client', 'admin');

-- Статусы пользователей
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'banned', 'pending_verification');

-- Таблица пользователей
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'client',
    status user_status NOT NULL DEFAULT 'pending_verification',
    
    -- Личная информация
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    store_name VARCHAR(255),
    phone VARCHAR(20),
    avatar_url TEXT,
    
    -- Адрес
    address TEXT,
    city VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'Россия',
    
    -- Дополнительная информация
    bio TEXT,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INTEGER DEFAULT 0,
    
    -- Верификация
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    identity_verified BOOLEAN DEFAULT FALSE,
    store_verified BOOLEAN DEFAULT FALSE,
    
    -- Настройки
    notifications_enabled BOOLEAN DEFAULT TRUE,
    language VARCHAR(10) DEFAULT 'ru',
    timezone VARCHAR(50) DEFAULT 'Europe/Moscow',
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login_at TIMESTAMP WITH TIME ZONE,
    
    -- Индексы
    CONSTRAINT users_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT users_rating_check CHECK (rating >= 0 AND rating <= 5)
);

-- Индексы для пользователей
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_city ON users(city);
CREATE INDEX idx_users_rating ON users(rating DESC);
CREATE INDEX idx_users_store_name ON users(store_name);
CREATE INDEX idx_users_store_verified ON users(store_verified);

-- ========================================
-- КАТЕГОРИИ ТОВАРОВ
-- ========================================

-- Таблица категорий
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для категорий
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_sort_order ON categories(sort_order);

-- ========================================
-- ТОВАРЫ (ПРОДУКТЫ)
-- ========================================

-- Статусы товаров
CREATE TYPE product_status AS ENUM ('active', 'inactive', 'draft', 'moderation');

-- Таблица товаров
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Основная информация
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status product_status NOT NULL DEFAULT 'draft',
    
    -- Цены
    price_per_day DECIMAL(10,2) NOT NULL,
    price_per_week DECIMAL(10,2),
    price_per_month DECIMAL(10,2),
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    
    -- Характеристики
    condition VARCHAR(50), -- new, good, fair, poor
    dimensions TEXT, -- JSON: {"length": 100, "width": 50, "height": 30, "unit": "cm"}
    weight DECIMAL(8,2),
    weight_unit VARCHAR(10) DEFAULT 'kg',
    
    -- Локация
    pickup_address TEXT,
    pickup_city VARCHAR(100),
    pickup_latitude DECIMAL(10,8),
    pickup_longitude DECIMAL(11,8),
    
    -- Доступность
    min_rental_days INTEGER DEFAULT 1,
    max_rental_days INTEGER,
    advance_booking_days INTEGER DEFAULT 30,
    
    -- Количество товара
    quantity INTEGER DEFAULT 1,
    available_quantity INTEGER DEFAULT 1,
    
    -- Статистика
    views_count INTEGER DEFAULT 0,
    favorites_count INTEGER DEFAULT 0,
    total_rentals INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ограничения
    CONSTRAINT products_price_check CHECK (price_per_day > 0),
    CONSTRAINT products_min_rental_check CHECK (min_rental_days >= 1),
    CONSTRAINT products_quantity_check CHECK (quantity >= 0),
    CONSTRAINT products_available_quantity_check CHECK (available_quantity >= 0),
    CONSTRAINT products_available_quantity_limit CHECK (available_quantity <= quantity)
);

-- Индексы для товаров
CREATE INDEX idx_products_seller_id ON products(seller_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_city ON products(pickup_city);
CREATE INDEX idx_products_price ON products(price_per_day);
CREATE INDEX idx_products_rating ON products(rating DESC);
CREATE INDEX idx_products_quantity ON products(quantity, available_quantity);
CREATE INDEX idx_products_created_at ON products(created_at DESC);
CREATE INDEX idx_products_location ON products USING GIST (
    ll_to_earth(pickup_latitude, pickup_longitude)
);

-- Полнотекстовый поиск для товаров
CREATE INDEX idx_products_search ON products USING GIN (
    to_tsvector('russian', title || ' ' || COALESCE(description, ''))
);

-- ========================================
-- ИЗОБРАЖЕНИЯ ТОВАРОВ
-- ========================================

-- Таблица изображений товаров
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(255),
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для изображений
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE INDEX idx_product_images_sort_order ON product_images(sort_order);

-- ========================================
-- БРОНИРОВАНИЯ
-- ========================================

-- Статусы бронирования
CREATE TYPE booking_status AS ENUM (
    'pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'
);

-- Таблица бронирований
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Даты аренды
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    
    -- Стоимость
    daily_rate DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    service_fee DECIMAL(10,2) DEFAULT 0,
    
    -- Количество и статус
    quantity INTEGER DEFAULT 1,
    status booking_status NOT NULL DEFAULT 'pending',
    pickup_notes TEXT,
    return_notes TEXT,
    
    -- Время
    pickup_time TIME,
    return_time TIME,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    
    -- Ограничения
    CONSTRAINT bookings_dates_check CHECK (start_date < end_date),
    CONSTRAINT bookings_total_days_check CHECK (total_days > 0),
    CONSTRAINT bookings_amount_check CHECK (total_amount > 0),
    CONSTRAINT bookings_quantity_check CHECK (quantity > 0)
);

-- Индексы для бронирований
CREATE INDEX idx_bookings_product_id ON bookings(product_id);
CREATE INDEX idx_bookings_client_id ON bookings(client_id);
CREATE INDEX idx_bookings_seller_id ON bookings(seller_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_dates ON bookings(start_date, end_date);
CREATE INDEX idx_bookings_created_at ON bookings(created_at DESC);
CREATE INDEX idx_bookings_quantity ON bookings(quantity);

-- ========================================
-- ПЛАТЕЖИ
-- ========================================

-- Статусы платежей
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded');

-- Типы платежей
CREATE TYPE payment_type AS ENUM ('rental', 'deposit', 'service_fee', 'penalty');

-- Таблица платежей
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    payer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    payee_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Детали платежа
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'RUB',
    payment_type payment_type NOT NULL,
    status payment_status NOT NULL DEFAULT 'pending',
    
    -- Платежная система
    payment_method VARCHAR(50), -- card, bank_transfer, etc.
    transaction_id VARCHAR(255),
    gateway_response JSONB,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE,
    
    -- Ограничения
    CONSTRAINT payments_amount_check CHECK (amount > 0)
);

-- Индексы для платежей
CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_payer_id ON payments(payer_id);
CREATE INDEX idx_payments_payee_id ON payments(payee_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);

-- ========================================
-- СООБЩЕНИЯ
-- ========================================

-- Таблица сообщений
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Содержание
    subject VARCHAR(255),
    message_text TEXT NOT NULL,
    message_type VARCHAR(50) DEFAULT 'text', -- text, image, file
    
    -- Статус
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ограничения
    CONSTRAINT messages_sender_receiver_check CHECK (sender_id != receiver_id)
);

-- Индексы для сообщений
CREATE INDEX idx_messages_booking_id ON messages(booking_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_unread ON messages(receiver_id, is_read) WHERE is_read = FALSE;

-- ========================================
-- ОТЗЫВЫ
-- ========================================

-- Таблица отзывов
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reviewed_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    
    -- Оценки
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    cleanliness_rating INTEGER CHECK (cleanliness_rating >= 1 AND cleanliness_rating <= 5),
    communication_rating INTEGER CHECK (communication_rating >= 1 AND communication_rating <= 5),
    value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),
    
    -- Текст отзыва
    title VARCHAR(255),
    comment TEXT,
    
    -- Модерация
    is_approved BOOLEAN DEFAULT FALSE,
    is_flagged BOOLEAN DEFAULT FALSE,
    flagged_reason TEXT,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ограничения
    CONSTRAINT reviews_reviewer_reviewed_check CHECK (reviewer_id != reviewed_id)
);

-- Индексы для отзывов
CREATE INDEX idx_reviews_booking_id ON reviews(booking_id);
CREATE INDEX idx_reviews_reviewer_id ON reviews(reviewer_id);
CREATE INDEX idx_reviews_reviewed_id ON reviews(reviewed_id);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- ========================================
-- АДМИНИСТРАТИВНЫЕ ЛОГИ
-- ========================================

-- Типы действий администратора
CREATE TYPE admin_action_type AS ENUM (
    'user_ban', 'user_unban', 'product_approve', 'product_reject',
    'review_approve', 'review_reject', 'payment_refund', 'system_config'
);

-- Таблица административных логов
CREATE TABLE admin_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type admin_action_type NOT NULL,
    
    -- Детали действия
    target_type VARCHAR(50), -- user, product, booking, etc.
    target_id UUID,
    description TEXT NOT NULL,
    metadata JSONB,
    
    -- IP и User Agent
    ip_address INET,
    user_agent TEXT,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для админ логов
CREATE INDEX idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX idx_admin_logs_action_type ON admin_logs(action_type);
CREATE INDEX idx_admin_logs_target ON admin_logs(target_type, target_id);
CREATE INDEX idx_admin_logs_created_at ON admin_logs(created_at DESC);

-- ========================================
-- ДОПОЛНИТЕЛЬНЫЕ ТАБЛИЦЫ
-- ========================================

-- Избранные товары
CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(user_id, product_id)
);

CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_product_id ON favorites(product_id);

-- Просмотры товаров
CREATE TABLE product_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    ip_address INET,
    user_agent TEXT,
    viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_product_views_product_id ON product_views(product_id);
CREATE INDEX idx_product_views_viewed_at ON product_views(viewed_at);

-- Уникальный индекс для предотвращения дублирования просмотров от одного IP в течение часа
CREATE UNIQUE INDEX idx_product_views_unique_hourly 
ON product_views(product_id, ip_address, DATE(viewed_at), EXTRACT(HOUR FROM viewed_at));

-- ========================================
-- ТРИГГЕРЫ И ФУНКЦИИ
-- ========================================

-- Функция для обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггеры для обновления updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Функция для подсчета рейтинга пользователя
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users 
    SET 
        rating = (
            SELECT AVG(rating)::DECIMAL(3,2)
            FROM reviews 
            WHERE reviewed_id = NEW.reviewed_id AND is_approved = TRUE
        ),
        total_reviews = (
            SELECT COUNT(*)
            FROM reviews 
            WHERE reviewed_id = NEW.reviewed_id AND is_approved = TRUE
        )
    WHERE id = NEW.reviewed_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггер для обновления рейтинга пользователя
CREATE TRIGGER update_user_rating_trigger AFTER INSERT OR UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_user_rating();

-- Функция для подсчета рейтинга товара
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE products 
    SET 
        rating = (
            SELECT AVG(rating)::DECIMAL(3,2)
            FROM reviews 
            WHERE product_id = NEW.product_id AND is_approved = TRUE
        )
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггер для обновления рейтинга товара
CREATE TRIGGER update_product_rating_trigger AFTER INSERT OR UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_product_rating();

-- ========================================
-- ПРАВА ДОСТУПА
-- ========================================

-- Создание роли для приложения
-- CREATE ROLE arenda_app WITH LOGIN PASSWORD 'secure_password';

-- Предоставление прав
-- GRANT CONNECT ON DATABASE arenda_platform TO arenda_app;
-- GRANT USAGE ON SCHEMA public TO arenda_app;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO arenda_app;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO arenda_app;

-- ========================================
-- ТЕСТОВЫЕ ДАННЫЕ (ОПЦИОНАЛЬНО)
-- ========================================

-- Вставка базовых категорий
INSERT INTO categories (name, slug, description, sort_order) VALUES
('Свадебный декор', 'wedding-decor', 'Декор для свадебных церемоний и торжеств', 1),
('Фотозоны', 'photo-zones', 'Оформление фотозон для мероприятий', 2),
('Освещение', 'lighting', 'Осветительное оборудование', 3),
('Мебель', 'furniture', 'Мебель для мероприятий', 4),
('Текстиль', 'textiles', 'Скатерти, салфетки, шторы', 5),
('Цветы и растения', 'flowers-plants', 'Искусственные и живые цветы', 6),
('Посуда и сервировка', 'tableware', 'Посуда и предметы сервировки', 7),
('Разное', 'misc', 'Прочие декоративные элементы', 8);

-- Вставка администратора
INSERT INTO users (email, password_hash, role, status, first_name, last_name, email_verified, identity_verified) VALUES
('admin@arenda.ru', '$2b$10$example_hash', 'admin', 'active', 'Администратор', 'Системы', TRUE, TRUE); 