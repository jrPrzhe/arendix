const { query } = require('./src/config/database');

async function testModerationDirect() {
  try {
    console.log('🔍 Прямая проверка модерации через БД...\n');

    // 1. Находим товар для модерации
    console.log('1️⃣ Поиск товара для модерации...');
    const productResult = await query(`
      SELECT id, title, status, seller_id
      FROM products 
      WHERE status = 'moderation'
      LIMIT 1
    `);

    if (productResult.rows.length === 0) {
      console.log('⚠️ Нет товаров для модерации');
      return;
    }

    const product = productResult.rows[0];
    console.log('📦 Товар найден:', {
      id: product.id,
      title: product.title,
      status: product.status
    });

    // 2. Пробуем обновить статус
    console.log('\n2️⃣ Обновление статуса товара...');
    try {
      const updateResult = await query(`
        UPDATE products 
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING id, title, status, seller_id
      `, ['active', product.id]);

      console.log('✅ Статус обновлен:', updateResult.rows[0]);
    } catch (error) {
      console.log('❌ Ошибка обновления:', error.message);
    }

    // 3. Проверяем результат
    console.log('\n3️⃣ Проверка результата...');
    const checkResult = await query(`
      SELECT id, title, status
      FROM products 
      WHERE id = $1
    `, [product.id]);

    console.log('📦 Текущий статус товара:', checkResult.rows[0]);

    // 4. Возвращаем статус обратно для тестирования
    console.log('\n4️⃣ Возврат статуса обратно...');
    await query(`
      UPDATE products 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
    `, ['moderation', product.id]);

    console.log('✅ Статус возвращен к moderation');

  } catch (error) {
    console.error('❌ Общая ошибка:', error);
  }
}

testModerationDirect(); 