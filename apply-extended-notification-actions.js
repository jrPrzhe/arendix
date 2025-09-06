const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function applyExtendedNotificationActions() {
    const client = new Client({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: process.env.DB_NAME || 'arenda_platform',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'password'
    });

    try {
        console.log('🔌 Подключение к базе данных...');
        await client.connect();
        console.log('✅ Подключение успешно');

        console.log('📋 Применение расширенной миграции типов действий...');
        
        // Читаем файл миграции
        const fs = require('fs');
        const migrationPath = path.join(__dirname, 'database/migrations/036_extended_notification_actions.sql');
        
        if (!fs.existsSync(migrationPath)) {
            console.error('❌ Файл миграции не найден:', migrationPath);
            return;
        }

        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        // Выполняем миграцию
        await client.query(migrationSQL);
        
        console.log('✅ Расширенная миграция успешно применена');
        
        // Проверяем, что новые шаблоны добавлены
        const checkResult = await client.query(`
            SELECT COUNT(*) as count 
            FROM notification_templates
        `);
        
        console.log(`📊 Всего шаблонов в системе: ${checkResult.rows[0].count}`);
        
        // Показываем все типы действий
        const actionsResult = await client.query(`
            SELECT action_type, name, user_type, process_order
            FROM notification_templates
            ORDER BY process_order
        `);
        
        console.log('\n📝 Все доступные типы действий:');
        actionsResult.rows.forEach(template => {
            console.log(`  ${template.process_order}. ${template.name} (${template.user_type} - ${template.action_type})`);
        });

        // Показываем новые переменные в шаблонах
        console.log('\n🔍 Новые переменные в шаблонах:');
        console.log('  - {amount} - сумма оплаты/возврата');
        console.log('  - {dispute_reason} - причина спора');
        console.log('  - {resolution} - решение спора/тикета');
        console.log('  - {admin_name} - имя администратора');
        console.log('  - {product_name} - название товара');
        console.log('  - {rating} - рейтинг отзыва');
        console.log('  - {review_text} - текст отзыва');
        console.log('  - {ticket_id} - ID тикета поддержки');
        console.log('  - {user_name} - имя пользователя');
        console.log('  - {ticket_subject} - тема тикета');
        console.log('  - {priority} - приоритет тикета');

    } catch (error) {
        console.error('❌ Ошибка применения расширенной миграции:', error);
        throw error;
    } finally {
        await client.end();
        console.log('🔌 Соединение с базой данных закрыто');
    }
}

// Запускаем миграцию
applyExtendedNotificationActions()
    .then(() => {
        console.log('🎉 Расширенная миграция завершена успешно');
        console.log('\n💡 Теперь в админ панели доступны все 16 типов бизнес-процессов!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Критическая ошибка:', error);
        process.exit(1);
    });
