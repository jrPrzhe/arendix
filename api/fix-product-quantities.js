const { query } = require('./src/config/database');

async function fixProductQuantities() {
  try {
    console.log('🔧 Проверяем и исправляем целостность данных о количестве товаров...');
    
    // Проверяем текущее состояние
    console.log('🔍 Проверяем текущее состояние таблицы products...');
    const currentState = await query(`
      SELECT 
        id,
        title,
        quantity,
        available_quantity,
        CASE 
          WHEN available_quantity > quantity THEN 'INVALID: available > total'
          WHEN available_quantity < 0 THEN 'INVALID: available < 0'
          WHEN quantity < 0 THEN 'INVALID: total < 0'
          ELSE 'VALID'
        END as status
      FROM products 
      WHERE available_quantity > quantity 
         OR available_quantity < 0 
         OR quantity < 0
      ORDER BY quantity DESC
    `);
    
    if (currentState.rows.length > 0) {
      console.log('⚠️ Найдены проблемные записи:');
      currentState.rows.forEach(row => {
        console.log(`  - ${row.title}: total=${row.quantity}, available=${row.available_quantity} (${row.status})`);
      });
      
      // Исправляем проблемные записи
      console.log('🔧 Исправляем проблемные записи...');
      
      // Устанавливаем available_quantity = quantity для всех проблемных записей
      const fixResult = await query(`
        UPDATE products 
        SET available_quantity = quantity
        WHERE available_quantity > quantity 
           OR available_quantity < 0 
           OR quantity < 0
        RETURNING id, title, quantity, available_quantity
      `);
      
      console.log(`✅ Исправлено записей: ${fixResult.rows.length}`);
      fixResult.rows.forEach(row => {
        console.log(`  - ${row.title}: total=${row.quantity}, available=${row.available_quantity}`);
      });
    } else {
      console.log('✅ Все записи имеют корректные значения количества');
    }
    
    // Проверяем бронирования
    console.log('🔍 Проверяем бронирования...');
    const bookingCheck = await query(`
      SELECT 
        b.id,
        p.title as product_title,
        b.status,
        b.quantity as booking_quantity,
        p.quantity as product_total,
        p.available_quantity as product_available
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.status IN ('confirmed', 'in_progress')
      ORDER BY b.created_at DESC
      LIMIT 10
    `);
    
    if (bookingCheck.rows.length > 0) {
      console.log('📋 Текущие активные бронирования:');
      bookingCheck.rows.forEach(row => {
        console.log(`  - ${row.product_title}: ${row.status}, qty=${row.booking_quantity}, available=${row.product_available}/${row.product_total}`);
      });
    }
    
    // Проверяем общую статистику
    console.log('📊 Общая статистика:');
    const stats = await query(`
      SELECT 
        COUNT(*) as total_products,
        SUM(quantity) as total_quantity,
        SUM(available_quantity) as total_available,
        AVG(quantity) as avg_quantity,
        AVG(available_quantity) as avg_available
      FROM products
    `);
    
    if (stats.rows.length > 0) {
      const stat = stats.rows[0];
      console.log(`  - Всего товаров: ${stat.total_products}`);
      console.log(`  - Общее количество: ${stat.total_quantity}`);
      console.log(`  - Общее доступное: ${stat.total_available}`);
      console.log(`  - Среднее количество: ${Math.round(stat.avg_quantity * 100) / 100}`);
      console.log(`  - Среднее доступное: ${Math.round(stat.avg_available * 100) / 100}`);
    }
    
    console.log('🎉 Проверка и исправление завершены!');
    
  } catch (error) {
    console.error('❌ Ошибка при проверке/исправлении:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Запускаем исправление
fixProductQuantities();
