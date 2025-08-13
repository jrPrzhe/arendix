const { query } = require('./src/config/database.js');

async function createTestSettings() {
  try {
    console.log('🔍 Создание тестовых настроек категорий...\n');

    const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

    // 1. Получаем все категории
    console.log('1. Получение всех категорий:');
    const categoriesResult = await query('SELECT id, name FROM categories ORDER BY name');
    console.log(`✅ Найдено категорий: ${categoriesResult.rows.length}`);
    
    categoriesResult.rows.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat.name} (ID: ${cat.id})`);
    });

    // 2. Удаляем старые настройки для тестового продавца
    console.log('\n2. Удаление старых настроек:');
    await query('DELETE FROM seller_category_settings WHERE seller_id = $1', [testSellerId]);
    console.log('✅ Старые настройки удалены');

    // 3. Создаем новые настройки
    console.log('\n3. Создание новых настроек:');
    for (let i = 0; i < categoriesResult.rows.length; i++) {
      const category = categoriesResult.rows[i];
      const isVisible = i < 3; // Первые 3 категории видимы, остальные скрыты
      
      await query(`
        INSERT INTO seller_category_settings (seller_id, category_id, is_visible, display_order)
        VALUES ($1, $2, $3, $4)
      `, [testSellerId, category.id, isVisible, i]);
      
      console.log(`   ${i + 1}. ${category.name} - ${isVisible ? 'Видима' : 'Скрыта'} (порядок: ${i})`);
    }

    // 4. Проверяем созданные настройки
    console.log('\n4. Проверка созданных настроек:');
    const settingsResult = await query(`
      SELECT 
        c.name,
        scs.is_visible,
        scs.display_order
      FROM seller_category_settings scs
      JOIN categories c ON scs.category_id = c.id
      WHERE scs.seller_id = $1
      ORDER BY scs.display_order
    `, [testSellerId]);

    console.log('✅ Созданные настройки:');
    settingsResult.rows.forEach((setting, index) => {
      console.log(`   ${index + 1}. ${setting.name} - ${setting.is_visible ? 'Видима' : 'Скрыта'} (порядок: ${setting.display_order})`);
    });

    console.log('\n✅ Тестовые настройки созданы успешно!');
    console.log('\n📝 Что было создано:');
    console.log('- Первые 3 категории: видимые');
    console.log('- Остальные категории: скрытые');
    console.log('- Порядок: по алфавиту');

  } catch (error) {
    console.error('❌ Ошибка создания тестовых настроек:', error);
  } finally {
    process.exit(0);
  }
}

createTestSettings(); 

async function createTestSettings() {
  try {
    console.log('🔍 Создание тестовых настроек категорий...\n');

    const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

    // 1. Получаем все категории
    console.log('1. Получение всех категорий:');
    const categoriesResult = await query('SELECT id, name FROM categories ORDER BY name');
    console.log(`✅ Найдено категорий: ${categoriesResult.rows.length}`);
    
    categoriesResult.rows.forEach((cat, index) => {
      console.log(`   ${index + 1}. ${cat.name} (ID: ${cat.id})`);
    });

    // 2. Удаляем старые настройки для тестового продавца
    console.log('\n2. Удаление старых настроек:');
    await query('DELETE FROM seller_category_settings WHERE seller_id = $1', [testSellerId]);
    console.log('✅ Старые настройки удалены');

    // 3. Создаем новые настройки
    console.log('\n3. Создание новых настроек:');
    for (let i = 0; i < categoriesResult.rows.length; i++) {
      const category = categoriesResult.rows[i];
      const isVisible = i < 3; // Первые 3 категории видимы, остальные скрыты
      
      await query(`
        INSERT INTO seller_category_settings (seller_id, category_id, is_visible, display_order)
        VALUES ($1, $2, $3, $4)
      `, [testSellerId, category.id, isVisible, i]);
      
      console.log(`   ${i + 1}. ${category.name} - ${isVisible ? 'Видима' : 'Скрыта'} (порядок: ${i})`);
    }

    // 4. Проверяем созданные настройки
    console.log('\n4. Проверка созданных настроек:');
    const settingsResult = await query(`
      SELECT 
        c.name,
        scs.is_visible,
        scs.display_order
      FROM seller_category_settings scs
      JOIN categories c ON scs.category_id = c.id
      WHERE scs.seller_id = $1
      ORDER BY scs.display_order
    `, [testSellerId]);

    console.log('✅ Созданные настройки:');
    settingsResult.rows.forEach((setting, index) => {
      console.log(`   ${index + 1}. ${setting.name} - ${setting.is_visible ? 'Видима' : 'Скрыта'} (порядок: ${setting.display_order})`);
    });

    console.log('\n✅ Тестовые настройки созданы успешно!');
    console.log('\n📝 Что было создано:');
    console.log('- Первые 3 категории: видимые');
    console.log('- Остальные категории: скрытые');
    console.log('- Порядок: по алфавиту');

  } catch (error) {
    console.error('❌ Ошибка создания тестовых настроек:', error);
  } finally {
    process.exit(0);
  }
}

createTestSettings(); 