const { query } = require('./src/config/database');

async function debugMessages() {
  try {
    console.log('🔍 Проверяем таблицу messages...');
    
    // Получаем структуру таблицы
    const tableInfo = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'messages'
      ORDER BY ordinal_position
    `);

    console.log('\n📋 Структура таблицы messages:');
    tableInfo.rows.forEach(col => {
      console.log(`  ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });

    // Получаем последние 5 сообщений
    const messages = await query(`
      SELECT 
        id, chat_id, sender_id, message_text, message_type, created_at
      FROM messages 
      ORDER BY created_at DESC 
      LIMIT 5
    `);

    console.log(`\n📊 Последние ${messages.rows.length} сообщений:`);
    messages.rows.forEach((msg, index) => {
      console.log(`${index + 1}. ID: ${msg.id.substring(0, 8)}...`);
      console.log(`   Чат: ${msg.chat_id.substring(0, 8)}...`);
      console.log(`   Отправитель: ${msg.sender_id.substring(0, 8)}...`);
      console.log(`   Тип: ${msg.message_type}`);
      console.log(`   Текст: ${msg.message_text.substring(0, 80)}${msg.message_text.length > 80 ? '...' : ''}`);
      console.log(`   Время: ${msg.created_at}`);
      console.log('');
    });

    // Проверяем чат из логов
    const chatId = '145db889-86fe-4651-9718-a596c407d5f6';
    console.log(`🔍 Проверяем сообщения для чата ${chatId}:`);
    
    const chatMessages = await query(`
      SELECT id, message_text, message_type, created_at
      FROM messages 
      WHERE chat_id = $1
      ORDER BY created_at DESC
    `, [chatId]);

    console.log(`📊 Сообщений в чате: ${chatMessages.rows.length}`);
    chatMessages.rows.forEach((msg, index) => {
      console.log(`${index + 1}. ${msg.message_text.substring(0, 50)}... (${msg.message_type}) - ${msg.created_at}`);
    });

    // Проверяем чат
    const chat = await query(`
      SELECT id, user1_id, user2_id 
      FROM chats 
      WHERE id = $1
    `, [chatId]);

    console.log(`\n🔍 Информация о чате ${chatId}:`);
    if (chat.rows.length > 0) {
      console.log(`✅ Чат найден: user1=${chat.rows[0].user1_id.substring(0, 8)}..., user2=${chat.rows[0].user2_id.substring(0, 8)}...`);
    } else {
      console.log('❌ Чат не найден');
    }

  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

debugMessages();




