const { Pool } = require('pg');

// Конфигурация базы данных (используем те же параметры, что и в API)
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda_platform', // Используем правильное имя БД из логов API
  password: 'admin', // Используем правильный пароль из конфигурации API
  port: 5433, // Используем правильный порт из логов API
});

async function checkUsers() {
  try {
    console.log('🔍 Проверка пользователей в базе данных...\n');
    
    // 1. Проверяем подключение
    console.log('1. Проверка подключения к БД...');
    const connectionResult = await pool.query('SELECT NOW() as current_time');
    console.log('✅ Подключение успешно:', connectionResult.rows[0]);
    
    // 2. Проверяем структуру таблицы users
    console.log('\n2. Проверка структуры таблицы users...');
    const tableStructureResult = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);
    
    console.log('🏗️ Структура таблицы users:');
    tableStructureResult.rows.forEach(col => {
      console.log(`   ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });
    
    // 3. Проверяем всех пользователей
    console.log('\n3. Список всех пользователей:');
    const usersResult = await pool.query(`
      SELECT 
        id, 
        email, 
        first_name, 
        last_name, 
        role, 
        status,
        email_verified,
        created_at
      FROM users 
      ORDER BY created_at DESC
    `);
    
    console.log(`👥 Найдено пользователей: ${usersResult.rows.length}`);
    
    if (usersResult.rows.length > 0) {
      usersResult.rows.forEach((user, index) => {
        console.log(`\n   ${index + 1}. ${user.email}`);
        console.log(`      ID: ${user.id}`);
        console.log(`      Имя: ${user.first_name || 'Не указано'} ${user.last_name || 'Не указано'}`);
        console.log(`      Роль: ${user.role}`);
        console.log(`      Статус: ${user.status || 'Не указан'}`);
        console.log(`      Email подтвержден: ${user.email_verified ? 'Да' : 'Нет'}`);
        console.log(`      Создан: ${user.created_at}`);
      });
    }
    
    // 4. Проверяем продавцов отдельно
    console.log('\n4. Продавцы в системе:');
    const sellersResult = await pool.query(`
      SELECT 
        id, 
        email, 
        first_name, 
        last_name, 
        status,
        email_verified
      FROM users 
      WHERE role = 'seller'
      ORDER BY created_at DESC
    `);
    
    console.log(`🏪 Найдено продавцов: ${sellersResult.rows.length}`);
    
    if (sellersResult.rows.length > 0) {
      sellersResult.rows.forEach((seller, index) => {
        console.log(`\n   ${index + 1}. ${seller.email}`);
        console.log(`      ID: ${seller.id}`);
        console.log(`      Имя: ${seller.first_name || 'Не указано'} ${seller.last_name || 'Не указано'}`);
        console.log(`      Статус: ${seller.status || 'Не указан'}`);
        console.log(`      Email подтвержден: ${seller.email_verified ? 'Да' : 'Нет'}`);
      });
    }
    
    // 5. Проверяем товары
    console.log('\n5. Проверка товаров:');
    const productsResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive
      FROM products
    `);
    
    const products = productsResult.rows[0];
    console.log(`📦 Всего товаров: ${products.total}`);
    console.log(`✅ Активных: ${products.active}`);
    console.log(`❌ Неактивных: ${products.inactive}`);
    
    // 6. Проверяем товары по продавцам
    console.log('\n6. Товары по продавцам:');
    const productsBySellerResult = await pool.query(`
      SELECT 
        u.email,
        u.role,
        COUNT(p.id) as products_count,
        COUNT(CASE WHEN p.status = 'active' THEN 1 END) as active_products
      FROM users u
      LEFT JOIN products p ON u.id = p.seller_id
      WHERE u.role = 'seller'
      GROUP BY u.id, u.email, u.role
      ORDER BY products_count DESC
    `);
    
    productsBySellerResult.rows.forEach(row => {
      console.log(`\n   ${row.email} (${row.role}):`);
      console.log(`      Всего товаров: ${row.products_count}`);
      console.log(`      Активных: ${row.active_products}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error('Детали:', error);
  } finally {
    await pool.end();
  }
}

checkUsers().catch(console.error);
