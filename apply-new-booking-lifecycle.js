#!/usr/bin/env node

/**
 * Скрипт для применения миграции нового жизненного цикла бронирования
 * Выполняет миграцию базы данных для поддержки двухэтапной подписи договоров
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Конфигурация базы данных
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'arenda_platform',
  password: process.env.DB_PASSWORD || 'admin',
  port: process.env.DB_PORT || 5433,
});

async function applyMigration() {
  console.log('🚀 Начинаем применение миграции нового жизненного цикла бронирования...');
  
  let client;
  try {
    client = await pool.connect();
    
    // Читаем файл миграции
    const migrationPath = path.join(__dirname, 'database', 'migrations', '033_new_booking_lifecycle.sql');
    
    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Файл миграции не найден: ${migrationPath}`);
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📄 Миграция загружена из файла:', migrationPath);
    
    // Создаем таблицу для отслеживания миграций, если её нет
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    
    // Проверяем, не была ли миграция уже применена
    const checkResult = await client.query(`
      SELECT version FROM schema_migrations WHERE version = 33
    `);
    
    if (checkResult.rows.length > 0) {
      console.log('✅ Миграция 033 уже была применена ранее');
      return;
    }
    
    console.log('⚡ Применяем миграцию...');
    
    // Начинаем транзакцию
    await client.query('BEGIN');
    
    try {
      // Применяем миграцию
      await client.query(migrationSQL);
      
      // Записываем информацию о примененной миграции
      await client.query(`
        INSERT INTO schema_migrations (version, applied_at) 
        VALUES (33, NOW())
        ON CONFLICT (version) DO UPDATE SET applied_at = NOW()
      `);
      
      // Фиксируем транзакцию
      await client.query('COMMIT');
      
      console.log('✅ Миграция 033 успешно применена!');
      console.log('📋 Изменения:');
      console.log('   - Создан новый тип booking_status с правильными статусами');
      console.log('   - Создан тип contract_type (delivery/pickup)');
      console.log('   - Добавлены поля client_signed_at, seller_signed_at');
      console.log('   - Добавлены поля client_contract_data, seller_contract_data');
      console.log('   - Добавлены поля item_transferred_at, item_returned_at');
      console.log('   - Создан триггер для автоматических уведомлений');
      console.log('   - Добавлены индексы для оптимизации');
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
    
  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error);
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Проверяем структуру после миграции (старая функция)
async function verifyMigration() {
  console.log('🔍 Проверяем результаты миграции...');
  
  let client;
  try {
    client = await pool.connect();
    
    // Проверяем новые типы
    const typesResult = await client.query(`
      SELECT typname FROM pg_type 
      WHERE typname IN ('booking_status', 'contract_type')
      ORDER BY typname
    `);
    
    console.log('📊 Найденные типы:', typesResult.rows.map(r => r.typname));
    
    // Проверяем новые поля в таблице bookings
    const columnsResult = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
      AND column_name IN ('contract_type', 'client_signed_at', 'seller_signed_at', 'client_contract_data', 'seller_contract_data', 'item_transferred_at', 'item_returned_at')
      ORDER BY column_name
    `);
    
    console.log('📊 Новые поля в таблице bookings:');
    columnsResult.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type}`);
    });
    
    // Проверяем индексы
    const indexesResult = await client.query(`
      SELECT indexname FROM pg_indexes 
      WHERE tablename = 'bookings' 
      AND indexname LIKE '%contract%' OR indexname LIKE '%signed%'
      ORDER BY indexname
    `);
    
    console.log('📊 Созданные индексы:', indexesResult.rows.map(r => r.indexname));
    
    // Проверяем триггер
    const triggerResult = await client.query(`
      SELECT trigger_name FROM information_schema.triggers 
      WHERE trigger_name = 'booking_lifecycle_notification_trigger'
    `);
    
    if (triggerResult.rows.length > 0) {
      console.log('✅ Триггер уведомлений создан');
    } else {
      console.log('⚠️ Триггер уведомлений не найден');
    }
    
  } catch (error) {
    console.error('❌ Ошибка проверки миграции:', error);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Функция для создания тестовых данных
async function createTestData() {
  console.log('📝 Создаем тестовые данные для демонстрации...');
  
  let client;
  try {
    client = await pool.connect();
    
    // Создаем тестовый черновик бронирования
    const testResult = await client.query(`
      INSERT INTO bookings (
        product_id, client_id, seller_id,
        start_date, end_date, total_days,
        daily_rate, total_amount, deposit_amount,
        status, contract_type, pickup_notes,
        created_at
      )
      SELECT 
        p.id as product_id,
        (SELECT id FROM users WHERE role = 'client' LIMIT 1) as client_id,
        p.seller_id,
        CURRENT_DATE + INTERVAL '7 days' as start_date,
        CURRENT_DATE + INTERVAL '10 days' as end_date,
        3 as total_days,
        p.price_per_day,
        p.price_per_day * 3 as total_amount,
        COALESCE(p.deposit_amount, 0) as deposit_amount,
        'draft' as status,
        'pickup' as contract_type,
        'Тестовое бронирование для демонстрации нового жизненного цикла' as pickup_notes,
        NOW() as created_at
      FROM products p
      WHERE p.status = 'active'
      LIMIT 1
      RETURNING id, status, contract_type
    `);
    
    if (testResult.rows.length > 0) {
      const booking = testResult.rows[0];
      console.log(`✅ Создано тестовое бронирование #${booking.id} со статусом "${booking.status}" и типом договора "${booking.contract_type}"`);
    } else {
      console.log('⚠️ Не удалось создать тестовое бронирование (возможно, нет активных товаров или клиентов)');
    }
    
  } catch (error) {
    console.error('❌ Ошибка создания тестовых данных:', error);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Проверяем структуру после миграции (с отдельным пулом)
async function verifyMigrationWithPool(poolInstance) {
  console.log('🔍 Проверяем результаты миграции...');
  
  let client;
  try {
    client = await poolInstance.connect();
    
    // Проверяем новые типы
    const typesResult = await client.query(`
      SELECT typname FROM pg_type 
      WHERE typname IN ('booking_status', 'contract_type')
      ORDER BY typname
    `);
    
    console.log('📊 Найденные типы:', typesResult.rows.map(r => r.typname));
    
    // Проверяем новые поля в таблице bookings
    const columnsResult = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
      AND column_name IN ('contract_type', 'client_signed_at', 'seller_signed_at', 'client_contract_data', 'seller_contract_data', 'item_transferred_at', 'item_returned_at')
      ORDER BY column_name
    `);
    
    console.log('📊 Новые поля в таблице bookings:');
    columnsResult.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type}`);
    });
    
    // Проверяем триггер
    const triggerResult = await client.query(`
      SELECT trigger_name FROM information_schema.triggers 
      WHERE trigger_name = 'booking_lifecycle_notification_trigger'
    `);
    
    if (triggerResult.rows.length > 0) {
      console.log('✅ Триггер уведомлений создан');
    } else {
      console.log('⚠️ Триггер уведомлений не найден');
    }
    
  } catch (error) {
    console.error('❌ Ошибка проверки миграции:', error);
  } finally {
    if (client) {
      client.release();
    }
  }
}

// Функция для создания тестовых данных (с отдельным пулом)
async function createTestDataWithPool(poolInstance) {
  console.log('📝 Создаем тестовые данные для демонстрации...');
  
  let client;
  try {
    client = await poolInstance.connect();
    
    // Создаем тестовый черновик бронирования
    const testResult = await client.query(`
      INSERT INTO bookings (
        product_id, client_id, seller_id,
        start_date, end_date, total_days,
        daily_rate, total_amount, deposit_amount,
        status, contract_type, pickup_notes,
        created_at
      )
      SELECT 
        p.id as product_id,
        (SELECT id FROM users WHERE role = 'client' LIMIT 1) as client_id,
        p.seller_id,
        CURRENT_DATE + INTERVAL '7 days' as start_date,
        CURRENT_DATE + INTERVAL '10 days' as end_date,
        3 as total_days,
        p.price_per_day,
        p.price_per_day * 3 as total_amount,
        COALESCE(p.deposit_amount, 0) as deposit_amount,
        'draft' as status,
        'pickup' as contract_type,
        'Тестовое бронирование для демонстрации нового жизненного цикла' as pickup_notes,
        NOW() as created_at
      FROM products p
      WHERE p.status = 'active'
      LIMIT 1
      RETURNING id, status, contract_type
    `);
    
    if (testResult.rows.length > 0) {
      const booking = testResult.rows[0];
      console.log(`✅ Создано тестовое бронирование #${booking.id} со статусом "${booking.status}" и типом договора "${booking.contract_type}"`);
    } else {
      console.log('⚠️ Не удалось создать тестовое бронирование (возможно, нет активных товаров или клиентов)');
    }
    
  } catch (error) {
    console.error('❌ Ошибка создания тестовых данных:', error);
  } finally {
    if (client) {
      client.release();
    }
  }
}

// Основная функция
async function main() {
  console.log('🎯 МИГРАЦИЯ: Новый жизненный цикл бронирования');
  console.log('===============================================');
  
  try {
    await applyMigration();
    
    // Создаем новый пул для проверки
    const verifyPool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'arenda_platform',
      password: process.env.DB_PASSWORD || 'admin',
      port: process.env.DB_PORT || 5433,
    });
    
    await verifyMigrationWithPool(verifyPool);
    await verifyPool.end();
    
    // Спрашиваем, нужно ли создать тестовые данные
    if (process.argv.includes('--test-data')) {
      const testPool = new Pool({
        user: process.env.DB_USER || 'postgres',
        host: process.env.DB_HOST || 'localhost',
        database: process.env.DB_NAME || 'arenda_platform',
        password: process.env.DB_PASSWORD || 'admin',
        port: process.env.DB_PORT || 5433,
      });
      await createTestDataWithPool(testPool);
      await testPool.end();
    }
    
    console.log('');
    console.log('🎉 Миграция завершена успешно!');
    console.log('');
    console.log('📋 Что изменилось:');
    console.log('1. Новые статусы: draft → pending → confirmed → in_progress → completed');
    console.log('2. Двухэтапная подпись договоров (клиент → продавец)');
    console.log('3. Отдельные типы договоров (доставка/самовывоз)');
    console.log('4. Автоматические уведомления для каждого этапа');
    console.log('5. Отслеживание времени передачи и возврата товара');
    console.log('');
    console.log('🚀 Следующие шаги:');
    console.log('1. Обновите фронтенд для работы с новыми API endpoints');
    console.log('2. Протестируйте новый жизненный цикл');
    console.log('3. Настройте email-уведомления');
    console.log('');
    
  } catch (error) {
    console.error('❌ Ошибка выполнения миграции:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Запускаем если это основной модуль
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { applyMigration, verifyMigration, createTestData };
