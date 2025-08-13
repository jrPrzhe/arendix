const { query } = require('./src/config/database');

async function checkProductStatus() {
  try {
    console.log('🔍 Проверка статусов товаров...\n');

    // Проверяем все товары и их статусы
    console.log('1️⃣ Все товары в базе данных:');
    const allProducts = await query(`
      SELECT id, title, status, seller_id, category_id
      FROM products 
      ORDER BY created_at DESC
    `);
    
    allProducts.rows.forEach((product, index) => {
      console.log(`  ${index + 1}. ${product.title} - статус: ${product.status}`);
    });

    // Проверяем товары со статусом 'active'
    console.log('\n2️⃣ Товары со статусом "active":');
    const activeProducts = await query(`
      SELECT id, title, status
      FROM products 
      WHERE status = 'active'
    `);
    
    activeProducts.rows.forEach((product, index) => {
      console.log(`  ${index + 1}. ${product.title} - статус: ${product.status}`);
    });

    // Проверяем все возможные статусы
    console.log('\n3️⃣ Все возможные статусы товаров:');
    const statuses = await query(`
      SELECT DISTINCT status, COUNT(*) as count
      FROM products 
      GROUP BY status
    `);
    
    statuses.rows.forEach(status => {
      console.log(`  - ${status.status}: ${status.count} товаров`);
    });

    // Проверяем структуру таблицы products
    console.log('\n4️⃣ Структура таблицы products:');
    const structure = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'products' AND column_name = 'status'
      ORDER BY ordinal_position
    `);
    
    structure.rows.forEach(row => {
      console.log(`  - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });

  } catch (error) {
    console.error('❌ Ошибка при проверке статусов товаров:', error);
  }
}

checkProductStatus(); 