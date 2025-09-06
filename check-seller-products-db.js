const { Pool } = require('pg');

// Конфигурация базы данных
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda_db',
  password: 'postgres',
  port: 5432,
});

async function checkSellerProducts() {
  try {
    console.log('🔍 Проверка товаров продавца в базе данных...\n');
    
    // 1. Проверяем пользователя-продавца
    console.log('1. Поиск пользователя-продавца...');
    const sellerResult = await pool.query(`
      SELECT id, email, first_name, last_name, role, status 
      FROM users 
      WHERE email = 'topbloggirs@gmail.com'
    `);
    
    if (sellerResult.rows.length === 0) {
      console.log('❌ Пользователь не найден');
      return;
    }
    
    const seller = sellerResult.rows[0];
    console.log('✅ Пользователь найден:', {
      id: seller.id,
      email: seller.email,
      name: `${seller.first_name} ${seller.last_name}`,
      role: seller.role,
      status: seller.status
    });
    
    // 2. Проверяем товары этого продавца
    console.log('\n2. Поиск товаров продавца...');
    const productsResult = await pool.query(`
      SELECT 
        id, 
        title, 
        status, 
        created_at,
        show_in_store,
        category_id
      FROM products 
      WHERE seller_id = $1
      ORDER BY created_at DESC
    `, [seller.id]);
    
    console.log(`📦 Найдено товаров: ${productsResult.rows.length}`);
    
    if (productsResult.rows.length > 0) {
      console.log('📋 Товары:');
      productsResult.rows.forEach((product, index) => {
        console.log(`   ${index + 1}. ${product.title} (ID: ${product.id})`);
        console.log(`      Статус: ${product.status}, Видим в магазине: ${product.show_in_store}`);
        console.log(`      Создан: ${product.created_at}`);
        console.log(`      Категория ID: ${product.category_id}`);
        console.log('');
      });
    } else {
      console.log('⚠️ Товары не найдены');
      
      // 3. Проверяем, есть ли товары вообще в системе
      console.log('\n3. Проверка общего количества товаров...');
      const totalProductsResult = await pool.query(`
        SELECT COUNT(*) as total FROM products
      `);
      console.log(`📊 Всего товаров в системе: ${totalProductsResult.rows[0].total}`);
      
      // 4. Проверяем структуру таблицы products
      console.log('\n4. Проверка структуры таблицы products...');
      const tableStructureResult = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'products'
        ORDER BY ordinal_position
      `);
      
      console.log('🏗️ Структура таблицы products:');
      tableStructureResult.rows.forEach(col => {
        console.log(`   ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
      });
    }
    
    // 5. Проверяем категории
    console.log('\n5. Проверка категорий...');
    const categoriesResult = await pool.query(`
      SELECT id, name, status FROM categories ORDER BY id
    `);
    
    console.log(`📂 Найдено категорий: ${categoriesResult.rows.length}`);
    if (categoriesResult.rows.length > 0) {
      console.log('📋 Категории:');
      categoriesResult.rows.forEach(cat => {
        console.log(`   ${cat.id}. ${cat.name} (статус: ${cat.status})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkSellerProducts().catch(console.error);

