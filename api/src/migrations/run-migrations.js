const { query } = require('../config/database');
const { createQuantityFunctions } = require('./quantity-functions');

const migrations = [
  // Создание ENUM типов
  `CREATE TYPE user_role AS ENUM ('client', 'seller', 'admin')`,
  `CREATE TYPE booking_status AS ENUM ('draft', 'pending', 'confirmed', 'paid', 'in_progress', 'completed', 'cancelled')`,
  `CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded')`,
  `CREATE TYPE product_status AS ENUM ('active', 'inactive', 'archived')`,

  // Таблица пользователей
  `CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'client',
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(255),
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP,
    rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица категорий
  `CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    parent_id UUID REFERENCES categories(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица товаров
  `CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price_per_day DECIMAL(10,2) NOT NULL,
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    location VARCHAR(255) NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    status product_status DEFAULT 'active',
    show_in_store BOOLEAN DEFAULT true,
    quantity INTEGER DEFAULT 1,
    available_quantity INTEGER DEFAULT 1,
    images JSONB DEFAULT '[]',
    features JSONB DEFAULT '{}',
    rating DECIMAL(3,2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица бронирований
  `CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    deposit_amount DECIMAL(10,2) DEFAULT 0,
    quantity INTEGER DEFAULT 1,
    status booking_status DEFAULT 'draft',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица платежей
  `CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    status payment_status DEFAULT 'pending',
    transaction_id VARCHAR(255),
    payment_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица отзывов
  `CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица сообщений
  `CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Таблица избранного
  `CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id)
  )`,

  // Таблица логов администратора
  `CREATE TABLE IF NOT EXISTS admin_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details JSONB,
    ip_address INET,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
  )`,

  // Добавление поля show_in_store к существующим таблицам products
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS show_in_store BOOLEAN DEFAULT true`,
  
  // Добавление полей quantity к существующим таблицам
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS available_quantity INTEGER DEFAULT 1`,
  `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1`,
  
  // Добавление ограничений для quantity
  `ALTER TABLE products ADD CONSTRAINT IF NOT EXISTS products_quantity_check CHECK (quantity >= 0)`,
  `ALTER TABLE products ADD CONSTRAINT IF NOT EXISTS products_available_quantity_check CHECK (available_quantity >= 0)`,
  `ALTER TABLE products ADD CONSTRAINT IF NOT EXISTS products_available_quantity_limit CHECK (available_quantity <= quantity)`,
  `ALTER TABLE bookings ADD CONSTRAINT IF NOT EXISTS bookings_quantity_check CHECK (quantity > 0)`,
  
  // Обновление существующих записей
  `UPDATE products SET show_in_store = true WHERE show_in_store IS NULL`,
  `UPDATE products SET quantity = 1 WHERE quantity IS NULL`,
  `UPDATE products SET available_quantity = quantity WHERE available_quantity IS NULL`,
  `UPDATE bookings SET quantity = 1 WHERE quantity IS NULL`,
  // Флаг-заглушка для будущей оплаты
  `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_required BOOLEAN DEFAULT false`
];

// Индексы для оптимизации
const indexes = [
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,
  `CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)`,
  `CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id)`,
  `CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id)`,
  `CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)`,
  `CREATE INDEX IF NOT EXISTS idx_products_location ON products USING GIN(to_tsvector('russian', location))`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_client_id ON bookings(client_id)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_product_id ON bookings(product_id)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(start_date, end_date)`,
  `CREATE INDEX IF NOT EXISTS idx_messages_sender_receiver ON messages(sender_id, receiver_id)`,
  `CREATE INDEX IF NOT EXISTS idx_messages_booking_id ON messages(booking_id)`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id)`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_seller_id ON reviews(seller_id)`,
  `CREATE INDEX IF NOT EXISTS idx_products_quantity ON products(quantity, available_quantity)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_quantity ON bookings(quantity)`
];

async function runMigrations() {
  try {
    console.log('🔄 Запуск миграций...');
    
    // Создание таблиц
    for (let i = 0; i < migrations.length; i++) {
      const migration = migrations[i];
      console.log(`📝 Выполнение миграции ${i + 1}/${migrations.length}...`);
      await query(migration);
    }
    
    // Создание индексов
    console.log('🔍 Создание индексов...');
    for (let i = 0; i < indexes.length; i++) {
      const index = indexes[i];
      console.log(`📊 Создание индекса ${i + 1}/${indexes.length}...`);
      await query(index);
    }
    
    // Создание функций для quantity
    console.log('🔧 Создание функций для управления количеством...');
    await createQuantityFunctions();
    
    console.log('✅ Все миграции выполнены успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при выполнении миграций:', error);
    process.exit(1);
  }
}

// Запуск миграций если файл вызван напрямую
if (require.main === module) {
  runMigrations().then(() => {
    console.log('🎉 Миграции завершены');
    process.exit(0);
  });
}

module.exports = { runMigrations }; 