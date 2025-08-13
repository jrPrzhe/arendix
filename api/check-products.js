const { query } = require('./src/config/database');

async function checkProducts() {
  try {
    console.log('🔍 Проверка товаров в базе данных...');
    
    // Проверяем общее количество товаров
    const totalProducts = await query('SELECT COUNT(*) as count FROM products');
    console.log(`📦 Всего товаров: ${totalProducts.rows[0].count}`);
    
    // Проверяем товары по статусам
    const productsByStatus = await query(`
      SELECT status, COUNT(*) as count 
      FROM products 
      GROUP BY status
    `);
    
    console.log('📊 Товары по статусам:');
    productsByStatus.rows.forEach(row => {
      console.log(`   - ${row.status}: ${row.count}`);
    });
    
    // Проверяем товары по категориям
    const productsByCategory = await query(`
      SELECT 
        c.name as category_name,
        c.slug as category_slug,
        COUNT(p.id) as total_products,
        COUNT(CASE WHEN p.status = 'active' THEN 1 END) as active_products
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id
      GROUP BY c.id, c.name, c.slug
      ORDER BY c.name
    `);
    
    console.log('\n📋 Товары по категориям:');
    productsByCategory.rows.forEach(row => {
      console.log(`   - ${row.category_name} (${row.category_slug}):`);
      console.log(`     Всего: ${row.total_products}, Активных: ${row.active_products}`);
    });
    
    // Проверяем несколько конкретных товаров
    const sampleProducts = await query(`
      SELECT 
        p.id,
        p.title,
        p.status,
        p.category_id,
        c.name as category_name,
        u.first_name,
        u.last_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.seller_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 10
    `);
    
    console.log('\n🔍 Примеры товаров:');
    sampleProducts.rows.forEach((product, index) => {
      console.log(`${index + 1}. ${product.title}`);
      console.log(`   - Статус: ${product.status}`);
      console.log(`   - Категория: ${product.category_name || 'Не указана'}`);
      console.log(`   - Продавец: ${product.first_name} ${product.last_name}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при проверке товаров:', error);
    process.exit(1);
  }
}

checkProducts(); 