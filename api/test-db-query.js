const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function testDatabase() {
  try {
    console.log('🧪 Тест базы данных...\n');

    // 1. Проверка подключения
    console.log('1. Проверка подключения...');
    const client = await pool.connect();
    console.log('✅ Подключение к базе данных успешно');

    // 2. Проверка таблицы products
    console.log('\n2. Проверка таблицы products...');
    const productsResult = await client.query('SELECT COUNT(*) FROM products');
    console.log(`✅ В таблице products: ${productsResult.rows[0].count} записей`);

    // 3. Проверка структуры таблицы products
    console.log('\n3. Проверка структуры таблицы products...');
    const columnsResult = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'products' 
      ORDER BY ordinal_position
    `);
    console.log('Структура таблицы products:');
    columnsResult.rows.forEach(row => {
      console.log(`  ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });

    // 4. Проверка конкретного товара
    console.log('\n4. Проверка конкретного товара...');
    const productResult = await client.query(`
      SELECT id, title, seller_id, category_id, price_per_day, status
      FROM products 
      LIMIT 1
    `);
    
    if (productResult.rows.length > 0) {
      const product = productResult.rows[0];
      console.log('Найден товар:', product);
      
      // 5. Тест UPDATE запроса
      console.log('\n5. Тест UPDATE запроса...');
      const updateResult = await client.query(`
        UPDATE products 
        SET title = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING id, title, updated_at
      `, [`${product.title} (тест)`, product.id]);
      
      if (updateResult.rows.length > 0) {
        console.log('✅ UPDATE успешен:', updateResult.rows[0]);
        
        // Откатываем изменения
        await client.query(`
          UPDATE products 
          SET title = $1, updated_at = NOW()
          WHERE id = $2
        `, [product.title, product.id]);
        console.log('✅ Изменения откачены');
      } else {
        console.log('❌ UPDATE не вернул строки');
      }
    } else {
      console.log('❌ Товары не найдены');
    }

    client.release();
    console.log('\n✅ Тест базы данных завершен успешно');

  } catch (error) {
    console.error('❌ Ошибка теста базы данных:', error);
    console.error('Stack trace:', error.stack);
  } finally {
    await pool.end();
  }
}

testDatabase(); 