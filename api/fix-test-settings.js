const { query } = require('./src/config/database.js');

async function fixTestSettings() {
  try {
    console.log('🔍 Исправление тестовых настроек...\n');

    const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

    // 1. Удаляем старые настройки
    console.log('1. Удаление старых настроек:');
    await query('DELETE FROM seller_category_settings WHERE seller_id = $1', [testSellerId]);
    console.log('✅ Старые настройки удалены');

    // 2. Создаем новые настройки с правильным порядком
    console.log('\n2. Создание новых настроек:');
    const settings = [
      { name: 'Мебель', visible: true, order: 0 },
      { name: 'Освещение', visible: false, order: 1 }, // Скрытая
      { name: 'Посуда и сервировка', visible: true, order: 2 },
      { name: 'Свадебный декор', visible: false, order: 3 }, // Скрытая
      { name: 'Разное', visible: true, order: 4 },
      { name: 'Текстиль', visible: false, order: 5 }, // Скрытая
      { name: 'Фотозоны', visible: true, order: 6 },
      { name: 'Цветы и растения', visible: true, order: 7 }
    ];

    for (const setting of settings) {
      // Получаем ID категории по имени
      const categoryResult = await query('SELECT id FROM categories WHERE name = $1', [setting.name]);
      if (categoryResult.rows.length > 0) {
        const categoryId = categoryResult.rows[0].id;
        await query(`
          INSERT INTO seller_category_settings (seller_id, category_id, is_visible, display_order)
          VALUES ($1, $2, $3, $4)
        `, [testSellerId, categoryId, setting.visible, setting.order]);
        
        console.log(`   ${setting.name} - ${setting.visible ? 'Видима' : 'Скрыта'} (порядок: ${setting.order})`);
      }
    }

    // 3. Проверяем созданные настройки
    console.log('\n3. Проверка созданных настроек:');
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

    console.log('\n✅ Тестовые настройки исправлены!');
    console.log('\n📝 Что было настроено:');
    console.log('- Видимые категории: Мебель, Посуда и сервировка, Разное, Фотозоны, Цветы и растения');
    console.log('- Скрытые категории: Освещение, Свадебный декор, Текстиль');
    console.log('- Порядок: по алфавиту с настройками');

  } catch (error) {
    console.error('❌ Ошибка исправления настроек:', error);
  } finally {
    process.exit(0);
  }
}

fixTestSettings(); 

async function fixTestSettings() {
  try {
    console.log('🔍 Исправление тестовых настроек...\n');

    const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

    // 1. Удаляем старые настройки
    console.log('1. Удаление старых настроек:');
    await query('DELETE FROM seller_category_settings WHERE seller_id = $1', [testSellerId]);
    console.log('✅ Старые настройки удалены');

    // 2. Создаем новые настройки с правильным порядком
    console.log('\n2. Создание новых настроек:');
    const settings = [
      { name: 'Мебель', visible: true, order: 0 },
      { name: 'Освещение', visible: false, order: 1 }, // Скрытая
      { name: 'Посуда и сервировка', visible: true, order: 2 },
      { name: 'Свадебный декор', visible: false, order: 3 }, // Скрытая
      { name: 'Разное', visible: true, order: 4 },
      { name: 'Текстиль', visible: false, order: 5 }, // Скрытая
      { name: 'Фотозоны', visible: true, order: 6 },
      { name: 'Цветы и растения', visible: true, order: 7 }
    ];

    for (const setting of settings) {
      // Получаем ID категории по имени
      const categoryResult = await query('SELECT id FROM categories WHERE name = $1', [setting.name]);
      if (categoryResult.rows.length > 0) {
        const categoryId = categoryResult.rows[0].id;
        await query(`
          INSERT INTO seller_category_settings (seller_id, category_id, is_visible, display_order)
          VALUES ($1, $2, $3, $4)
        `, [testSellerId, categoryId, setting.visible, setting.order]);
        
        console.log(`   ${setting.name} - ${setting.visible ? 'Видима' : 'Скрыта'} (порядок: ${setting.order})`);
      }
    }

    // 3. Проверяем созданные настройки
    console.log('\n3. Проверка созданных настроек:');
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

    console.log('\n✅ Тестовые настройки исправлены!');
    console.log('\n📝 Что было настроено:');
    console.log('- Видимые категории: Мебель, Посуда и сервировка, Разное, Фотозоны, Цветы и растения');
    console.log('- Скрытые категории: Освещение, Свадебный декор, Текстиль');
    console.log('- Порядок: по алфавиту с настройками');

  } catch (error) {
    console.error('❌ Ошибка исправления настроек:', error);
  } finally {
    process.exit(0);
  }
}

fixTestSettings(); 