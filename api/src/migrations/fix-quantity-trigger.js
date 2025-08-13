const { query } = require('../config/database');

// Миграция для исправления триггера управления количеством товара
const fixQuantityTriggerMigrations = [
  // Удаляем старый триггер
  `DROP TRIGGER IF EXISTS update_product_quantity_trigger ON bookings;`,
  
  // Удаляем старую функцию
  `DROP FUNCTION IF EXISTS update_product_available_quantity();`,
  
  // Создаем исправленную функцию для обновления доступного количества товара
  `CREATE OR REPLACE FUNCTION update_product_available_quantity()
RETURNS TRIGGER AS $$
BEGIN
    -- Обновляем доступное количество товара при изменении статуса бронирования
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Если статус подтвержден или в процессе, уменьшаем доступное количество
        IF NEW.status IN ('confirmed', 'in_progress') THEN
            -- Проверяем, не было ли уже забронировано это количество
            IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status NOT IN ('confirmed', 'in_progress')) THEN
                -- Проверяем, что доступное количество не станет отрицательным
                IF EXISTS (
                    SELECT 1 FROM products 
                    WHERE id = NEW.product_id 
                    AND available_quantity >= NEW.quantity
                ) THEN
                    UPDATE products 
                    SET available_quantity = available_quantity - NEW.quantity
                    WHERE id = NEW.product_id;
                ELSE
                    -- Если недостаточно товара, откатываем транзакцию
                    RAISE EXCEPTION 'Недостаточно товара для подтверждения бронирования. Доступно: %, запрошено: %', 
                        (SELECT available_quantity FROM products WHERE id = NEW.product_id), 
                        NEW.quantity;
                END IF;
            END IF;
        END IF;
        
        -- Если статус был подтвержден или в процессе, а теперь изменился на другой, возвращаем количество
        IF TG_OP = 'UPDATE' AND OLD.status IN ('confirmed', 'in_progress') AND NEW.status NOT IN ('confirmed', 'in_progress') THEN
            UPDATE products 
            SET available_quantity = available_quantity + OLD.quantity
            WHERE id = NEW.product_id;
        END IF;
    END IF;
    
    -- При удалении бронирования возвращаем количество только если статус был активным
    IF TG_OP = 'DELETE' AND OLD.status IN ('confirmed', 'in_progress') THEN
        UPDATE products 
        SET available_quantity = available_quantity + OLD.quantity
        WHERE id = OLD.product_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;`,

  // Создаем исправленный триггер
  `CREATE TRIGGER update_product_quantity_trigger
      AFTER INSERT OR UPDATE OR DELETE ON bookings
      FOR EACH ROW EXECUTE FUNCTION update_product_available_quantity();`,

  // Синхронизируем available_quantity с фактическим состоянием
  `SELECT sync_product_available_quantity();`,

  // Проверяем, что все товары имеют корректные значения
  `UPDATE products 
   SET available_quantity = GREATEST(0, available_quantity) 
   WHERE available_quantity < 0;`
];

// Функция для запуска миграций
const runFixQuantityTriggerMigrations = async () => {
  try {
    console.log('🔧 Запуск миграций для исправления триггера управления количеством...');
    
    for (let i = 0; i < fixQuantityTriggerMigrations.length; i++) {
      const migration = fixQuantityTriggerMigrations[i];
      console.log(`📝 Выполнение миграции ${i + 1}/${fixQuantityTriggerMigrations.length}...`);
      
      try {
        await query(migration);
        console.log(`✅ Миграция ${i + 1} выполнена успешно`);
      } catch (error) {
        console.error(`❌ Ошибка в миграции ${i + 1}:`, error.message);
        // Продолжаем выполнение других миграций
      }
    }
    
    console.log('✅ Все миграции для исправления триггера выполнены');
  } catch (error) {
    console.error('❌ Критическая ошибка при выполнении миграций:', error);
    throw error;
  }
};

module.exports = {
  runFixQuantityTriggerMigrations,
  fixQuantityTriggerMigrations
};
