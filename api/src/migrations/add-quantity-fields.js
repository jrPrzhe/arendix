const { query } = require('../config/database');
const { createQuantityFunctions } = require('./quantity-functions');

// Миграции только для quantity полей
const quantityMigrations = [
  // Добавление полей quantity к существующим таблицам
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1`,
  `ALTER TABLE products ADD COLUMN IF NOT EXISTS available_quantity INTEGER DEFAULT 1`,
  `ALTER TABLE bookings ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1`,
  
  // Добавление ограничений для quantity
  `DO $$ 
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_quantity_check') THEN
      ALTER TABLE products ADD CONSTRAINT products_quantity_check CHECK (quantity >= 0);
    END IF;
  END $$`,
  
  `DO $$ 
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_available_quantity_check') THEN
      ALTER TABLE products ADD CONSTRAINT products_available_quantity_check CHECK (available_quantity >= 0);
    END IF;
  END $$`,
  
  `DO $$ 
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'products_available_quantity_limit') THEN
      ALTER TABLE products ADD CONSTRAINT products_available_quantity_limit CHECK (available_quantity <= quantity);
    END IF;
  END $$`,
  
  `DO $$ 
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_quantity_check') THEN
      ALTER TABLE bookings ADD CONSTRAINT bookings_quantity_check CHECK (quantity > 0);
    END IF;
  END $$`,
  
  // Обновление существующих записей
  `UPDATE products SET quantity = 1 WHERE quantity IS NULL`,
  `UPDATE products SET available_quantity = quantity WHERE available_quantity IS NULL OR available_quantity > quantity`,
  `UPDATE bookings SET quantity = 1 WHERE quantity IS NULL`
];

// Индексы для quantity
const quantityIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_products_quantity ON products(quantity, available_quantity)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_quantity ON bookings(quantity)`
];

async function addQuantityFields() {
  try {
    console.log('🔄 Добавление полей quantity к существующим таблицам...');
    
    // Применяем миграции
    for (let i = 0; i < quantityMigrations.length; i++) {
      const migration = quantityMigrations[i];
      console.log(`📝 Выполнение миграции quantity ${i + 1}/${quantityMigrations.length}...`);
      await query(migration);
    }
    
    // Создание индексов
    console.log('🔍 Создание индексов для quantity...');
    for (let i = 0; i < quantityIndexes.length; i++) {
      const index = quantityIndexes[i];
      console.log(`📊 Создание индекса quantity ${i + 1}/${quantityIndexes.length}...`);
      await query(index);
    }
    
    // Создание функций для quantity
    console.log('🔧 Создание функций для управления количеством...');
    await createQuantityFunctions();
    
    console.log('✅ Все изменения quantity применены успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при добавлении quantity полей:', error);
    throw error;
  }
}

// Запуск миграций если файл вызван напрямую
if (require.main === module) {
  addQuantityFields().then(() => {
    console.log('🎉 Quantity поля добавлены успешно');
    process.exit(0);
  }).catch((error) => {
    console.error('❌ Ошибка:', error);
    process.exit(1);
  });
}

module.exports = { addQuantityFields };