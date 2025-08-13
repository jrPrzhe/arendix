const { query } = require('./src/config/database');

async function checkProductStatuses() {
  try {
    console.log('🔍 Проверка доступных статусов товаров...\n');

    // Проверяем ENUM типы для статусов товаров
    console.log('1️⃣ Проверка ENUM типов...');
    try {
      const enumResult = await query(`
        SELECT 
          t.typname as enum_name,
          e.enumlabel as enum_value
        FROM pg_type t
        JOIN pg_enum e ON t.oid = e.enumtypid
        WHERE t.typname = 'product_status'
        ORDER BY e.enumsortorder
      `);
      
      console.log('📋 Доступные статусы товаров:');
      enumResult.rows.forEach(row => {
        console.log(`  - ${row.enum_value}`);
      });
    } catch (error) {
      console.log('❌ Ошибка получения ENUM типов:', error.message);
    }

    // Проверяем текущие статусы товаров
    console.log('\n2️⃣ Текущие статусы товаров в базе:');
    try {
      const statusResult = await query(`
        SELECT DISTINCT status, COUNT(*) as count
        FROM products 
        GROUP BY status
        ORDER BY status
      `);
      
      statusResult.rows.forEach(row => {
        console.log(`  - ${row.status}: ${row.count} товаров`);
      });
    } catch (error) {
      console.log('❌ Ошибка получения статусов:', error.message);
    }

    // Проверяем конкретный товар
    console.log('\n3️⃣ Проверка конкретного товара...');
    try {
      const productResult = await query(`
        SELECT id, title, status, seller_id
        FROM products 
        WHERE status = 'moderation'
        LIMIT 1
      `);
      
      if (productResult.rows.length > 0) {
        const product = productResult.rows[0];
        console.log('📦 Товар для модерации:', {
          id: product.id,
          title: product.title,
          status: product.status,
          seller_id: product.seller_id
        });
      } else {
        console.log('⚠️ Нет товаров со статусом moderation');
      }
    } catch (error) {
      console.log('❌ Ошибка получения товара:', error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error);
  }
}

checkProductStatuses(); 