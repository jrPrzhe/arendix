const { query } = require('./src/config/database');
require('dotenv').config();

async function checkBookings() {
    try {
        console.log('🔍 Проверка заказов и Telegram-интеграции...\n');
        
        // Проверяем последние заказы
        const result = await query(`
            SELECT b.id, b.status, b.created_at, 
                   p.title as product_title, 
                   u.first_name, u.last_name, 
                   u.telegram_chat_id, u.tg_notifications_enabled
            FROM bookings b 
            JOIN products p ON b.product_id = p.id 
            JOIN users u ON p.seller_id = u.id 
            ORDER BY b.created_at DESC 
            LIMIT 5
        `);
        
        console.log('📋 Последние заказы:');
        if (result.rows.length === 0) {
            console.log('❌ Заказов не найдено');
        } else {
            result.rows.forEach((row, index) => {
                console.log(`\n${index + 1}. Заказ ID: ${row.id}`);
                console.log(`   Статус: ${row.status}`);
                console.log(`   Товар: ${row.product_title}`);
                console.log(`   Продавец: ${row.first_name} ${row.last_name}`);
                console.log(`   Telegram Chat ID: ${row.telegram_chat_id || 'НЕ ПРИВЯЗАН'}`);
                console.log(`   Уведомления: ${row.tg_notifications_enabled ? 'ВКЛЮЧЕНЫ' : 'ОТКЛЮЧЕНЫ'}`);
                console.log(`   Создан: ${row.created_at}`);
            });
        }
        
        // Проверяем продавцов с Telegram
        console.log('\n🔗 Продавцы с Telegram:');
        const sellersResult = await query(`
            SELECT id, first_name, last_name, telegram_chat_id, tg_notifications_enabled
            FROM users 
            WHERE role = 'seller' AND telegram_chat_id IS NOT NULL
        `);
        
        if (sellersResult.rows.length === 0) {
            console.log('❌ Нет продавцов с привязанным Telegram');
        } else {
            sellersResult.rows.forEach((seller, index) => {
                console.log(`\n${index + 1}. ${seller.first_name} ${seller.last_name}`);
                console.log(`   Telegram Chat ID: ${seller.telegram_chat_id}`);
                console.log(`   Уведомления: ${seller.tg_notifications_enabled ? 'ВКЛЮЧЕНЫ' : 'ОТКЛЮЧЕНЫ'}`);
            });
        }
        
        // Проверяем логи уведомлений
        console.log('\n📝 Логи уведомлений (последние 5):');
        try {
            const logsResult = await query(`
                SELECT * FROM telegram_notification_logs 
                ORDER BY created_at DESC 
                LIMIT 5
            `);
            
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
        
    } catch (error) {
        console.error('❌ Ошибка проверки:', error.message);
    } finally {
        process.exit(0);
    }
}

checkBookings();
