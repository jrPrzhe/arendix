const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/arenda_platform'
});

async function checkAdminStatsDatabase() {
  try {
    console.log('🔍 Проверка базы данных для статистики администратора...');
    
    // Проверяем подключение
    const client = await pool.connect();
    console.log('✅ Подключение к базе данных установлено');
    
    // Проверяем существование таблиц
    const tables = ['users', 'products', 'bookings', 'categories', 'reviews'];
    
    for (const table of tables) {
      try {
        const result = await client.query(`
          SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = $1
          );
        `, [table]);
        
        if (result.rows[0].exists) {
          console.log(`✅ Таблица ${table} существует`);
          
          // Проверяем количество записей
          const countResult = await client.query(`SELECT COUNT(*) FROM ${table}`);
          console.log(`   📊 Записей в таблице ${table}: ${countResult.rows[0].count}`);
          
          // Проверяем структуру таблицы
          const structureResult = await client.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = $1
            ORDER BY ordinal_position;
          `, [table]);
          
          console.log(`   🏗️  Структура таблицы ${table}:`);
          structureResult.rows.forEach(col => {
            console.log(`      - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'YES' ? '(nullable)' : '(not null)'}`);
          });
          
        } else {
          console.log(`❌ Таблица ${table} НЕ существует`);
        }
      } catch (error) {
        console.log(`❌ Ошибка проверки таблицы ${table}:`, error.message);
      }
    }
    
    // Проверяем конкретные запросы для статистики
    console.log('\n🧮 Тестирование запросов статистики...');
    
    try {
      // Тест 1: Подсчет пользователей по ролям
      const usersStats = await client.query(`
        SELECT 
          (SELECT COUNT(*) FROM users WHERE role = 'client') as total_clients,
          (SELECT COUNT(*) FROM users WHERE role = 'seller') as total_sellers,
          (SELECT COUNT(*) FROM users WHERE role = 'admin') as total_admins
      `);
      console.log('✅ Статистика пользователей:', usersStats.rows[0]);
      
      // Тест 2: Подсчет товаров
      const productsStats = await client.query(`
        SELECT 
          COUNT(*) as total_products,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_products
        FROM products
      `);
      console.log('✅ Статистика товаров:', productsStats.rows[0]);
      
      // Тест 3: Подсчет бронирований
      const bookingsStats = await client.query(`
        SELECT COUNT(*) as total_bookings FROM bookings
      `);
      console.log('✅ Статистика бронирований:', bookingsStats.rows[0]);
      
      // Тест 4: Подсчет категорий
      const categoriesStats = await client.query(`
        SELECT COUNT(*) as total_categories FROM categories
      `);
      console.log('✅ Статистика категорий:', categoriesStats.rows[0]);
      
    } catch (error) {
      console.log('❌ Ошибка выполнения запросов статистики:', error.message);
    }
    
    client.release();
    
  } catch (error) {
    console.error('❌ Ошибка проверки базы данных:', error.message);
  } finally {
    await pool.end();
  }
}

checkAdminStatsDatabase();
