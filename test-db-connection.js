const { query } = require('./api/src/config/database');

async function testDatabaseConnection() {
  console.log('🧪 Тестирование подключения к базе данных...\n');

  try {
    // Тест 1: Проверка подключения
    console.log('1️⃣ Проверяю подключение к базе данных...');
    const connectionTest = await query('SELECT NOW() as current_time');
    console.log('✅ Подключение к базе данных успешно');
    console.log(`   Текущее время: ${connectionTest.rows[0].current_time}`);

    // Тест 2: Проверка таблицы users
    console.log('\n2️⃣ Проверяю таблицу users...');
    const usersTest = await query('SELECT COUNT(*) as count FROM users');
    console.log(`✅ Таблица users доступна, записей: ${usersTest.rows[0].count}`);

    // Тест 3: Проверка продавцов
    console.log('\n3️⃣ Проверяю продавцов...');
    const sellersTest = await query('SELECT COUNT(*) as count FROM users WHERE role = \'seller\'');
    console.log(`✅ Продавцов в системе: ${sellersTest.rows[0].count}`);

    // Тест 4: Проверка таблицы categories
    console.log('\n4️⃣ Проверяю таблицу categories...');
    const categoriesTest = await query('SELECT COUNT(*) as count FROM categories');
    console.log(`✅ Таблица categories доступна, записей: ${categoriesTest.rows[0].count}`);

    // Тест 5: Проверка таблицы products
    console.log('\n5️⃣ Проверяю таблицу products...');
    const productsTest = await query('SELECT COUNT(*) as count FROM products');
    console.log(`✅ Таблица products доступна, записей: ${productsTest.rows[0].count}`);

    // Тест 6: Проверка таблицы reviews
    console.log('\n6️⃣ Проверяю таблицу reviews...');
    const reviewsTest = await query('SELECT COUNT(*) as count FROM reviews');
    console.log(`✅ Таблица reviews доступна, записей: ${reviewsTest.rows[0].count}`);

    // Тест 7: Проверка таблицы product_views
    console.log('\n7️⃣ Проверяю таблицу product_views...');
    const viewsTest = await query('SELECT COUNT(*) as count FROM product_views');
    console.log(`✅ Таблица product_views доступна, записей: ${viewsTest.rows[0].count}`);

    // Тест 8: Проверка таблицы bookings
    console.log('\n8️⃣ Проверяю таблицу bookings...');
    const bookingsTest = await query('SELECT COUNT(*) as count FROM bookings');
    console.log(`✅ Таблица bookings доступна, записей: ${bookingsTest.rows[0].count}`);

    // Тест 9: Проверка таблицы product_images
    console.log('\n9️⃣ Проверяю таблицу product_images...');
    const imagesTest = await query('SELECT COUNT(*) as count FROM product_images');
    console.log(`✅ Таблица product_images доступна, записей: ${imagesTest.rows[0].count}`);

    console.log('\n🎉 Все тесты базы данных прошли успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования базы данных:', error.message);
    console.error('Детали ошибки:', error);
  }
}

// Запуск тестов
testDatabaseConnection();
