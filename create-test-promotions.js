const { query } = require('./api/src/config/database');

async function createTestPromotions() {
  try {
    console.log('🔄 Создание тестовых акций...');
    
    // Получаем первого продавца
    const seller = await query(`
      SELECT id, email FROM users WHERE role = 'seller' LIMIT 1
    `);
    
    if (seller.rows.length === 0) {
      console.log('❌ Нет продавцов в системе');
      return;
    }
    
    const sellerId = seller.rows[0].id;
    console.log('👤 Продавец:', seller.rows[0].email);
    
    // Получаем несколько товаров продавца
    const products = await query(`
      SELECT id FROM products WHERE seller_id = $1 LIMIT 3
    `, [sellerId]);
    
    if (products.rows.length === 0) {
      console.log('❌ У продавца нет товаров');
      return;
    }
    
    console.log('📦 Товаров найдено:', products.rows.length);
    
    // Создаем тестовую акцию
    const promotion = await query(`
      INSERT INTO promotions (
        seller_id, title, description, price, status, 
        starts_at, ends_at, featured, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING id, title
    `, [
      sellerId,
      'Тестовая акция "Летний набор"',
      'Отличное предложение для летнего сезона',
      1500.00,
      'published',
      new Date(),
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 дней
      false
    ]);
    
    console.log('✅ Акция создана:', promotion.rows[0]);
    
    // Добавляем товары в акцию
    for (let i = 0; i < Math.min(products.rows.length, 2); i++) {
      await query(`
        INSERT INTO promotion_items (promotion_id, product_id, sort_order)
        VALUES ($1, $2, $3)
      `, [promotion.rows[0].id, products.rows[i].id, i]);
    }
    
    console.log('✅ Товары добавлены в акцию');
    
  } catch (error) {
    console.error('❌ Ошибка создания акций:', error);
  } finally {
    process.exit(0);
  }
}

createTestPromotions();


