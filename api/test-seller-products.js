const { query } = require('./src/config/database');

async function testSellerProducts() {
  try {
    console.log('🔍 Тестирование API товаров продавца...');
    
    // Проверяем подключение к базе данных
    console.log('📡 Проверка подключения к базе данных...');
    const connectionTest = await query('SELECT NOW() as current_time');
    console.log('✅ Подключение к БД успешно:', connectionTest.rows[0]);
    
    // Проверяем наличие таблиц
    console.log('\n📋 Проверка структуры таблиц...');
    const tablesCheck = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('products', 'product_images', 'categories', 'users')
      ORDER BY table_name
    `);
    console.log('✅ Найдены таблицы:', tablesCheck.rows.map(r => r.table_name));
    
    // Проверяем наличие товаров
    console.log('\n🛍️ Проверка товаров в базе...');
    const productsCount = await query('SELECT COUNT(*) as count FROM products');
    console.log('📊 Общее количество товаров:', productsCount.rows[0].count);
    
    // Проверяем наличие продавцов
    console.log('\n👥 Проверка продавцов...');
    const sellersCount = await query("SELECT COUNT(*) as count FROM users WHERE role = 'seller'");
    console.log('👤 Количество продавцов:', sellersCount.rows[0].count);
    
    // Проверяем структуру таблицы product_images
    console.log('\n🖼️ Проверка структуры таблицы product_images...');
    const imageColumns = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'product_images'
      ORDER BY ordinal_position
    `);
    console.log('📋 Колонки product_images:');
    imageColumns.rows.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });
    
    // Проверяем наличие изображений
    console.log('\n🖼️ Проверка изображений товаров...');
    const imagesCount = await query('SELECT COUNT(*) as count FROM product_images');
    console.log('📸 Общее количество изображений:', imagesCount.rows[0].count);
    
    // Проверяем категории
    console.log('\n🏷️ Проверка категорий...');
    const categoriesCount = await query('SELECT COUNT(*) as count FROM categories');
    console.log('🏷️ Количество категорий:', categoriesCount.rows[0].count);
    
    // Тестируем запрос товаров (без аутентификации)
    console.log('\n🧪 Тестирование запроса товаров...');
    try {
      const testQuery = await query(`
        SELECT 
          p.id,
          p.title,
          p.description,
          p.price_per_day,
          p.status,
          p.created_at,
          p.updated_at,
          p.category_id,
          c.name as category_name,
          (
            SELECT json_agg(
              json_build_object(
                'id', pi.id,
                'image_url', pi.image_url,
                'is_main', pi.is_primary,
                'display_order', pi.sort_order
              ) ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.created_at ASC
            )
            FROM product_images pi 
            WHERE pi.product_id = p.id
          ) as images,
          (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LIMIT 5
      `);
      console.log('✅ Запрос товаров выполнен успешно');
      console.log('📊 Найдено товаров:', testQuery.rows.length);
      
      if (testQuery.rows.length > 0) {
        console.log('📝 Пример товара:', {
          id: testQuery.rows[0].id,
          title: testQuery.rows[0].title,
          category: testQuery.rows[0].category_name,
          images_count: testQuery.rows[0].images_count
        });
      }
    } catch (queryError) {
      console.error('❌ Ошибка в тестовом запросе:', queryError.message);
      console.error('🔍 Детали ошибки:', queryError);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    process.exit(0);
  }
}

testSellerProducts(); 