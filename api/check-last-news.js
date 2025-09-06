const db = require('./src/config/database');
const telegramService = require('./src/services/telegramNewsService');

async function checkLastNews() {
    try {
        console.log('🔍 Проверяем последнюю созданную новость...\n');

        // Получаем последнюю новость из базы
        const query = `
            SELECT 
                n.*,
                CONCAT(u.first_name, ' ', u.last_name) as author_name
            FROM news n
            LEFT JOIN users u ON n.author_id = u.id
            ORDER BY n.created_at DESC
            LIMIT 1
        `;
        
        const result = await db.query(query);
        
        if (result.rows.length === 0) {
            console.log('❌ Новостей в базе данных нет');
            return;
        }
        
        const news = result.rows[0];
        console.log(`✅ Последняя новость:`);
        console.log(`   ID: ${news.id}`);
        console.log(`   Заголовок: "${news.title}"`);
        console.log(`   Статус: ${news.status}`);
        console.log(`   Создана: ${news.created_at}`);
        console.log(`   Опубликована: ${news.published_at || 'не опубликована'}`);
        console.log(`   Автор: ${news.author_name || 'не указан'}`);
        console.log(`   Telegram ID: ${news.telegram_message_id || 'не отправлена'}\n`);

        // Если новость опубликована, но не отправлена в Telegram
        if (news.status === 'published' && !news.telegram_message_id) {
            console.log('📤 Новость опубликована, но не отправлена в Telegram. Отправляем...');
            try {
                await telegramService.sendNewsToTelegram(news.id);
                console.log('✅ Новость успешно отправлена в Telegram!');
            } catch (error) {
                console.error('❌ Ошибка отправки в Telegram:', error.message);
            }
        } else if (news.status === 'published' && news.telegram_message_id) {
            console.log('✅ Новость уже отправлена в Telegram');
        } else {
            console.log(`ℹ️ Новость не опубликована (статус: ${news.status})`);
        }

    } catch (error) {
        console.error('💥 Ошибка проверки:', error.message);
    } finally {
        if (db.end) {
            await db.end();
        }
    }
}

// Запуск проверки
checkLastNews();
