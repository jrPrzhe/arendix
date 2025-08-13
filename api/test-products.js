const { query } = require('./src/config/database');

async function checkProducts() {
  try {
    console.log('🔍 Проверка товаров в базе данных...');
    
    const result = await query(`
      SELECT p.id, p.title, p.price_per_day, p.status, 
             u.email as seller_email, u.first_name, u.last_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.status = 'active'
      ORDER BY p.created_at DESC
      LIMIT 10
    `);

    console.log('✅ Найдено товаров:', result.rows.length);
    
    if (result.rows.length > 0) {
      console.log('\n📋 Список товаров:');
      result.rows.forEach((product, index) => {
        console.log(`${index + 1}. ${product.title} (ID: ${product.id})`);
        console.log(`   Цена: ${product.price_per_day} ₽/день`);
        console.log(`   Продавец: ${product.seller_email} (${product.first_name} ${product.last_name})`);
        console.log('');
      });
    } else {
      console.log('❌ Товары не найдены');
    }

  } catch (error) {
    console.error('❌ Ошибка при проверке товаров:', error);
  }
}

checkProducts().catch(console.error); 