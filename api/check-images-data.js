const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda',
  password: 'admin',
  port: 5432,
});

async function checkImagesData() {
  try {
    console.log('🔍 Проверка данных изображений...\n');
    
    // 1. Проверяем количество записей
    const count = await pool.query('SELECT COUNT(*) FROM product_images;');
    console.log(`📊 Количество изображений в базе: ${count.rows[0].count}`);
    
    if (parseInt(count.rows[0].count) === 0) {
      console.log('❌ Таблица product_images пуста! Это причина проблемы.');
      console.log('💡 Нужно добавить изображения в базу данных.');
      return;
    }
    
    // 2. Показываем примеры записей
    const sample = await pool.query('SELECT * FROM product_images LIMIT 3;');
    console.log('\n📋 Примеры записей:');
    sample.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ID: ${row.id}`);
      console.log(`      Product ID: ${row.product_id}`);
      console.log(`      Image URL: ${row.image_url || 'NULL'}`);
      console.log(`      Is Primary: ${row.is_primary}`);
      console.log(`      Created: ${row.created_at}`);
      console.log('');
    });
    
    // 3. Проверяем товары с изображениями
    const productsWithImages = await pool.query(`
      SELECT 
        p.id,
        p.title,
        COUNT(pi.id) as images_count
      FROM products p
      LEFT JOIN product_images pi ON p.id = pi.product_id
      GROUP BY p.id, p.title
      HAVING COUNT(pi.id) > 0
      ORDER BY images_count DESC
      LIMIT 5;
    `);
    
    console.log('📋 Товары с изображениями:');
    productsWithImages.rows.forEach(row => {
      console.log(`   - ${row.title}: ${row.images_count} фото`);
    });
    
    console.log('\n✅ Проверка завершена');
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkImagesData();
