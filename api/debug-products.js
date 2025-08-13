const { query } = require('./src/config/database.js');

async function debugProducts() {
  try {
    console.log('🔍 Отладка товаров продавца...\n');

    const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

    // 1. Получаем все товары продавца
    console.log('1. Все товары продавца:');
    const productsResult = await query(`
      SELECT 
        p.id,
        p.title,
        p.status,
        c.id as category_id,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.seller_id = $1
      ORDER BY c.name, p.title
    `, [testSellerId]);

    console.log(`✅ Найдено товаров: ${productsResult.rows.length}`);
    productsResult.rows.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title} (${product.status}) - категория: ${product.category_name || 'Без категории'}`);
    });

    // 2. Получаем настройки категорий
    console.log('\n2. Настройки категорий:');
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

    console.log(`✅ Настроек категорий: ${settingsResult.rows.length}`);
    settingsResult.rows.forEach((setting, index) => {
      console.log(`   ${index + 1}. ${setting.name} - ${setting.is_visible ? 'Видима' : 'Скрыта'} (порядок: ${setting.display_order})`);
    });

    // 3. Проверяем товары с учетом настроек
    console.log('\n3. Товары с учетом настроек:');
    const productsWithSettings = await query(`
      SELECT 
        p.id,
        p.title,
        p.status,
        c.id as category_id,
        c.name as category_name,
        COALESCE(scs.is_visible, true) as category_visible,
        COALESCE(scs.display_order, 999) as category_order
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN seller_category_settings scs ON c.id = scs.category_id AND scs.seller_id = $1
      WHERE p.seller_id = $1
      ORDER BY COALESCE(scs.display_order, 999), c.name, p.title
    `, [testSellerId]);

    console.log(`✅ Товаров с настройками: ${productsWithSettings.rows.length}`);
    productsWithSettings.rows.forEach((product, index) => {
      const visibility = product.category_visible ? 'Видима' : 'Скрыта';
      console.log(`   ${index + 1}. ${product.title} (${product.status}) - ${product.category_name || 'Без категории'} (${visibility}, порядок: ${product.category_order})`);
    });

    // 4. Анализ проблем
    console.log('\n4. Анализ проблем:');
    const visibleProducts = productsWithSettings.rows.filter(p => p.category_visible);
    const hiddenProducts = productsWithSettings.rows.filter(p => !p.category_visible);
    
    console.log(`   - Видимых товаров: ${visibleProducts.length}`);
    console.log(`   - Скрытых товаров: ${hiddenProducts.length}`);
    
    if (hiddenProducts.length > 0) {
      console.log('   ⚠️  Скрытые товары:');
      hiddenProducts.forEach(product => {
        console.log(`     - ${product.title} (категория: ${product.category_name})`);
      });
    }

  } catch (error) {
    console.error('❌ Ошибка отладки:', error);
  } finally {
    process.exit(0);
  }
}

debugProducts(); 

async function debugProducts() {
  try {
    console.log('🔍 Отладка товаров продавца...\n');

    const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658';

    // 1. Получаем все товары продавца
    console.log('1. Все товары продавца:');
    const productsResult = await query(`
      SELECT 
        p.id,
        p.title,
        p.status,
        c.id as category_id,
        c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.seller_id = $1
      ORDER BY c.name, p.title
    `, [testSellerId]);

    console.log(`✅ Найдено товаров: ${productsResult.rows.length}`);
    productsResult.rows.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title} (${product.status}) - категория: ${product.category_name || 'Без категории'}`);
    });

    // 2. Получаем настройки категорий
    console.log('\n2. Настройки категорий:');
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

    console.log(`✅ Настроек категорий: ${settingsResult.rows.length}`);
    settingsResult.rows.forEach((setting, index) => {
      console.log(`   ${index + 1}. ${setting.name} - ${setting.is_visible ? 'Видима' : 'Скрыта'} (порядок: ${setting.display_order})`);
    });

    // 3. Проверяем товары с учетом настроек
    console.log('\n3. Товары с учетом настроек:');
    const productsWithSettings = await query(`
      SELECT 
        p.id,
        p.title,
        p.status,
        c.id as category_id,
        c.name as category_name,
        COALESCE(scs.is_visible, true) as category_visible,
        COALESCE(scs.display_order, 999) as category_order
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN seller_category_settings scs ON c.id = scs.category_id AND scs.seller_id = $1
      WHERE p.seller_id = $1
      ORDER BY COALESCE(scs.display_order, 999), c.name, p.title
    `, [testSellerId]);

    console.log(`✅ Товаров с настройками: ${productsWithSettings.rows.length}`);
    productsWithSettings.rows.forEach((product, index) => {
      const visibility = product.category_visible ? 'Видима' : 'Скрыта';
      console.log(`   ${index + 1}. ${product.title} (${product.status}) - ${product.category_name || 'Без категории'} (${visibility}, порядок: ${product.category_order})`);
    });

    // 4. Анализ проблем
    console.log('\n4. Анализ проблем:');
    const visibleProducts = productsWithSettings.rows.filter(p => p.category_visible);
    const hiddenProducts = productsWithSettings.rows.filter(p => !p.category_visible);
    
    console.log(`   - Видимых товаров: ${visibleProducts.length}`);
    console.log(`   - Скрытых товаров: ${hiddenProducts.length}`);
    
    if (hiddenProducts.length > 0) {
      console.log('   ⚠️  Скрытые товары:');
      hiddenProducts.forEach(product => {
        console.log(`     - ${product.title} (категория: ${product.category_name})`);
      });
    }

  } catch (error) {
    console.error('❌ Ошибка отладки:', error);
  } finally {
    process.exit(0);
  }
}

debugProducts(); 