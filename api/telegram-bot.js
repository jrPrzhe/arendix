const TelegramBot = require('node-telegram-bot-api');
const { query } = require('./src/config/database');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Проверяем наличие токена
if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.error('❌ TELEGRAM_BOT_TOKEN не найден в .env файле');
    process.exit(1);
}

// Создаем экземпляр бота
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

console.log('🤖 Telegram бот запущен...');
console.log('📱 Бот готов к работе!');

// Обработка команды /start
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const username = msg.from.username;
    
    console.log(`👤 Новый пользователь: @${username} (${chatId})`);
    
    const welcomeMessage = `
🎉 Добро пожаловать в бот площадки аренды декораций!

Для подключения к вашему аккаунту продавца:
1️⃣ Перейдите в личный кабинет на сайте
2️⃣ Откройте вкладку "Telegram"
3️⃣ Нажмите "Подключить Telegram"
4️⃣ Скопируйте полученный код
5️⃣ Отправьте его мне

Или просто отправьте команду /bind для получения инструкций.
    `.trim();
    
    bot.sendMessage(chatId, welcomeMessage);
});

// Обработка команды /bind
bot.onText(/\/bind/, async (msg) => {
    const chatId = msg.chat.id;
    
    const bindMessage = `
🔗 Как подключить Telegram к аккаунту продавца:

1️⃣ Войдите в личный кабинет на сайте
2️⃣ Перейдите на вкладку "📱 Telegram"
3️⃣ Нажмите кнопку "Подключить Telegram"
4️⃣ Скопируйте 6-значный код
5️⃣ Отправьте код мне в чат

После этого вы будете получать уведомления о:
• Новых заказах
• Изменениях статуса заказов
• Новых сообщениях от клиентов
• Системных уведомлениях
    `.trim();
    
    bot.sendMessage(chatId, bindMessage);
});

// Обработка 6-значных кодов для привязки
bot.onText(/^(\d{6})$/, async (msg, match) => {
    const chatId = msg.chat.id;
    const code = match[1];
    const username = msg.from.username;
    
    console.log(`🔐 Попытка привязки: код ${code} от @${username} (${chatId})`);
    
    try {
        // Проверяем код в базе данных
        const result = await query(`
            SELECT 
                tbc.id,
                tbc.user_id,
                tbc.expires_at,
                tbc.used,
                u.first_name,
                u.last_name,
                u.email
            FROM telegram_binding_codes tbc
            JOIN users u ON tbc.user_id = u.id
            WHERE tbc.code = $1 
            AND tbc.expires_at > NOW() 
            AND tbc.used = false
        `, [code]);
        
        if (result.rows.length === 0) {
            bot.sendMessage(chatId, 
                '❌ Код недействителен или истек. Попробуйте сгенерировать новый код в личном кабинете.'
            );
            return;
        }
        
        const bindingCode = result.rows[0];
        
        // Проверяем, не привязан ли уже этот chat_id
        const existingUser = await query(`
            SELECT id, first_name, last_name 
            FROM users 
            WHERE telegram_chat_id = $1
        `, [chatId]);
        
        if (existingUser.rows.length > 0) {
            bot.sendMessage(chatId, 
                '⚠️ Этот Telegram-аккаунт уже привязан к другому пользователю.'
            );
            return;
        }
        
        // Привязываем аккаунт
        await query(`
            UPDATE users 
            SET telegram_chat_id = $1, telegram_username = $2
            WHERE id = $3
        `, [chatId, username, bindingCode.user_id]);
        
        // Помечаем код как использованный
        await query(`
            UPDATE telegram_binding_codes 
            SET used = true 
            WHERE id = $1
        `, [bindingCode.id]);
        
        const successMessage = `
✅ Аккаунт успешно привязан!

👤 Пользователь: ${bindingCode.first_name} ${bindingCode.last_name}
📧 Email: ${bindingCode.email}
🔗 Telegram: @${username}

Теперь вы будете получать уведомления о:
• Новых заказах
• Изменениях статуса
• Новых сообщениях
• Системных событиях

Для отключения уведомлений используйте команду /notifications
        `.trim();
        
        bot.sendMessage(chatId, successMessage);
        
        console.log(`✅ Аккаунт привязан: ${bindingCode.first_name} ${bindingCode.last_name} -> @${username} (${chatId})`);
        
    } catch (error) {
        console.error('❌ Ошибка привязки:', error);
        bot.sendMessage(chatId, 
            '❌ Произошла ошибка при привязке аккаунта. Попробуйте позже или обратитесь в поддержку.'
        );
    }
});

