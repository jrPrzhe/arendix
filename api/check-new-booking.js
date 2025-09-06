const { query } = require('./src/config/database');
require('dotenv').config();

async function checkNewBooking() {
    try {
        const bookingId = '9c12720d-a7ed-4972-85f7-8ddfb9f4b71e';
        
        console.log(`🔍 Проверка нового заказа ${bookingId}...\n`);
        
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
        
        // Проверяем логи уведомлений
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
        
        // Анализируем проблему
        console.log('\n🔍 Анализ проблемы:');
        
        if (booking.status === 'draft') {
            console.log('⚠️ Заказ в статусе "draft" - уведомление НЕ отправляется');
            console.log('💡 Уведомление отправляется только когда клиент подписывает договор (статус "pending")');
        } else if (booking.status === 'pending') {
            if (booking.client_signed_at) {
                console.log('✅ Заказ в статусе "pending" и клиент подписал договор');
                console.log('❌ Но уведомление не было отправлено автоматически');
                console.log('💡 Возможные причины:');
                console.log('   • Ошибка в коде уведомлений');
                console.log('   • Telegram бот не запущен');
                console.log('   • Проблемы с API Telegram');
            } else {
                console.log('⚠️ Заказ в статусе "pending", но клиент еще не подписал договор');
                console.log('💡 Уведомление будет отправлено после подписания договора клиентом');
            }
        } else if (booking.status === 'confirmed') {
            console.log('✅ Заказ подтвержден продавцом');
            console.log('💡 Уведомления должны были отправиться на этапах:');
            console.log('   1. Клиент подписал → pending → продавцу о новом заказе');
            console.log('   2. Продавец подтвердил → confirmed → клиенту о подтверждении');
        }
        
    } catch (error) {
        console.error('❌ Ошибка проверки заказа:', error.message);
    } finally {
        process.exit(0);
    }
}

checkNewBooking();
