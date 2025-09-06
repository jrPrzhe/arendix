const { query } = require('./src/config/database');
require('dotenv').config();

async function checkBookingStatusHistory() {
    try {
        const bookingId = '00530dc1-d78b-40ed-af04-c64a97312ac2';
        
        console.log(`🔍 Проверка истории статусов заказа ${bookingId}...\n`);
        
        // Проверяем текущий статус и подписи
        const result = await query(`
            SELECT b.id, b.status, b.created_at, b.client_signed_at, b.seller_signed_at,
                   b.updated_at, b.completed_at
            FROM bookings b 
            WHERE b.id = $1
        `, [bookingId]);
        
        if (result.rows.length === 0) {
            console.log('❌ Заказ не найден');
            return;
        }
        
        const booking = result.rows[0];
        console.log('📋 Текущее состояние заказа:');
        console.log(`   ID: ${booking.id}`);
        console.log(`   Статус: ${booking.status}`);
        console.log(`   Создан: ${booking.created_at}`);
        console.log(`   Обновлен: ${booking.updated_at}`);
        console.log(`   Клиент подписал: ${booking.client_signed_at || 'НЕТ'}`);
        console.log(`   Продавец подписал: ${booking.seller_signed_at || 'НЕТ'}`);
        console.log(`   Завершен: ${booking.completed_at || 'НЕТ'}`);
        
        // Проверяем, есть ли логи изменений
        console.log('\n📝 Проверяем логи изменений...');
        
        // Проверяем таблицу уведомлений (если есть)
        try {
            const notificationsResult = await query(`
                SELECT * FROM telegram_notification_logs 
                WHERE user_id = (SELECT id FROM users WHERE telegram_chat_id = $1)
                ORDER BY created_at DESC
            `, ['440543986']); // Telegram ID продавца
            
            if (notificationsResult.rows.length === 0) {
                console.log('❌ Логов уведомлений не найдено');
            } else {
                console.log(`✅ Найдено логов уведомлений: ${notificationsResult.rows.length}`);
                notificationsResult.rows.forEach((log, index) => {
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
        
        if (booking.status === 'completed' && !booking.seller_signed_at) {
            console.log('🚨 ПРОБЛЕМА: Заказ завершен, но продавец не подписал договор!');
            console.log('💡 Это означает, что статус изменился в обход стандартного процесса');
            console.log('💡 Возможные причины:');
            console.log('   • Ручное изменение статуса в БД');
            console.log('   • Прямой SQL запрос');
            console.log('   • Другая функция, которая не вызывает уведомления');
        } else if (booking.status === 'pending') {
            console.log('✅ Заказ в ожидании подтверждения продавцом');
            console.log('💡 Должно было отправиться:');
            console.log('   • Уведомление продавцу о новом заказе (если привязан)');
        } else if (booking.status === 'confirmed') {
            console.log('✅ Заказ подтвержден продавцом');
            console.log('💡 Должно было отправиться:');
            console.log('   • Уведомление клиенту о подтверждении (если привязан)');
        }
        
        console.log('\n🎯 Рекомендации:');
        console.log('1. Проверить, как именно изменился статус на "completed"');
        console.log('2. Убедиться, что все изменения статуса идут через стандартные функции');
        console.log('3. Проверить, что уведомления вызываются в нужных местах');
        
    } catch (error) {
        console.error('❌ Ошибка проверки:', error.message);
    } finally {
        process.exit(0);
    }
}

checkBookingStatusHistory();