// Обработка команды /notifications
bot.onText(/\/notifications/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        const user = await query(`
            SELECT first_name, last_name, tg_notifications_enabled
            FROM users 
            WHERE telegram_chat_id = $1
        `, [chatId]);
        
        if (user.rows.length === 0) {
            bot.sendMessage(chatId, 
                '❌ Ваш аккаунт не привязан к Telegram. Сначала привяжите аккаунт.'
            );
            return;
        }
        
        const userData = user.rows[0];
        const currentStatus = userData.tg_notifications_enabled ? 'включены' : 'отключены';
        const newStatus = userData.tg_notifications_enabled ? 'отключить' : 'включить';
        
        const message = `
🔔 Настройки уведомлений

👤 Пользователь: ${userData.first_name} ${userData.last_name}
📱 Статус: ${currentStatus}

Для изменения статуса используйте команду:
/${newStatus === 'включить' ? 'enable' : 'disable'}_notifications

Или измените настройки в личном кабинете на сайте.
        `.trim();
        
        bot.sendMessage(chatId, message);
        
    } catch (error) {
        console.error('❌ Ошибка получения настроек:', error);
        bot.sendMessage(chatId, '❌ Ошибка получения настроек уведомлений.');
    }
});

// Включение уведомлений
bot.onText(/\/enable_notifications/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        await query(`
            UPDATE users 
            SET tg_notifications_enabled = true 
            WHERE telegram_chat_id = $1
        `, [chatId]);
        
        bot.sendMessage(chatId, '✅ Уведомления включены!');
        console.log(`🔔 Уведомления включены для ${chatId}`);
        
    } catch (error) {
        console.error('❌ Ошибка включения уведомлений:', error);
        bot.sendMessage(chatId, '❌ Ошибка включения уведомлений.');
    }
});

// Отключение уведомлений
bot.onText(/\/disable_notifications/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        await query(`
            UPDATE users 
            SET tg_notifications_enabled = false 
            WHERE telegram_chat_id = $1
        `, [chatId]);
        
        bot.sendMessage(chatId, '🔕 Уведомления отключены!');
        console.log(`🔕 Уведомления отключены для ${chatId}`);
        
    } catch (error) {
        console.error('❌ Ошибка отключения уведомлений:', error);
        bot.sendMessage(chatId, '❌ Ошибка отключения уведомлений.');
    }
});

// Обработка команды /help
bot.onText(/\/help/, (msg) => {
    const chatId = msg.chat.id;
    
    const helpMessage = `
📚 Доступные команды:

/start - Начать работу с ботом
/bind - Инструкции по привязке аккаунта
/notifications - Просмотр настроек уведомлений
/enable_notifications - Включить уведомления
/disable_notifications - Отключить уведомления
/help - Показать эту справку

💡 Для привязки аккаунта:
1. Сгенерируйте код в личном кабинете
2. Отправьте 6-значный код боту
3. Готово! Уведомления будут приходить автоматически
    `.trim();
    
    bot.sendMessage(chatId, helpMessage);
});

// Обработка ошибок
bot.on('error', (error) => {
    console.error('❌ Ошибка бота:', error);
});

bot.on('polling_error', (error) => {
    console.error('❌ Ошибка polling:', error);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Остановка бота...');
    bot.stopPolling();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Остановка бота...');
    bot.stopPolling();
    process.exit(0);
});
