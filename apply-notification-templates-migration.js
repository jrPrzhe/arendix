const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function applyNotificationTemplatesMigration() {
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

        console.log('📋 Применение миграции шаблонов уведомлений...');
        
        // Читаем файл миграции
        const fs = require('fs');
        const migrationPath = path.join(__dirname, 'database/migrations/035_notification_templates.sql');
        
        if (!fs.existsSync(migrationPath)) {
            console.error('❌ Файл миграции не найден:', migrationPath);
            return;
        }

        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        // Выполняем миграцию
        await client.query(migrationSQL);
        
        console.log('✅ Миграция успешно применена');
        
        // Проверяем, что таблица создана
        const checkResult = await client.query(`
            SELECT COUNT(*) as count 
            FROM notification_templates
        `);
        
        console.log(`📊 Создано шаблонов: ${checkResult.rows[0].count}`);
        
        // Показываем структуру таблицы
        const structureResult = await client.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'notification_templates'
            ORDER BY ordinal_position
        `);
        
        console.log('\n🏗️ Структура таблицы notification_templates:');
        structureResult.rows.forEach(row => {
            console.log(`  ${row.column_name}: ${row.data_type} ${row.is_nullable === 'NO' ? '(NOT NULL)' : ''}`);
        });
        
        // Показываем созданные шаблоны
        const templatesResult = await client.query(`
            SELECT name, user_type, action_type, process_order
            FROM notification_templates
            ORDER BY process_order
        `);
        
        console.log('\n📝 Созданные шаблоны:');
        templatesResult.rows.forEach(template => {
            console.log(`  ${template.process_order}. ${template.name} (${template.user_type} - ${template.action_type})`);
        });

    } catch (error) {
        console.error('❌ Ошибка применения миграции:', error);
        
        if (error.code === '42P07') {
            console.log('ℹ️ Таблица уже существует, пропускаем создание');
        } else {
            throw error;
        }
    } finally {
        await client.end();
        console.log('🔌 Соединение с базой данных закрыто');
    }
}

// Запускаем миграцию
applyNotificationTemplatesMigration()
    .then(() => {
        console.log('🎉 Миграция завершена успешно');
        process.exit(0);
    })
    .catch((error) => {
        console.error('💥 Критическая ошибка:', error);
        process.exit(1);
    });
