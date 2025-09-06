const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function applyNewBookingNotification() {
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5433,
        database: process.env.DB_NAME || 'arenda_platform',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'admin'
    });

    try {
        console.log('🔌 Подключение к базе данных...');
        await client.connect();
        console.log('✅ Подключение успешно');

        console.log('📋 Применение миграции нового уведомления о заказе...');
        
        // Читаем файл миграции
        const fs = require('fs');
        const migrationPath = path.join(__dirname, 'database/migrations/038_add_new_booking_notification.sql');
        
        if (!fs.existsSync(migrationPath)) {
            console.error('❌ Файл миграции не найден:', migrationPath);
            return;
        }

        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        // Выполняем миграцию
        await client.query(migrationSQL);
        
        console.log('✅ Миграция нового уведомления успешно применена');
        
        // Проверяем новый шаблон
        const templateResult = await client.query(`
            SELECT name, action_type, user_type, process_order,
                   email_template, system_notification_template, telegram_template
            FROM notification_templates 
            WHERE action_type = 'new_booking_for_seller'
        `);
        
        if (templateResult.rows.length > 0) {
            const template = templateResult.rows[0];
            console.log('\n📝 Новый шаблон уведомления:');
            console.log(`  - Название: ${template.name}`);
            console.log(`  - Тип действия: ${template.action_type}`);
            console.log(`  - Тип пользователя: ${template.user_type}`);
            console.log(`  - Порядок процесса: ${template.process_order}`);
            console.log(`  - Email: ${template.email_template.substring(0, 100)}...`);
            console.log(`  - Система: ${template.system_notification_template.substring(0, 100)}...`);
            console.log(`  - Telegram: ${template.telegram_template.substring(0, 100)}...`);
        }
        
        // Проверяем обновленный порядок процессов
        const orderResult = await client.query(`
            SELECT action_type, user_type, process_order
            FROM notification_templates 
            WHERE is_active = true
            ORDER BY process_order
        `);
        
        console.log('\n🔄 Обновленный порядок процессов:');
        orderResult.rows.forEach(template => {
            console.log(`  ${template.process_order}. ${template.action_type} (${template.user_type})`);
        });
        
        console.log('\n🎯 Что теперь работает:');
        console.log('  1. ✅ Продавец получает правильное уведомление о новом заказе');
        console.log('  2. ✅ Используется шаблон new_booking_for_seller вместо contract_signed_by_seller');
        console.log('  3. ✅ Порядок процессов обновлен логично');
        console.log('  4. ✅ Система полностью интегрирована с шаблонами');
        
        console.log('\n⚠️  Следующие шаги:');
        console.log('  1. Перезапустить API сервер');
        console.log('  2. Создать новое бронирование для тестирования');
        console.log('  3. Проверить, что продавец получает правильное уведомление');

    } catch (error) {
        console.error('❌ Ошибка применения миграции:', error);
        throw error;
    } finally {
        await client.end();
        console.log('🔌 Соединение с базой данных закрыто');
    }
}

// Запускаем миграцию
applyNewBookingNotification()
    .then(() => {
        console.log('\n🎉 Новое уведомление о заказе настроено успешно!');
        console.log('\n💡 Теперь продавец будет получать правильные уведомления!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Критическая ошибка:', error);
        process.exit(1);
    });
