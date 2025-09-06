const { query } = require('./src/config/database');
require('dotenv').config();

async function checkSpecificBooking() {
    try {
        const bookingId = 'd16b81f9-4954-48a0-b782-5c7f620e4f74';
        
        console.log(`🔍 Проверка заказа ${bookingId}...\n`);
        
        // Проверяем заказ
        const result = await query(`
            SELECT b.id, b.status, b.created_at, b.client_signed_at, b.seller_signed_at,
                   p.title as product_title, 
                   u.first_name, u.last_name, 
                   u.telegram_chat_id, u.tg_notifications_enabled
            FROM bookings b 
            JOIN products p ON b.product_id = p.id 
            JOIN users u ON p.seller_id = u.id 
            WHERE b.id = $1
        `, [bookingId]);
        
        if (result.rows.length === 0) {
            console.log('❌ Заказ не найден');
            return;
        }
        
        const booking = result.rows[0];
        console.log('📋 Информация о заказе:');
        console.log(`   ID: ${booking.id}`);
        console.log(`   Статус: ${booking.status}`);
        console.log(`   Товар: ${booking.product_title}`);
        console.log(`   Продавец: ${booking.first_name} ${booking.last_name}`);
        console.log(`   Telegram Chat ID: ${booking.telegram_chat_id || 'НЕ ПРИВЯЗАН'}`);
        console.log(`   Уведомления: ${booking.tg_notifications_enabled ? 'ВКЛЮЧЕНЫ' : 'ОТКЛЮЧЕНЫ'}`);
        console.log(`   Создан: ${booking.created_at}`);
        console.log(`   Клиент подписал: ${booking.client_signed_at || 'НЕТ'}`);
        console.log(`   Продавец подписал: ${booking.seller_signed_at || 'НЕТ'}`);
        
        // Проверяем, есть ли логи уведомлений для этого заказа
        console.log('\n📝 Логи уведомлений для этого заказа:');
        try {
            const logsResult = await query(`
                SELECT * FROM telegram_notification_logs 
                WHERE user_id = (SELECT id FROM users WHERE telegram_chat_id = $1)
                ORDER BY created_at DESC
            `, [booking.telegram_chat_id]);
            
            if (logsResult.rows.length === 0) {
                console.log('❌ Логов уведомлений не найдено');
            } else {
                logsResult.rows.forEach((log, index) => {
                    console.log(`\n${index + 1}. Тип: ${log.message_type}`);
                    console.log(`   Статус: ${log.status}`);
                    console.log(`   Время: ${log.created_at}`);
                    console.log(`   Ошибка: ${log.error_message || 'Нет'}`);
                });
            }
        } catch (error) {
            console.log('⚠️ Таблица логов уведомлений не найдена или недоступна');
        }
        
        // Проверяем статус Telegram бота
        console.log('\n🤖 Статус Telegram бота:');
        try {
            const botStatus = await query('SELECT NOW() as current_time');
            console.log('✅ База данных доступна');
            
            if (booking.telegram_chat_id && booking.tg_notifications_enabled) {
                console.log('✅ Настройки Telegram корректны');
                console.log('💡 Возможные причины отсутствия уведомления:');
                console.log('   • Telegram бот не запущен');
                console.log('   • Проблемы с интернет-соединением');
                console.log('   • Ошибка в API Telegram');
                console.log('   • Бот заблокирован пользователем');
            } else {
                console.log('❌ Проблемы с настройками Telegram:');
                if (!booking.telegram_chat_id) {
                    console.log('   • Продавец не привязан к Telegram');
                }
                if (!booking.tg_notifications_enabled) {
                    console.log('   • Уведомления отключены');
                }
            }
        } catch (error) {
            console.error('❌ Ошибка проверки:', error.message);
        }
        
    } catch (error) {
        console.error('❌ Ошибка проверки заказа:', error.message);
    } finally {
        process.exit(0);
    }
}

checkSpecificBooking();
