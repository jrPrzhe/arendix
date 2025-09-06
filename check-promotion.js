const { query } = require('./api/src/config/database');

async function checkPromotion() {
  try {
    console.log('🔍 Проверка акции в базе данных...');
    
    const promotionId = '75fcb5f6-d209-4e45-b29a-eab97b0a8990';
    
    // Проверяем акцию
    const promotion = await query('SELECT * FROM promotions WHERE id = $1', [promotionId]);
    
    if (promotion.rows.length === 0) {
      console.log('❌ Акция не найдена');
      return;
    }
    
    console.log('✅ Акция найдена:', promotion.rows[0]);
    
    // Проверяем элементы акции
    const items = await query(`
      SELECT pi.product_id, p.title, p.price_per_day,
             (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY sort_order LIMIT 1) as primary_image
      FROM promotion_items pi
      JOIN products p ON p.id = pi.product_id
      WHERE pi.promotion_id = $1
      ORDER BY pi.sort_order
    `, [promotionId]);
    
    console.log('📦 Элементы акции:', items.rows);
    
    // Проверяем структуру таблицы products
    const productColumns = await query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'products' 
      AND column_name IN ('primary_image', 'image_url')
      ORDER BY column_name
    `);
    
    console.log('🔧 Структура таблицы products:', productColumns.rows);
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

checkPromotion();
