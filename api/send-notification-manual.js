const { query } = require('./src/config/database');
const telegramNotificationService = require('./src/services/telegramNotificationService');
require('dotenv').config();

async function sendNotificationManual() {
    try {
        const bookingId = 'd16b81f9-4954-48a0-b782-5c7f620e4f74';
        
        console.log(`📤 Ручная отправка уведомления для заказа ${bookingId}...\n`);
        
        // Проверяем заказ
        const result = await query(`
            SELECT b.id, b.status, p.title as product_title,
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
        console.log('📋 Заказ найден:');
        console.log(`   Статус: ${booking.status}`);
        console.log(`   Товар: ${booking.product_title}`);
        console.log(`   Продавец: ${booking.first_name} ${booking.last_name}`);
        console.log(`   Telegram: ${booking.telegram_chat_id ? 'Привязан' : 'Не привязан'}`);
        console.log(`   Уведомления: ${booking.tg_notifications_enabled ? 'Включены' : 'Отключены'}`);
        
        if (!booking.telegram_chat_id) {
            console.log('\n❌ Продавец не привязан к Telegram');
            return;
        }
        
        if (!booking.tg_notifications_enabled) {
            console.log('\n❌ Уведомления отключены');
            return;
        }
        
        console.log('\n📤 Отправляем уведомление о новом заказе...');
        
        try {
            await telegramNotificationService.sendNewOrderNotification(booking.id);
            console.log('✅ Уведомление отправлено успешно!');
            console.log('📱 Проверьте Telegram - продавец должен получить уведомление');
        } catch (error) {
            console.error('❌ Ошибка отправки уведомления:', error.message);
            console.error('🔍 Детали ошибки:', error);
        }
        
    } catch (error) {
        console.error('❌ Ошибка:', error.message);
    } finally {
        process.exit(0);
    }
}

sendNotificationManual();
