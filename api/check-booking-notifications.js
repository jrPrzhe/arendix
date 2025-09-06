const { query } = require('./src/config/database');
require('dotenv').config();

async function checkBookingNotifications() {
    try {
        const bookingId = '00530dc1-d78b-40ed-af04-c64a97312ac2';
        
        console.log(`🔍 Детальный анализ заказа ${bookingId}...\n`);
        
        // Проверяем заказ и его историю
        const result = await query(`
            SELECT b.id, b.status, b.created_at, b.client_signed_at, b.seller_signed_at,
                   p.title as product_title, 
                   s.first_name as seller_first_name, s.last_name as seller_last_name,
                   s.telegram_chat_id as seller_telegram_chat_id, 
                   s.tg_notifications_enabled as seller_notifications_enabled,
                   c.first_name as client_first_name, c.last_name as client_last_name,
                   c.telegram_chat_id as client_telegram_chat_id,
                   c.tg_notifications_enabled as client_notifications_enabled
            FROM bookings b 
            JOIN products p ON b.product_id = p.id 
            JOIN users s ON b.seller_id = s.id 
            JOIN users c ON b.client_id = c.id 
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
        console.log(`   Создан: ${booking.created_at}`);
        console.log(`   Клиент подписал: ${booking.client_signed_at || 'НЕТ'}`);
        console.log(`   Продавец подписал: ${booking.seller_signed_at || 'НЕТ'}`);
        
        console.log('\n👤 Продавец:');
        console.log(`   Имя: ${booking.seller_first_name} ${booking.seller_last_name}`);
        console.log(`   Telegram: ${booking.seller_telegram_chat_id || 'НЕ ПРИВЯЗАН'}`);
        console.log(`   Уведомления: ${booking.seller_notifications_enabled ? 'ВКЛЮЧЕНЫ' : 'ОТКЛЮЧЕНЫ'}`);
        
        console.log('\n👤 Клиент:');
        console.log(`   Имя: ${booking.client_first_name} ${booking.client_last_name}`);
        console.log(`   Telegram: ${booking.client_telegram_chat_id || 'НЕ ПРИВЯЗАН'}`);
        console.log(`   Уведомления: ${booking.client_notifications_enabled ? 'ВКЛЮЧЕНЫ' : 'ОТКЛЮЧЕНЫ'}`);
        
        // Проверяем логи уведомлений для этого заказа
        console.log('\n📝 Логи уведомлений для этого заказа:');
        try {
            const logsResult = await query(`
                SELECT * FROM telegram_notification_logs 
                WHERE user_id IN (SELECT id FROM users WHERE telegram_chat_id IN ($1, $2))
                ORDER BY created_at DESC
            `, [booking.seller_telegram_chat_id, booking.client_telegram_chat_id].filter(Boolean));
            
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
        
        // Анализируем проблему
        console.log('\n🔍 Анализ проблемы:');
        
        if (booking.status === 'pending') {
            console.log('✅ Заказ в статусе "pending" - клиент подписал договор');
            console.log('💡 Должно было отправиться:');
            console.log('   • Уведомление продавцу о новом заказе (если продавец привязан)');
            
            if (!booking.seller_telegram_chat_id) {
                console.log('❌ Продавец не привязан к Telegram - уведомление не отправлялось');
            } else if (!booking.seller_notifications_enabled) {
                console.log('❌ Уведомления отключены у продавца');
            } else {
                console.log('✅ Продавец привязан и уведомления включены');
            }
        } else if (booking.status === 'confirmed') {
            console.log('✅ Заказ в статусе "confirmed" - продавец подтвердил');
            console.log('💡 Должно было отправиться:');
            console.log('   • Уведомление клиенту о подтверждении заказа (если клиент привязан)');
            
            if (!booking.client_telegram_chat_id) {
                console.log('❌ Клиент не привязан к Telegram - уведомление не отправлялось');
            } else if (!booking.client_notifications_enabled) {
                console.log('❌ Уведомления отключены у клиента');
            } else {
                console.log('✅ Клиент привязан и уведомления включены');
            }
        } else if (booking.status === 'in_progress') {
            console.log('✅ Заказ в статусе "in_progress" - начато выполнение');
            console.log('💡 Должно было отправиться:');
            console.log('   • Уведомление продавцу о начале выполнения (если продавец привязан)');
        } else if (booking.status === 'completed') {
            console.log('✅ Заказ в статусе "completed" - завершен');
            console.log('💡 Должно было отправиться:');
            console.log('   • Уведомление продавцу о завершении (если продавец привязан)');
        }
        
        // Проверяем, были ли попытки отправки уведомлений
        console.log('\n🔍 Проверяем вызовы уведомлений в коде:');
        
        if (booking.client_signed_at && !booking.seller_signed_at) {
            console.log('✅ Клиент подписал договор, продавец еще не подписал');
            console.log('💡 Статус: pending → должно быть уведомление продавцу о новом заказе');
        } else if (booking.client_signed_at && booking.seller_signed_at) {
            console.log('✅ И клиент, и продавец подписали договор');
            console.log('💡 Статус: confirmed → должно быть уведомление клиенту о подтверждении');
        }
        
    } catch (error) {
        console.error('❌ Ошибка проверки заказа:', error.message);
    } finally {
        process.exit(0);
    }
}

checkBookingNotifications();
