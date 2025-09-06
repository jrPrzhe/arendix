const { query } = require('./src/config/database');
require('dotenv').config();

async function checkBookingChanges() {
    try {
        const bookingId = '00530dc1-d78b-40ed-af04-c64a97312ac2';
        
        console.log(`🔍 Проверка всех изменений заказа ${bookingId}...\n`);
        
        // Проверяем текущее состояние заказа
        const result = await query(`
            SELECT b.id, b.status, b.created_at, b.client_signed_at, b.seller_signed_at,
                   b.updated_at, b.completed_at, b.item_returned_at,
                   b.client_contract_data, b.seller_contract_data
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
        console.log(`   Возвращен: ${booking.item_returned_at || 'НЕТ'}`);
        
        // Проверяем данные договора
        console.log('\n📄 Данные договора:');
        if (booking.client_contract_data) {
            console.log('   ✅ Клиент подписал договор');
        } else {
            console.log('   ❌ Клиент не подписал договор');
        }
        
        if (booking.seller_contract_data) {
            console.log('   ✅ Продавец подписал договор');
        } else {
            console.log('   ❌ Продавец не подписал договор');
        }
        
        // Анализируем проблему
        console.log('\n🔍 Анализ проблемы:');
        
        if (booking.status === 'completed' && !booking.seller_signed_at) {
            console.log('🚨 КРИТИЧЕСКАЯ ПРОБЛЕМА:');
            console.log('   • Заказ завершен (completed)');
            console.log('   • Но продавец НЕ подписал договор');
            console.log('   • Это нарушает бизнес-логику!');
            console.log('');
            console.log('💡 Что должно было произойти:');
            console.log('   1. Клиент подписывает договор → pending');
            console.log('   2. Продавец подписывает договор → confirmed');
            console.log('   3. Продавец начинает выполнение → in_progress');
            console.log('   4. Продавец завершает заказ → completed');
            console.log('');
            console.log('❌ Что произошло на самом деле:');
            console.log('   1. Клиент подписал договор → pending ✅');
            console.log('   2. Продавец НЕ подписал договор ❌');
            console.log('   3. Статус изменился на completed ❌ (В ОБХОД ЛОГИКИ!)');
        }
        
        // Проверяем, есть ли логи уведомлений
        console.log('\n📝 Проверяем логи уведомлений...');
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
        
        console.log('\n🎯 Рекомендации:');
        console.log('1. ❌ НЕМЕДЛЕННО исправить статус заказа на "pending"');
        console.log('2. 🔍 Найти, кто и как изменил статус в обход логики');
        console.log('3. ✅ Убедиться, что все изменения идут через стандартные функции');
        console.log('4. 📱 Проверить, что уведомления работают корректно');
        
    } catch (error) {
        console.error('❌ Ошибка проверки:', error.message);
    } finally {
        process.exit(0);
    }
}

checkBookingChanges();
