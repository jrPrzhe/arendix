const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Загружаем переменные окружения
require('dotenv').config();

// Конфигурация базы данных
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function applyMigrations() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Начинаем применение миграций системы просмотров...');
    
    // Применяем основную миграцию системы просмотров
    console.log('📊 Применяем миграцию системы просмотров...');
    const viewsMigration = fs.readFileSync(
      path.join(__dirname, '..', 'database', 'migrations', 'add_views_system.sql'), 
      'utf8'
    );
    
    await client.query(viewsMigration);
    console.log('✅ Миграция системы просмотров применена успешно');
    
    // Применяем миграцию заблокированных IP
    console.log('🚫 Применяем миграцию заблокированных IP...');
    const blockedIPsMigration = fs.readFileSync(
      path.join(__dirname, '..', 'database', 'migrations', 'add_blocked_ips_table.sql'), 
      'utf8'
    );
    
    await client.query(blockedIPsMigration);
    console.log('✅ Миграция заблокированных IP применена успешно');
    
    // Проверяем созданные таблицы
    console.log('🔍 Проверяем созданные таблицы...');
    
    const tables = [
      'product_views',
      'seller_views', 
      'view_analytics',
      'blocked_ips'
    ];
    
    for (const table of tables) {
      const result = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `, [table]);
      
      if (result.rows[0].exists) {
        console.log(`✅ Таблица ${table} создана успешно`);
      } else {
        console.log(`❌ Таблица ${table} не найдена`);
      }
    }
    
    // Проверяем созданные функции
    console.log('🔍 Проверяем созданные функции...');
    
    const functions = [
      'add_product_view_safe',
      'add_seller_view_safe',
      'get_product_views_stats',
      'get_seller_views_stats',
      'is_ip_blocked',
      'auto_block_suspicious_ip',
      'get_blocked_ips_stats',
      'unblock_ip'
    ];
    
    for (const func of functions) {
      const result = await client.query(`
        SELECT EXISTS (
          SELECT FROM pg_proc 
          WHERE proname = $1
        );
      `, [func]);
      
      if (result.rows[0].exists) {
        console.log(`✅ Функция ${func} создана успешно`);
      } else {
        console.log(`❌ Функция ${func} не найдена`);
      }
    }
    
    // Проверяем триггеры
    console.log('🔍 Проверяем созданные триггеры...');
    
    const triggers = [
      'trigger_update_product_views_count',
      'trigger_update_blocked_ips_updated_at'
    ];
    
    for (const trigger of triggers) {
      const result = await client.query(`
        SELECT EXISTS (
          SELECT FROM pg_trigger 
          WHERE tgname = $1
        );
      `, [trigger]);
      
      if (result.rows[0].exists) {
        console.log(`✅ Триггер ${trigger} создан успешно`);
      } else {
        console.log(`❌ Триггер ${trigger} не найден`);
      }
    }
    
    // Создаем тестовые данные для проверки
    console.log('🧪 Создаем тестовые данные...');
    
    try {
      // Проверяем, есть ли тестовый товар
      const testProduct = await client.query(`
        SELECT id FROM products LIMIT 1
      `);
      
      if (testProduct.rows.length > 0) {
        const productId = testProduct.rows[0].id;
        
        // Добавляем тестовый просмотр
        await client.query(`
          SELECT add_product_view_safe($1, '127.0.0.1'::inet, 'Test User Agent', 'test-session')
        `, [productId]);
        
        console.log('✅ Тестовый просмотр товара добавлен');
        
        // Проверяем статистику
        const stats = await client.query(`
          SELECT * FROM get_product_views_stats($1)
        `, [productId]);
        
        console.log('📊 Статистика просмотров товара:', stats.rows[0]);
      }
      
      // Проверяем, есть ли тестовый продавец
      const testSeller = await client.query(`
        SELECT id FROM users WHERE role = 'seller' LIMIT 1
      `);
      
      if (testSeller.rows.length > 0) {
        const sellerId = testSeller.rows[0].id;
        
        // Добавляем тестовый просмотр
        await client.query(`
          SELECT add_seller_view_safe($1, '127.0.0.1'::inet, 'Test User Agent', 'test-session')
        `, [sellerId]);
        
        console.log('✅ Тестовый просмотр магазина добавлен');
        
        // Проверяем статистику
        const stats = await client.query(`
          SELECT * FROM get_seller_views_stats($1)
        `, [sellerId]);
        
        console.log('📊 Статистика просмотров магазина:', stats.rows[0]);
      }
      
    } catch (error) {
      console.log('⚠️ Ошибка при создании тестовых данных:', error.message);
    }
    
    console.log('\n🎉 Все миграции системы просмотров применены успешно!');
    console.log('\n📋 Что было создано:');
    console.log('   • Таблицы: product_views, seller_views, view_analytics, blocked_ips');
    console.log('   • Функции для безопасного добавления просмотров');
    console.log('   • Функции для получения статистики');
    console.log('   • Функции для блокировки подозрительных IP');
    console.log('   • Триггеры для автоматического обновления счетчиков');
    console.log('   • Индексы для оптимизации запросов');
    
    console.log('\n🔒 Защита от накрутки:');
    console.log('   • Лимит: 20 просмотров товаров в час с одного IP');
    console.log('   • Лимит: 10 просмотров магазинов в час с одного IP');
    console.log('   • Автоматическое выявление подозрительной активности');
    console.log('   • Возможность блокировки подозрительных IP');
    
    console.log('\n🚀 API endpoints:');
    console.log('   • POST /api/views/products/:id/view - добавить просмотр товара');
    console.log('   • POST /api/views/sellers/:id/view - добавить просмотр магазина');
    console.log('   • GET /api/views/products/:id/views/stats - статистика товара');
    console.log('   • GET /api/views/sellers/:id/views/stats - статистика магазина');
    console.log('   • GET /api/views/top/products - топ товаров по просмотрам');
    console.log('   • GET /api/views/top/sellers - топ магазинов по просмотрам');
    
  } catch (error) {
    console.error('❌ Ошибка при применении миграций:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Запускаем миграции
applyMigrations()
  .then(() => {
    console.log('\n✅ Миграции завершены успешно');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Ошибка при выполнении миграций:', error);
    process.exit(1);
  });
