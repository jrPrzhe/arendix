const { query } = require('./src/config/database');

async function addShowInStoreField() {
  try {
    console.log('🔄 Добавление поля show_in_store к таблице products...');
    
    // Добавляем поле show_in_store
    await query(`
      ALTER TABLE products 
      ADD COLUMN IF NOT EXISTS show_in_store BOOLEAN DEFAULT true
    `);
    
    // Обновляем существующие товары
    await query(`
      UPDATE products 
      SET show_in_store = true 
      WHERE show_in_store IS NULL
    `);
    
    // Добавляем комментарий
    await query(`
      COMMENT ON COLUMN products.show_in_store IS 'Определяет, отображается ли товар в публичном магазине продавца (true - виден, false - скрыт)'
    `);
    
    console.log('✅ Поле show_in_store успешно добавлено!');
    
  } catch (error) {
    console.error('❌ Ошибка при добавлении поля:', error);
  } finally {
    process.exit(0);
  }
}

addShowInStoreField(); 