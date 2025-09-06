const { Pool } = require('pg');

// Используем те же настройки, что и в проекте
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'arenda_platform',
  password: process.env.DB_PASSWORD || 'admin',
  port: process.env.DB_PORT || 5433,
  connectionTimeoutMillis: 3000,
});

async function testConnection() {
  console.log('🔌 Тестирование подключения к PostgreSQL...');
  console.log('📋 Параметры подключения:');
  console.log(`   Host: ${process.env.DB_HOST || 'localhost'}`);
  console.log(`   Port: ${process.env.DB_PORT || 5433}`);
  console.log(`   Database: ${process.env.DB_NAME || 'arenda_platform'}`);
  console.log(`   User: ${process.env.DB_USER || 'postgres'}`);
  console.log('');

  try {
    const client = await pool.connect();
    
    // Тест простого запроса
    const result = await client.query('SELECT NOW() as current_time, version() as db_version');
    console.log('✅ Подключение успешно!');
    console.log(`⏰ Время сервера: ${result.rows[0].current_time}`);
    console.log(`🗄️ Версия PostgreSQL: ${result.rows[0].db_version.split(' ')[0]}`);
    
    // Проверяем существование базы данных и таблиц
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'products', 'reviews')
      ORDER BY table_name
    `);
    
    console.log('');
    console.log('📊 Найденные таблицы:');
    if (tablesResult.rows.length > 0) {
      tablesResult.rows.forEach(row => {
        console.log(`   ✓ ${row.table_name}`);
      });
    } else {
      console.log('   ⚠️ Основные таблицы не найдены');
    }
    
    // Проверяем функцию safe_delete_product
    const functionResult = await client.query(`
      SELECT EXISTS(
        SELECT 1 FROM pg_proc 
        WHERE proname = 'safe_delete_product'
      ) as exists
    `);
    
    console.log('');
    if (functionResult.rows[0].exists) {
      console.log('✅ Функция safe_delete_product уже существует');
    } else {
      console.log('⚠️ Функция safe_delete_product не найдена - нужно применить миграцию');
    }
    
    client.release();
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка подключения:', error.message);
    console.log('');
    console.log('💡 Возможные причины:');
    console.log('1. PostgreSQL не запущен');
    console.log('2. Неверные параметры подключения (порт, пароль)');
    console.log('3. База данных "arenda_platform" не существует');
    console.log('4. Проблемы с правами доступа');
    
    return false;
  } finally {
    await pool.end();
  }
}

testConnection()
  .then(success => {
    if (success) {
      console.log('');
      console.log('🎉 Тест подключения завершен успешно!');
      console.log('📋 Теперь можно запустить: node simple-product-deletion-fix.js');
    } else {
      console.log('');
      console.log('❌ Проблемы с подключением к БД');
    }
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ Критическая ошибка:', error);
    process.exit(1);
  });