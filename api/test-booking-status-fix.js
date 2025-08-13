const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkAndFixBookingStatus() {
  try {
    console.log('🔍 Проверяем текущее состояние статусов бронирования...');
    
    // Проверяем текущий тип booking_status
    const typeCheck = await pool.query(`
      SELECT typname, enumlabel 
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid 
      WHERE typname = 'booking_status'
      ORDER BY e.enumsortorder;
    `);
    
    console.log('📋 Текущие статусы бронирования:');
    typeCheck.rows.forEach(row => {
      console.log(`   - ${row.enumlabel}`);
    });
    
    // Проверяем, есть ли все необходимые статусы
    const requiredStatuses = [
      'draft', 'pending', 'rejected', 'confirmed', 'paid', 
      'ready', 'in_progress', 'completed', 'cancelled', 'chat_only'
    ];
    
    const currentStatuses = typeCheck.rows.map(row => row.enumlabel);
    const missingStatuses = requiredStatuses.filter(status => !currentStatuses.includes(status));
    
    if (missingStatuses.length > 0) {
      console.log('⚠️ Отсутствуют статусы:', missingStatuses);
      console.log('🔄 Применяем миграцию...');
      
      // Применяем миграцию
      const migrationSQL = `
        -- Обновление статусов бронирования согласно жизненному циклу
        -- Сначала удаляем старые значения
        ALTER TYPE booking_status RENAME TO booking_status_old;

        -- Создаем новый тип с правильными статусами
        CREATE TYPE booking_status AS ENUM (
            'draft',           -- Черновик
            'pending',         -- Ожидает подтверждения
            'rejected',        -- Отклонён
            'confirmed',       -- Подтверждён
            'paid',           -- Оплачен
            'ready',          -- Готов к передаче
            'in_progress',    -- В аренде
            'completed',      -- Завершён
            'cancelled',      -- Отменён
            'chat_only'       -- Только для чата
        );

        -- Обновляем таблицу bookings с правильным приведением типов
        ALTER TABLE bookings 
            ALTER COLUMN status TYPE booking_status 
            USING CASE 
                WHEN status::text = 'pending' THEN 'pending'::booking_status
                WHEN status::text = 'confirmed' THEN 'confirmed'::booking_status
                WHEN status::text = 'in_progress' THEN 'in_progress'::booking_status
                WHEN status::text = 'completed' THEN 'completed'::booking_status
                WHEN status::text = 'cancelled' THEN 'cancelled'::booking_status
                WHEN status::text = 'chat_only' THEN 'chat_only'::booking_status
                ELSE 'draft'::booking_status
            END;

        -- Удаляем старый тип с CASCADE
        DROP TYPE booking_status_old CASCADE;

        -- Комментарий к новому типу
        COMMENT ON TYPE booking_status IS 'Жизненный цикл бронирования: draft, pending, rejected, confirmed, paid, ready, in_progress, completed, cancelled, chat_only';

        -- Добавляем новые поля для отслеживания жизненного цикла
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending';
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50);
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_transaction_id VARCHAR(255);
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_date TIMESTAMP WITH TIME ZONE;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS pickup_confirmed_at TIMESTAMP WITH TIME ZONE;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS return_confirmed_at TIMESTAMP WITH TIME ZONE;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES users(id);
        ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP WITH TIME ZONE;

        -- Индексы для новых полей
        CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
        CREATE INDEX IF NOT EXISTS idx_bookings_payment_date ON bookings(payment_date);
        CREATE INDEX IF NOT EXISTS idx_bookings_cancelled_at ON bookings(cancelled_at);
      `;
      
      await pool.query(migrationSQL);
      console.log('✅ Миграция применена успешно!');
      
      // Проверяем результат
      const finalCheck = await pool.query(`
        SELECT typname, enumlabel 
        FROM pg_type t 
        JOIN pg_enum e ON t.oid = e.enumtypid 
        WHERE typname = 'booking_status'
        ORDER BY e.enumsortorder;
      `);
      
      console.log('📋 Обновленные статусы бронирования:');
      finalCheck.rows.forEach(row => {
        console.log(`   - ${row.enumlabel}`);
      });
      
    } else {
      console.log('✅ Все необходимые статусы уже присутствуют');
    }
    
    // Проверяем структуру таблицы bookings
    console.log('\n🔍 Проверяем структуру таблицы bookings...');
    const tableStructure = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'bookings'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы bookings:');
    tableStructure.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type} ${row.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'} ${row.column_default ? `DEFAULT ${row.column_default}` : ''}`);
    });
    
    // Проверяем, есть ли поле cancel_reason
    const hasCancelReason = tableStructure.rows.some(row => row.column_name === 'cancel_reason');
    if (!hasCancelReason) {
      console.log('⚠️ Отсутствует поле cancel_reason, добавляем...');
      await pool.query('ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_reason TEXT;');
      console.log('✅ Поле cancel_reason добавлено');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkAndFixBookingStatus();
