const { Pool } = require('pg');

// Конфигурация базы данных
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'arenda_db',
  user: 'postgres',
  password: 'postgres'
});

async function fixQuantityConstraintViolations() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Проверяем нарушения ограничения количества...');
    
    // Находим товары с нарушением ограничения
    const violationsQuery = `
      SELECT id, title, quantity, available_quantity, status
      FROM products 
      WHERE available_quantity > quantity
      ORDER BY (available_quantity - quantity) DESC
    `;
    
    const violationsResult = await client.query(violationsQuery);
    
    if (violationsResult.rows.length === 0) {
      console.log('✅ Нарушений ограничения количества не найдено');
      return;
    }
    
    console.log(`⚠️ Найдено ${violationsResult.rows.length} товаров с нарушением ограничения:`);
    
    violationsResult.rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.title}: quantity=${row.quantity}, available_quantity=${row.available_quantity} (разница: ${row.available_quantity - row.quantity})`);
    });
    
    console.log('\n🔧 Исправляем нарушения...');
    
    // Исправляем нарушения, устанавливая available_quantity = quantity
    const fixQuery = `
      UPDATE products 
      SET available_quantity = quantity, updated_at = NOW()
      WHERE available_quantity > quantity
      RETURNING id, title, quantity, available_quantity
    `;
    
    const fixResult = await client.query(fixQuery);
    
    console.log(`✅ Исправлено ${fixResult.rows.length} товаров:`);
    
    fixResult.rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.title}: quantity=${row.quantity}, available_quantity=${row.available_quantity}`);
    });
    
    // Проверяем, что все нарушения исправлены
    const finalCheck = await client.query(violationsQuery);
    
    if (finalCheck.rows.length === 0) {
      console.log('\n✅ Все нарушения ограничения количества исправлены!');
    } else {
      console.log(`\n⚠️ Осталось ${finalCheck.rows.length} нарушений`);
    }
    
  } catch (error) {
    console.error('❌ Ошибка исправления ограничений:', error);
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await fixQuantityConstraintViolations();
  } catch (error) {
    console.error('❌ Критическая ошибка:', error);
  } finally {
    await pool.end();
  }
}

main();

