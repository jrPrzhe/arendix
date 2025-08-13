const { query } = require('./src/config/database');

async function checkTables() {
  try {
    console.log('🔍 Проверка существования таблиц...\n');

    // Проверяем существование таблицы product_images
    console.log('1️⃣ Проверка таблицы product_images...');
    try {
      const imagesResult = await query(`
        SELECT COUNT(*) as count
        FROM product_images
      `);
      console.log('✅ Таблица product_images существует, записей:', imagesResult.rows[0].count);
    } catch (error) {
      console.log('❌ Таблица product_images не существует:', error.message);
    }

    // Проверяем существование таблицы reviews
    console.log('\n2️⃣ Проверка таблицы reviews...');
    try {
      const reviewsResult = await query(`
        SELECT COUNT(*) as count
        FROM reviews
      `);
      console.log('✅ Таблица reviews существует, записей:', reviewsResult.rows[0].count);
    } catch (error) {
      console.log('❌ Таблица reviews не существует:', error.message);
    }

    // Проверяем конкретный товар без дополнительных запросов
    console.log('\n3️⃣ Проверка получения товара без дополнительных запросов...');
    try {
      const productResult = await query(`
        SELECT 
          p.id,
          p.title,
          p.description,
          p.price_per_day,
          p.pickup_address,
          p.deposit_amount,
          p.min_rental_days,
          p.status,
          p.created_at,
          p.updated_at,
          c.name as category_name,
          c.id as category_id,
          u.id as seller_id,
          u.first_name,
          u.last_name,
          u.email as seller_email,
          u.phone as seller_phone
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN users u ON p.seller_id = u.id
        WHERE p.id = $1 AND p.status = 'active'
      `, ['04398ead-70c5-4d43-a18d-51db127c8020']);

      console.log('✅ Основной запрос товара выполнен успешно');
      console.log('Найдено товаров:', productResult.rows.length);
      if (productResult.rows.length > 0) {
        console.log('Товар:', productResult.rows[0].title);
      }
    } catch (error) {
      console.log('❌ Ошибка основного запроса товара:', error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error);
  }
}

checkTables(); 