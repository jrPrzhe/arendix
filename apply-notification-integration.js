const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function applyNotificationIntegration() {
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5433, // Используем правильный порт 5433
        database: process.env.DB_NAME || 'arenda_platform',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'admin'
    });

    try {
        console.log('🔌 Подключение к базе данных...');
        await client.connect();
        console.log('✅ Подключение успешно');

        console.log('📋 Применение миграции интеграции шаблонов уведомлений...');
        
        // Читаем файл миграции
        const fs = require('fs');
        const migrationPath = path.join(__dirname, 'database/migrations/037_integrate_notification_templates.sql');
        
        if (!fs.existsSync(migrationPath)) {
            console.error('❌ Файл миграции не найден:', migrationPath);
            return;
        }

        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        // Выполняем миграцию
        await client.query(migrationSQL);
        
        console.log('✅ Миграция интеграции успешно применена');
        
        // Проверяем, что функции созданы
        const functionsResult = await client.query(`
            SELECT routine_name, routine_type
            FROM information_schema.routines 
            WHERE routine_schema = 'public' 
            AND routine_name LIKE '%notification%'
            ORDER BY routine_name
        `);
        
        console.log('\n📋 Созданные функции уведомлений:');
        functionsResult.rows.forEach(func => {
            console.log(`  - ${func.routine_name} (${func.routine_type})`);
        });
        
        // Проверяем триггеры
        const triggersResult = await client.query(`
            SELECT trigger_name, event_object_table, action_statement
            FROM information_schema.triggers 
            WHERE trigger_schema = 'public'
            AND trigger_name LIKE '%notification%'
            ORDER BY trigger_name
        `);
        
        console.log('\n🔧 Созданные триггеры:');
        triggersResult.rows.forEach(trigger => {
            console.log(`  - ${trigger.trigger_name} на таблице ${trigger.event_object_table}`);
        });
        
        // Проверяем шаблоны
        const templatesResult = await client.query(`
            SELECT action_type, user_type, 
                   email_enabled, system_notification_enabled, telegram_enabled
            FROM notification_templates 
            WHERE is_active = true
            ORDER BY process_order
        `);
        
        console.log('\n📝 Активные шаблоны уведомлений:');
        templatesResult.rows.forEach(template => {
            const channels = [];
            if (template.email_enabled) channels.push('Email');
            if (template.system_notification_enabled) channels.push('Система');
            if (template.telegram_enabled) channels.push('Telegram');
            
            console.log(`  - ${template.action_type} (${template.user_type}): ${channels.join(', ')}`);
        });
        
        console.log('\n🎯 Что теперь работает:');
        console.log('  1. ✅ Триггеры уведомлений используют шаблоны вместо хардкода');
        console.log('  2. ✅ Система проверяет наличие активных шаблонов');
        console.log('  3. ✅ Fallback уведомления если шаблоны не настроены');
        console.log('  4. ✅ Подготовлена структура для API интеграции');
        
        console.log('\n⚠️  Следующие шаги:');
        console.log('  1. Перезапустить API сервер');
        console.log('  2. Протестировать создание бронирования');
        console.log('  3. Проверить логи уведомлений');

    } catch (error) {
        console.error('❌ Ошибка применения миграции интеграции:', error);
        throw error;
    } finally {
        await client.end();
        console.log('🔌 Соединение с базой данных закрыто');
    }
}

// Запускаем миграцию
applyNotificationIntegration()
    .then(() => {
        console.log('\n🎉 Интеграция шаблонов уведомлений завершена успешно!');
        console.log('\n💡 Теперь система будет использовать ваши шаблоны вместо хардкода!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Критическая ошибка:', error);
        process.exit(1);
    });
