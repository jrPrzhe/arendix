const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Конфигурация базы данных
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'arenda_platform',
  password: 'admin',
  port: 5433,
});

async function applyNotificationFix() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Применяем исправление функций уведомлений...');
    
    // Читаем исправленную миграцию
    const migrationPath = path.join(__dirname, 'database', 'migrations', '037_integrate_notification_templates.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📋 SQL миграции загружен, применяем...');
    
    // Применяем миграцию
    await client.query(migrationSQL);
    
    console.log('✅ Исправление функций уведомлений успешно применено!');
    
    // Проверяем, что функции созданы корректно
    const functionsResult = await client.query(`
      SELECT 
        proname as function_name,
        prosrc as function_source
      FROM pg_proc 
      WHERE proname IN (
        'create_booking_lifecycle_notification',
        'create_booking_confirmation_notification',
        'create_rental_completion_notification'
      )
    `);
    
    console.log('📊 Созданные функции:');
    console.table(functionsResult.rows.map(f => ({ 
      function_name: f.function_name,
      has_source: !!f.function_source 
    })));
    
    // Проверяем триггеры
    const triggersResult = await client.query(`
      SELECT 
        trigger_name,
        event_manipulation,
        event_object_table,
        action_statement
      FROM information_schema.triggers 
      WHERE trigger_name IN (
        'trigger_booking_confirmation_notification',
        'trigger_rental_completion_notification'
      )
    `);
    
    console.log('📋 Созданные триггеры:');
    console.table(triggersResult.rows);
    
    // Тестируем обновление статуса бронирования
    console.log('🧪 Тестируем обновление статуса бронирования...');
    
    // Находим тестовое бронирование
    const testBookingResult = await client.query(`
      SELECT id, status, client_id, seller_id, product_id
      FROM bookings 
      WHERE status = 'pending' 
      LIMIT 1
    `);
    
    if (testBookingResult.rows.length > 0) {
      const testBooking = testBookingResult.rows[0];
      console.log('📋 Тестовое бронирование:', testBooking);
      
      // Пробуем обновить статус (это должно вызвать триггер)
      try {
        await client.query(`
          UPDATE bookings 
          SET status = 'confirmed', updated_at = NOW()
          WHERE id = $1
        `, [testBooking.id]);
        
        console.log('✅ Статус успешно обновлен на confirmed');
        
        // Возвращаем обратно для повторного тестирования
        await client.query(`
          UPDATE bookings 
          SET status = 'pending', updated_at = NOW()
          WHERE id = $1
        `, [testBooking.id]);
        
        console.log('✅ Статус возвращен обратно на pending');
        
      } catch (error) {
        console.error('❌ Ошибка при тестировании обновления статуса:', error.message);
      }
    } else {
      console.log('⚠️ Нет тестовых бронирований для проверки');
    }
    
  } catch (error) {
    console.error('❌ Ошибка применения исправления:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await applyNotificationFix();
    console.log('🎉 Исправление уведомлений завершено успешно!');
  } catch (error) {
    console.error('💥 Критическая ошибка:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
