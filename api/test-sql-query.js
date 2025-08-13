const { query } = require('./src/config/database');

async function testSQLQuery() {
  try {
    console.log('🔍 Тестирование SQL запроса...\n');
    
    // Тестируем с конкретным userId
    const userId = 1; // Предполагаем, что пользователь с ID 1 существует
    
    console.log('📋 Тестируем запрос с userId:', userId);
    
    const result = await query(`
      WITH user_chats AS (
        SELECT DISTINCT
          CASE 
            WHEN b.client_id = $1 THEN b.seller_id
            ELSE b.client_id
          END as other_user_id,
          u.first_name,
          u.last_name,
          u.avatar_url,
          MAX(b.created_at) as latest_booking_time,
          COUNT(DISTINCT b.id) as total_bookings,
          (
            SELECT COUNT(*) 
            FROM messages m 
            JOIN bookings b2 ON m.booking_id = b2.id
            WHERE (b2.client_id = $1 AND b2.seller_id = u.id) 
               OR (b2.seller_id = $1 AND b2.client_id = u.id)
            AND m.receiver_id = $1 
            AND m.is_read = false
          ) as unread_count,
          (
            SELECT m.message_text 
            FROM messages m 
            JOIN bookings b2 ON m.booking_id = b2.id
            WHERE (b2.client_id = $1 AND b2.seller_id = u.id) 
               OR (b2.seller_id = $1 AND b2.client_id = u.id)
            ORDER BY m.created_at DESC 
            LIMIT 1
          ) as last_message,
          (
            SELECT m.created_at 
            FROM messages m 
            JOIN bookings b2 ON m.booking_id = b2.id
            WHERE (b2.client_id = $1 AND b2.seller_id = u.id) 
               OR (b2.seller_id = $1 AND b2.client_id = u.id)
            ORDER BY m.created_at DESC 
            LIMIT 1
          ) as last_message_time
        FROM bookings b
        JOIN users u ON (
          CASE 
            WHEN b.client_id = $1 THEN b.seller_id
            ELSE b.client_id
          END = u.id
        )
        WHERE b.client_id = $1 OR b.seller_id = $1
        GROUP BY u.id, u.first_name, u.last_name, u.avatar_url
      )
      SELECT 
        other_user_id as chat_id,
        first_name,
        last_name,
        avatar_url,
        latest_booking_time,
        total_bookings,
        unread_count,
        last_message,
        last_message_time
      FROM user_chats
      ORDER BY last_message_time DESC NULLS LAST
    `, [userId]);

    console.log('✅ Запрос выполнен успешно!');
    console.log('📋 Результат:', result.rows);
    console.log('📋 Количество строк:', result.rows.length);
    
  } catch (error) {
    console.error('❌ Ошибка SQL запроса:');
    console.error('   Сообщение:', error.message);
    console.error('   Код:', error.code);
    console.error('   Детали:', error.detail);
    console.error('   Подсказка:', error.hint);
    console.error('   Позиция:', error.position);
  }
}

testSQLQuery(); 