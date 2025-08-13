const { query } = require('./src/config/database');

async function checkProductsStructure() {
  try {
    console.log('🔍 Проверка структуры товаров...\n');

    // Получаем все товары с полной информацией
    const result = await query(`
      SELECT 
        p.id,
        p.title,
        p.description,
        p.price_per_day,
        p.status,
        p.seller_id,
        p.category_id,
        p.created_at,
        u.first_name as seller_first_name,
        u.last_name as seller_last_name,
        u.email as seller_email
      FROM products p
      LEFT JOIN users u ON p.seller_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 10
    `);

    console.log('📋 Найдено товаров:', result.rows.length);
    console.log('\n📋 Структура товаров:');
    
    result.rows.forEach((product, index) => {
      console.log(`\n${index + 1}. Товар: ${product.title}`);
      console.log(`   ID: ${product.id}`);
      console.log(`   Статус: ${product.status}`);
      console.log(`   Seller ID: ${product.seller_id || 'NULL'}`);
      console.log(`   Продавец: ${product.seller_first_name || 'NULL'} ${product.seller_last_name || 'NULL'}`);
      console.log(`   Email продавца: ${product.seller_email || 'NULL'}`);
      console.log(`   Цена: ${product.price_per_day} ₽/день`);
      console.log(`   Категория: ${product.category_id}`);
      console.log(`   Создан: ${product.created_at}`);
    });

    // Проверяем товары без seller_id
    const productsWithoutSeller = await query(`
      SELECT id, title, status, created_at
      FROM products 
      WHERE seller_id IS NULL
    `);

    if (productsWithoutSeller.rows.length > 0) {
      console.log('\n⚠️ Товары без seller_id:');
      productsWithoutSeller.rows.forEach((product, index) => {
        console.log(`   ${index + 1}. ${product.title} (ID: ${product.id}, Статус: ${product.status})`);
      });
    } else {
      console.log('\n✅ Все товары имеют seller_id');
    }

    // Проверяем активные товары
    const activeProducts = await query(`
      SELECT p.id, p.title, p.seller_id, u.first_name, u.last_name
      FROM products p
      LEFT JOIN users u ON p.seller_id = u.id
      WHERE p.status = 'active'
    `);

    console.log('\n📋 Активные товары:', activeProducts.rows.length);
    activeProducts.rows.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title} - Продавец: ${product.first_name || 'NULL'} ${product.last_name || 'NULL'}`);
    });

  } catch (error) {
    console.error('❌ Ошибка:', error);
  }
}

checkProductsStructure(); 