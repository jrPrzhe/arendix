#!/usr/bin/env node

/**
 * Скрипт для интеграции Telegram-уведомлений с существующими контроллерами
 * Запуск: node integrate-telegram-notifications.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Интеграция Telegram-уведомлений с существующими контроллерами...\n');

// Файлы для интеграции
const filesToIntegrate = [
    {
        path: 'api/src/controllers/bookingController.js',
        description: 'Контроллер бронирований - уведомления о новых заказах и изменениях статуса',
        integrations: [
            {
                type: 'new_order',
                location: 'После успешного создания заказа',
                code: `
// Telegram уведомление о новом заказе
try {
    const telegramNotificationService = require('../services/telegramNotificationService');
    await telegramNotificationService.sendNewOrderNotification(booking.id);
} catch (telegramError) {
    console.error('Ошибка отправки Telegram уведомления:', telegramError);
}`
            },
            {
                type: 'status_change',
                location: 'После изменения статуса заказа',
                code: `
// Telegram уведомление об изменении статуса
try {
    const telegramNotificationService = require('../services/telegramNotificationService');
    await telegramNotificationService.sendStatusChangeNotification(
        booking.id, 
        newStatus, 
        oldStatus
    );
} catch (telegramError) {
    console.error('Ошибка отправки Telegram уведомления:', telegramError);
}`
            }
        ]
    },
    {
        path: 'api/src/controllers/messageController.js',
        description: 'Контроллер сообщений - уведомления о новых сообщениях',
        integrations: [
            {
                type: 'new_message',
                location: 'После успешной отправки сообщения',
                code: `
// Telegram уведомление о новом сообщении
try {
    const telegramNotificationService = require('../services/telegramNotificationService');
    await telegramNotificationService.sendNewMessageNotification(message.id);
} catch (telegramError) {
    console.error('Ошибка отправки Telegram уведомления:', telegramError);
}`
            }
        ]
    },
    {
        path: 'api/src/controllers/notificationController.js',
        description: 'Контроллер уведомлений - интеграция с системными уведомлениями',
        integrations: [
            {
                type: 'system_notification',
                location: 'После создания системного уведомления',
                code: `
// Telegram уведомление для продавцов
try {
    const telegramNotificationService = require('../services/telegramNotificationService');
    if (notification.target_groups.includes('sellers')) {
        await telegramNotificationService.sendMassNotificationToSellers(
            notification.title,
            notification.message,
            notification.action_url
        );
    }
} catch (telegramError) {
    console.error('Ошибка отправки Telegram уведомления:', telegramError);
}`
            }
        ]
    }
];

// Функция для поиска места интеграции в файле
function findIntegrationPoint(filePath, integrationType) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        switch (integrationType) {
            case 'new_order':
                // Ищем место после создания заказа
                const createPatterns = [
                    /res\.json\(\s*{\s*success:\s*true.*?}\s*\);/,
                    /res\.status\(201\)\.json\(\s*{\s*success:\s*true.*?}\s*\);/,
                    /return res\.json\(\s*{\s*success:\s*true.*?}\s*\);/,
                    /return res\.status\(201\)\.json\(\s*{\s*success:\s*true.*?}\s*\);/,
                ];
                
                for (const pattern of createPatterns) {
                    const match = content.match(pattern);
                    if (match) {
                        return {
                            found: true,
                            position: match.index + match[0].length,
                            context: match[0]
                        };
                    }
                }
                break;
                
            case 'status_change':
                // Ищем место после обновления статуса
                const updatePatterns = [
                    /await db\.query\(.*?UPDATE.*?bookings.*?SET.*?status.*?\$/s,
                    /res\.json\(\s*{\s*success:\s*true.*?message.*?статус.*?}\s*\);/,
                    /res\.json\(\s*{\s*success:\s*true.*?status.*?}\s*\);/,
                ];
                
                for (const pattern of updatePatterns) {
                    const match = content.match(pattern);
                    if (match) {
                        return {
                            found: true,
                            position: match.index + match[0].length,
                            context: match[0]
                        };
                    }
                }
                break;
                
            case 'new_message':
                // Ищем место после создания сообщения
                const messagePatterns = [
                    /res\.json\(\s*{\s*success:\s*true.*?message.*?}\s*\);/,
                    /res\.json\(\s*{\s*success:\s*true.*?data.*?}\s*\);/,
                ];
                
                for (const pattern of messagePatterns) {
                    const match = content.match(pattern);
                    if (match) {
                        return {
                            found: true,
                            position: match.index + match[0].length,
                            context: match[0]
                        };
                    }
                }
                break;
                
            case 'system_notification':
                // Ищем место после создания системного уведомления
                const systemPatterns = [
                    /res\.json\(\s*{\s*success:\s*true.*?notification.*?}\s*\);/,
                    /res\.json\(\s*{\s*success:\s*true.*?data.*?}\s*\);/,
                ];
                
                for (const pattern of systemPatterns) {
                    const match = content.match(pattern);
                    if (match) {
                        return {
                            found: true,
                            position: match.index + match[0].length,
                            context: match[0]
                        };
                    }
                }
                break;
        }
        
        return { found: false };
    } catch (error) {
        console.error(`Ошибка чтения файла ${filePath}:`, error.message);
        return { found: false, error: error.message };
    }
}

// Функция для интеграции кода
function integrateCode(filePath, integrationPoint, code) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        // Вставляем код после найденной позиции
        const before = content.substring(0, integrationPoint.position);
        const after = content.substring(integrationPoint.position);
        
        // Добавляем отступ для кода
        const indentedCode = code.split('\n').map(line => {
            if (line.trim() === '') return '';
            return '    ' + line;
        }).join('\n');
        
        const newContent = before + '\n' + indentedCode + '\n' + after;
        
        // Создаем резервную копию
        const backupPath = filePath + '.backup';
        fs.writeFileSync(backupPath, content);
        console.log(`  📋 Создана резервная копия: ${backupPath}`);
        
        // Записываем обновленный файл
        fs.writeFileSync(filePath, newContent);
        console.log(`  ✅ Код успешно интегрирован`);
        
        return true;
    } catch (error) {
        console.error(`  ❌ Ошибка интеграции:`, error.message);
        return false;
    }
}

// Основная функция интеграции
async function integrateTelegramNotifications() {
    console.log('📁 Анализ файлов для интеграции...\n');
    
    let totalIntegrations = 0;
    let successfulIntegrations = 0;
    
    for (const file of filesToIntegrate) {
        console.log(`📄 ${file.path}`);
        console.log(`   ${file.description}\n`);
        
        if (!fs.existsSync(file.path)) {
            console.log(`   ⚠️  Файл не найден, пропускаем\n`);
            continue;
        }
        
        for (const integration of file.integrations) {
            totalIntegrations++;
            console.log(`   🔍 Поиск места для интеграции: ${integration.type}`);
            
            const integrationPoint = findIntegrationPoint(file.path, integration.type);
            
            if (!integrationPoint.found) {
                console.log(`   ⚠️  Место для интеграции не найдено автоматически`);
                console.log(`   📝 Ручная интеграция: ${integration.location}`);
                console.log(`   💻 Код для интеграции:`);
                console.log(`   ${integration.code}\n`);
            } else {
                console.log(`   ✅ Место для интеграции найдено`);
                console.log(`   📍 Контекст: ${integrationPoint.context.trim()}`);
                
                const success = integrateCode(file.path, integrationPoint, integration.code);
                if (success) {
                    successfulIntegrations++;
                }
                console.log('');
            }
        }
        
        console.log('─'.repeat(60) + '\n');
    }
    
    // Итоговая статистика
    console.log('📊 ИТОГОВАЯ СТАТИСТИКА ИНТЕГРАЦИИ');
    console.log('─'.repeat(40));
    console.log(`Всего интеграций: ${totalIntegrations}`);
    console.log(`Успешно выполнено: ${successfulIntegrations}`);
    console.log(`Требует ручной доработки: ${totalIntegrations - successfulIntegrations}\n`);
    
    if (successfulIntegrations < totalIntegrations) {
        console.log('⚠️  ВНИМАНИЕ: Некоторые интеграции требуют ручной доработки!');
        console.log('📖 См. инструкции выше для каждого файла.\n');
    }
    
    // Инструкции по ручной интеграции
    console.log('🔧 ИНСТРУКЦИИ ПО РУЧНОЙ ИНТЕГРАЦИИ');
    console.log('─'.repeat(40));
    console.log('1. Откройте файл в редакторе');
    console.log('2. Найдите указанное место для интеграции');
    console.log('3. Вставьте предоставленный код');
    console.log('4. Убедитесь в правильности отступов');
    console.log('5. Протестируйте функциональность\n');
    
    // Проверка зависимостей
    console.log('📦 ПРОВЕРКА ЗАВИСИМОСТЕЙ');
    console.log('─'.repeat(30));
    
    const packageJsonPath = 'api/package.json';
    if (fs.existsSync(packageJsonPath)) {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        const dependencies = packageJson.dependencies || {};
        
        const requiredDeps = ['axios', 'crypto'];
        for (const dep of requiredDeps) {
            if (dependencies[dep]) {
                console.log(`✅ ${dep}: ${dependencies[dep]}`);
            } else {
                console.log(`❌ ${dep}: не установлен`);
                console.log(`   Установите: npm install ${dep}`);
            }
        }
    } else {
        console.log('⚠️  package.json не найден');
    }
    
    console.log('\n🎉 Интеграция Telegram-уведомлений завершена!');
    console.log('📖 См. TELEGRAM_INTEGRATION_README.md для подробной информации.');
}

// Запуск интеграции
if (require.main === module) {
    integrateTelegramNotifications().catch(error => {
        console.error('❌ Критическая ошибка:', error);
        process.exit(1);
    });
}

module.exports = {
    integrateTelegramNotifications,
    findIntegrationPoint,
    integrateCode
};
