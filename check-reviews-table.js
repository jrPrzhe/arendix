const { query } = require('./api/src/config/database');

async function checkReviewsTable() {
  try {
    console.log('🔍 Проверка структуры таблицы reviews...\n');
    
    // Проверяем структуру таблицы reviews
    const tableInfo = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'reviews'
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Структура таблицы reviews:');
    tableInfo.rows.forEach(column => {
      console.log(`- ${column.column_name}: ${column.data_type} (nullable: ${column.is_nullable})`);
    });
    
    // Проверяем данные в таблице reviews
    const reviewsData = await query(`
      SELECT * FROM reviews LIMIT 3
    `);
    
    console.log('\n📋 Данные в таблице reviews:');
    console.log('Количество записей:', reviewsData.rows.length);
    
    if (reviewsData.rows.length > 0) {
      console.log('Пример записи:', reviewsData.rows[0]);
    }
    
    // Проверяем, есть ли отзывы для конкретного продавца
    const sellerId = 'a1a1bc22-e1c8-4269-b6d9-adbf03118afb';
    const sellerReviews = await query(`
      SELECT * FROM reviews WHERE reviewed_id = $1
    `, [sellerId]);
    
    console.log(`\n🎯 Отзывы для продавца ${sellerId}:`);
    console.log('Количество отзывов:', sellerReviews.rows.length);
    
    if (sellerReviews.rows.length > 0) {
      console.log('Пример отзыва:', sellerReviews.rows[0]);
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    process.exit(0);
  }
}

checkReviewsTable();













