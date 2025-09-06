const { query } = require('./src/config/database');
require('dotenv').config();

async function checkSellersTelegram() {
    try {
        console.log('🔍 Проверка всех продавцов и их Telegram статуса...\n');
        
        // Получаем всех продавцов
        const result = await query(`
            SELECT id, first_name, last_name, email, 
                   telegram_chat_id, tg_notifications_enabled,
                   created_at
            FROM users 
            WHERE role = 'seller'
            ORDER BY created_at DESC
        `);
        
        if (result.rows.length === 0) {
            console.log('❌ Продавцы не найдены');
            return;
        }
        
        console.log(`📊 Найдено продавцов: ${result.rows.length}\n`);
        
        let telegramConnected = 0;
        let notificationsEnabled = 0;
        
        result.rows.forEach((seller, index) => {
            console.log(`${index + 1}. ${seller.first_name} ${seller.last_name}`);
            console.log(`   Email: ${seller.email}`);
            console.log(`   Telegram: ${seller.telegram_chat_id ? `Привязан (${seller.telegram_chat_id})` : 'НЕ ПРИВЯЗАН'}`);
            console.log(`   Уведомления: ${seller.tg_notifications_enabled ? 'ВКЛЮЧЕНЫ' : 'ОТКЛЮЧЕНЫ'}`);
            console.log(`   Создан: ${seller.created_at}`);
            
            if (seller.telegram_chat_id) {
                telegramConnected++;
                if (seller.tg_notifications_enabled) {
                    notificationsEnabled++;
                }
            }
            
            console.log('');
        });
        
        console.log('📈 Статистика:');
        console.log(`   • Всего продавцов: ${result.rows.length}`);
        console.log(`   • Привязано к Telegram: ${telegramConnected}`);
        console.log(`   • Уведомления включены: ${notificationsEnabled}`);
        console.log(`   • Не привязано к Telegram: ${result.rows.length - telegramConnected}`);
        
        if (result.rows.length - telegramConnected > 0) {
            console.log('\n💡 Для привязки к Telegram:');
            console.log('   1. Продавец должен написать боту @ww_parking_bot команду /start');
            console.log('   2. В личном кабинете продавца нажать "Подключить Telegram"');
            console.log('   3. Отправить 6-значный код боту');
            console.log('   4. После привязки уведомления будут приходить автоматически');
        }
        
    } catch (error) {
        console.error('❌ Ошибка проверки:', error.message);
    } finally {
        process.exit(0);
    }
}

checkSellersTelegram();
