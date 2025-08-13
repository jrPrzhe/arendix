const { query } = require('./src/config/database');

async function checkProductSeller() {
  try {
    console.log('🔍 Проверка товаров и продавцов...\n');

    // 1. Проверяем структуру таблицы products
    console.log('1️⃣ Структура таблицы products:');
    const structureResult = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'products'
      ORDER BY ordinal_position
    `);
    
    structureResult.rows.forEach(row => {
      console.log(`   ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });

    // 2. Проверяем товары
    console.log('\n2️⃣ Товары в базе:');
    const productsResult = await query(`
      SELECT p.id, p.title, p.seller_id, p.status, u.email as seller_email
      FROM products p
      LEFT JOIN users u ON p.seller_id = u.id
      LIMIT 5
    `);
    
    productsResult.rows.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title} (ID: ${product.id})`);
      console.log(`      Seller ID: ${product.seller_id}`);
      console.log(`      Seller Email: ${product.seller_email}`);
      console.log(`      Status: ${product.status}`);
    });

    // 3. Проверяем продавцов
    console.log('\n3️⃣ Продавцы в базе:');
    const sellersResult = await query(`
      SELECT id, email, first_name, last_name, role
      FROM users
      WHERE role = 'seller'
      LIMIT 5
    `);
    
    sellersResult.rows.forEach((seller, index) => {
      console.log(`   ${index + 1}. ${seller.email} (${seller.first_name} ${seller.last_name})`);
      console.log(`      ID: ${seller.id}`);
    });

  } catch (error) {
    console.error('❌ Ошибка проверки:', error);
  }
}

checkProductSeller(); 