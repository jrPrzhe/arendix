const { query } = require('./api/src/config/database');

async function checkSellerProducts() {
  try {
    console.log('🔍 Проверяем товары пользователя topbloggirs@gmail.com...\n');
    
    const SELLER_ID = '92896506-1201-4518-8b43-e566132bb080';
    
    // Получаем общую информацию
    const countResult = await query('SELECT COUNT(*) as count FROM products WHERE seller_id = $1', [SELLER_ID]);
    console.log(`📊 Общее количество товаров: ${countResult.rows[0].count}`);
    
    // Группируем по категориям
    const categoriesResult = await query(`
      SELECT c.name as category_name, COUNT(p.id) as product_count
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.seller_id = $1
      GROUP BY c.name
      ORDER BY c.name
    `, [SELLER_ID]);
    
    console.log('\n📂 Распределение по категориям:');
    let totalProducts = 0;
    categoriesResult.rows.forEach((cat) => {
      console.log(`   ${cat.category_name}: ${cat.product_count} товаров`);
      totalProducts += parseInt(cat.product_count);
    });
    
    // Показываем все товары
    const productsResult = await query(`
      SELECT p.title, p.price_per_day, p.quantity, c.name as category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.seller_id = $1
      ORDER BY c.name, p.title
    `, [SELLER_ID]);
    
    console.log('\n🛍️  Список всех товаров:');
    productsResult.rows.forEach((product, i) => {
      console.log(`${i + 1}. ${product.title}`);
      console.log(`   Категория: ${product.category_name}`);
      console.log(`   Цена: ${product.price_per_day}₽/день`);
      console.log(`   Количество: ${product.quantity} шт.`);
      console.log('');
    });
    
    console.log(`✅ Итого товаров: ${totalProducts}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

checkSellerProducts();

