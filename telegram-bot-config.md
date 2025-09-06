# Настройка Telegram-бота для интеграции

## 1. Создание бота через @BotFather

1. Откройте Telegram и найдите @BotFather
2. Отправьте команду `/newbot`
3. Введите название бота: `Площадка аренды декораций`
4. Введите username: `ww_parking_bot`
5. Сохраните полученный токен бота

## 2. Настройка Web App

1. Отправьте @BotFather команду `/setmenubutton`
2. Выберите вашего бота
3. Отправьте URL вашего Web App: `https://your-site.com/telegram-app`
4. Отправьте текст кнопки: `Открыть кабинет`

## 3. Настройка команд бота

Отправьте @BotFather команду `/setcommands` и выберите вашего бота, затем отправьте:

```
start - Начать работу с ботом
help - Помощь по использованию
orders - Мои заказы
profile - Мой профиль
cabinet - Открыть личный кабинет
```

## 4. Настройка переменных окружения

Добавьте в ваш `.env` файл:

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_BOT_USERNAME=ww_parking_bot
TELEGRAM_WEBAPP_URL=https://your-site.com/telegram-app

# JWT Secret (если не настроен)
JWT_SECRET=your_jwt_secret_here
```

## 5. Логика работы бота

### Команда /start
- Приветствует пользователя
- Если передан параметр (код привязки), обрабатывает его
- Показывает основное меню

### Команда /cabinet
- Открывает Web App с личным кабинетом
- Автоматически авторизует пользователя

### Обработка кодов привязки
- Принимает 6-значные коды
- Проверяет их валидность
- Привязывает аккаунт к Telegram

## 6. Пример кода бота (Node.js)

```javascript
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

// Обработка команды /start
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;
    
    // Проверяем, есть ли параметр (код привязки)
    if (text.includes(' ')) {
        const code = text.split(' ')[1];
        await handleBindingCode(chatId, code, msg.from.username);
    } else {
        await sendWelcomeMessage(chatId);
    }
});

// Обработка команды /cabinet
bot.onText(/\/cabinet/, async (msg) => {
    const chatId = msg.chat.id;
    const webAppUrl = process.env.TELEGRAM_WEBAPP_URL;
    
    await bot.sendMessage(chatId, 'Открываю личный кабинет...', {
        reply_markup: {
            inline_keyboard: [[
                { text: 'Открыть кабинет', web_app: { url: webAppUrl } }
            ]]
        }
    });
});

// Обработка кодов привязки
async function handleBindingCode(chatId, code, username) {
    try {
        const response = await axios.post(`${process.env.API_BASE_URL}/telegram/binding/confirm`, {
            code: code,
            chatId: chatId,
            username: username
        });
        
        if (response.data.success) {
            await bot.sendMessage(chatId, 
                '🎉 Аккаунт успешно привязан!\n\n' +
                'Теперь вы будете получать уведомления о заказах и сообщениях.\n' +
                'Используйте команду /cabinet для доступа к личному кабинету.'
            );
        } else {
            await bot.sendMessage(chatId, 
                '❌ Ошибка привязки: ' + response.data.message
            );
        }
    } catch (error) {
        await bot.sendMessage(chatId, 
            '❌ Произошла ошибка при привязке аккаунта. Попробуйте позже.'
        );
    }
}

// Приветственное сообщение
async function sendWelcomeMessage(chatId) {
    await bot.sendMessage(chatId,
        '👋 Добро пожаловать в бота площадки аренды декораций!\n\n' +
        'Для использования бота необходимо привязать ваш аккаунт продавца.\n\n' +
        '📱 Перейдите в личный кабинет на сайте и следуйте инструкциям по подключению Telegram.\n\n' +
        '🔗 После привязки используйте команду /cabinet для доступа к личному кабинету.',
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: 'Открыть сайт', url: process.env.MAIN_SITE_URL }
                ]]
            }
        }
    );
}

// Обработка ошибок
bot.on('polling_error', (error) => {
    console.error('Polling error:', error);
});

console.log('Telegram bot started');
```

## 7. Тестирование интеграции

1. **Привязка аккаунта:**
   - Войдите в личный кабинет продавца
   - Перейдите в раздел "Интеграция с Telegram"
   - Сгенерируйте код привязки
   - Отправьте код боту @ww_parking_bot

2. **Получение уведомлений:**
   - Создайте тестовый заказ
   - Проверьте получение уведомления в Telegram

3. **Web App:**
   - Отправьте команду /cabinet боту
   - Проверьте открытие Web App
   - Убедитесь в автоматической авторизации

## 8. Безопасность

- **Никогда не передавайте токен бота в клиентский код**
- **Всегда проверяйте подпись данных от Telegram Web App**
- **Используйте HTTPS для всех API-вызовов**
- **Ограничьте доступ к API только необходимыми методами**

## 9. Мониторинг и логирование

- Включите логирование всех операций с Telegram
- Мониторьте количество успешных/неуспешных уведомлений
- Отслеживайте ошибки API и их причины
- Настройте алерты при критических ошибках

## 10. Масштабирование

- Используйте очереди для отправки уведомлений
- Кэшируйте данные пользователей
- Ограничивайте частоту отправки уведомлений
- Мониторьте производительность API
