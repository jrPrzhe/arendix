const { query } = require('./src/config/database');

async function fixWeddingCategories() {
  try {
    console.log('🔧 Исправление дублирующихся категорий "Свадебный декор"...\n');

    // Получаем все категории "Свадебный декор"
    const categoriesResult = await query(`
      SELECT id, name, created_at 
      FROM categories 
      WHERE name = 'Свадебный декор'
      ORDER BY created_at ASC
    `);

    if (categoriesResult.rows.length < 2) {
      console.log('❌ Не найдено дублирующихся категорий "Свадебный декор"');
      return;
    }

    console.log(`✅ Найдено категорий "Свадебный декор": ${categoriesResult.rows.length}`);

    // Оставляем первую (самую старую) категорию, остальные удаляем
    const keepCategory = categoriesResult.rows[0]; // Самая старая
    const deleteCategories = categoriesResult.rows.slice(1); // Остальные

    console.log(`📋 Оставляем категорию: ${keepCategory.name} (ID: ${keepCategory.id})`);
    console.log(`🗑️ Удаляем категории: ${deleteCategories.length}`);

    for (const deleteCategory of deleteCategories) {
      console.log(`\n🔄 Обрабатываем категорию для удаления: ${deleteCategory.name} (ID: ${deleteCategory.id})`);

      // Получаем товары из категории, которую будем удалять
      const productsResult = await query(`
        SELECT id, title, category_id
        FROM products 
        WHERE category_id = $1
      `, [deleteCategory.id]);

      console.log(`   Товаров для переноса: ${productsResult.rows.length}`);

      // Переносим товары в основную категорию
      for (const product of productsResult.rows) {
        console.log(`   Переносим товар: ${product.title} (ID: ${product.id})`);
        
        await query(`
          UPDATE products 
          SET category_id = $1, updated_at = NOW()
          WHERE id = $2
        `, [keepCategory.id, product.id]);
      }

      // Удаляем категорию
      console.log(`   Удаляем категорию: ${deleteCategory.name} (ID: ${deleteCategory.id})`);
      await query(`
        DELETE FROM categories 
        WHERE id = $1
      `, [deleteCategory.id]);
    }

    // Проверяем результат
    const finalCategoriesResult = await query(`
      SELECT id, name, created_at 
      FROM categories 
      WHERE name = 'Свадебный декор'
      ORDER BY created_at ASC
    `);

    console.log(`\n✅ Результат:`);
    console.log(`   Осталось категорий "Свадебный декор": ${finalCategoriesResult.rows.length}`);

    if (finalCategoriesResult.rows.length > 0) {
      const finalCategory = finalCategoriesResult.rows[0];
      const finalProductsResult = await query(`
        SELECT id, title
        FROM products 
        WHERE category_id = $1
      `, [finalCategory.id]);

      console.log(`   Товаров в оставшейся категории: ${finalProductsResult.rows.length}`);
      finalProductsResult.rows.forEach((product, index) => {
        console.log(`   ${index + 1}. ${product.title} (ID: ${product.id})`);
      });
    }

    console.log('\n✅ Исправление завершено успешно!');

  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

fixWeddingCategories(); 