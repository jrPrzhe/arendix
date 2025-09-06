const notificationService = require('../services/notificationService');
const notificationTemplateService = require('../services/notificationTemplateService');
const { query } = require('../config/database');

class NotificationIntegrationController {
    
    /**
     * Отправить уведомление о создании бронирования
     */
    async sendBookingCreatedNotification(req, res) {
        try {
            console.log('🚀 sendBookingCreatedNotification вызван с данными:', req.body);
            
            const { booking_id, client_id, seller_id, product_id } = req.body;
            
            if (!booking_id || !client_id || !seller_id || !product_id) {
                console.log('❌ Отсутствуют обязательные параметры');
                return res.status(400).json({
                    success: false,
                    error: 'Необходимы все параметры: booking_id, client_id, seller_id, product_id'
                });
            }
            
            console.log('✅ Все параметры присутствуют');
            
            // Получаем данные пользователей и товара
            console.log('🔍 Запрос данных клиента...');
            const clientResult = await query('SELECT first_name, last_name, email FROM users WHERE id = $1', [client_id]);
            console.log('📊 Результат клиента:', clientResult.rows.length, 'записей');
            
            console.log('🔍 Запрос данных продавца...');
            const sellerResult = await query('SELECT first_name, last_name, email FROM users WHERE id = $1', [seller_id]);
            console.log('📊 Результат продавца:', sellerResult.rows.length, 'записей');
            
            console.log('🔍 Запрос данных товара...');
            const productResult = await query('SELECT title FROM products WHERE id = $1', [product_id]);
            console.log('📊 Результат товара:', productResult.rows.length, 'записей');
            
            console.log('🔍 Запрос данных бронирования...');
            const bookingResult = await query('SELECT start_date, end_date, total_amount FROM bookings WHERE id = $1', [booking_id]);
            console.log('📊 Результат бронирования:', bookingResult.rows.length, 'записей');
            
            if (clientResult.rows.length === 0 || sellerResult.rows.length === 0 || productResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Пользователи или товар не найдены'
                });
            }
            
            const client = clientResult.rows[0];
            const seller = sellerResult.rows[0];
            const product = productResult.rows[0];
            const booking = bookingResult.rows[0];
            
            // Формируем данные для шаблонов
            const notificationData = {
                client_name: `${client.first_name} ${client.last_name}`.trim(),
                seller_name: `${seller.first_name} ${seller.last_name}`.trim(),
                product_name: product.title,
                booking_id: booking_id,
                start_date: booking.start_date,
                end_date: booking.end_date,
                amount: booking.total_amount
            };
            
            console.log('🚀 Отправка уведомления о создании бронирования:', {
                booking_id,
                client_name: `${client.first_name} ${client.last_name}`.trim(),
                seller_name: `${seller.first_name} ${seller.last_name}`.trim()
            });
            
            // Отправляем уведомление клиенту
            const clientNotification = await notificationService.sendMultiChannelNotification(
                client_id,
                client.email,
                null, // TODO: добавить telegram_chat_id
                'booking_created',
                'client',
                notificationData
            );
            
            // Отправляем уведомление продавцу
            const sellerNotification = await notificationService.sendMultiChannelNotification(
                seller_id,
                seller.email,
                null, // TODO: добавить telegram_chat_id
                'new_booking_for_seller',
                'seller',
                notificationData
            );
            
            return res.json({
                success: true,
                message: 'Уведомления о создании бронирования отправлены',
                data: {
                    client_notification: clientNotification,
                    seller_notification: sellerNotification
                }
            });
            
        } catch (error) {
            console.error('❌ Ошибка отправки уведомления о создании бронирования:', error);
            return res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера'
            });
        }
    }
    
    /**
     * Отправить уведомление о подтверждении бронирования
     */
    async sendBookingConfirmedNotification(req, res) {
        try {
            const { booking_id, client_id, seller_id, product_id } = req.body;
            
            if (!booking_id || !client_id || !seller_id || !product_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Необходимы все параметры: booking_id, client_id, seller_id, product_id'
                });
            }
            
            // Получаем данные
            const clientResult = await query('SELECT first_name, last_name, email FROM users WHERE id = $1', [client_id]);
            const sellerResult = await query('SELECT first_name, last_name, email FROM users WHERE id = $1', [seller_id]);
            const productResult = await query('SELECT title FROM products WHERE id = $1', [product_id]);
            const bookingResult = await query('SELECT start_date, end_date, total_amount FROM bookings WHERE id = $1', [booking_id]);
            
            if (clientResult.rows.length === 0 || sellerResult.rows.length === 0 || productResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Пользователи или товар не найдены'
                });
            }
            
            const client = clientResult.rows[0];
            const seller = sellerResult.rows[0];
            const product = productResult.rows[0];
            const booking = bookingResult.rows[0];
            
            const notificationData = {
                client_name: `${client.first_name} ${client.last_name}`.trim(),
                seller_name: `${seller.first_name} ${seller.last_name}`.trim(),
                product_name: product.title,
                booking_id: booking_id,
                start_date: booking.start_date,
                end_date: booking.end_date,
                amount: booking.total_amount
            };
            
            console.log('✅ Отправка уведомления о подтверждении бронирования:', {
                booking_id,
                client_name: `${client.first_name} ${client.last_name}`.trim(),
                seller_name: `${seller.first_name} ${seller.last_name}`.trim()
            });
            
            // Уведомление продавцу о подтверждении
            const sellerNotification = await notificationService.sendMultiChannelNotification(
                seller_id,
                seller.email,
                null,
                'booking_confirmed',
                'seller',
                notificationData
            );
            
            // Уведомление клиенту о подтверждении
            const clientNotification = await notificationService.sendMultiChannelNotification(
                client_id,
                client.email,
                null,
                'booking_confirmed_client',
                'client',
                notificationData
            );
            
            return res.json({
                success: true,
                message: 'Уведомления о подтверждении бронирования отправлены',
                data: {
                    seller_notification: sellerNotification,
                    client_notification: clientNotification
                }
            });
            
        } catch (error) {
            console.error('❌ Ошибка отправки уведомления о подтверждении бронирования:', error);
            return res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера'
            });
        }
    }
    
    /**
     * Отправить уведомление о завершении аренды
     */
    async sendRentalCompletedNotification(req, res) {
        try {
            const { booking_id, client_id, seller_id, product_id } = req.body;
            
            if (!booking_id || !client_id || !seller_id || !product_id) {
                return res.status(400).json({
                    success: false,
                    error: 'Необходимы все параметры: booking_id, client_id, seller_id, product_id'
                });
            }
            
            // Получаем данные
            const clientResult = await query('SELECT first_name, last_name, email FROM users WHERE id = $1', [client_id]);
            const sellerResult = await query('SELECT first_name, last_name, email FROM users WHERE id = $1', [seller_id]);
            const productResult = await query('SELECT title FROM products WHERE id = $1', [product_id]);
            const bookingResult = await query('SELECT start_date, end_date, total_amount FROM bookings WHERE id = $1', [booking_id]);
            
            if (clientResult.rows.length === 0 || sellerResult.rows.length === 0 || productResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    error: 'Пользователи или товар не найдены'
                });
            }
            
            const client = clientResult.rows[0];
            const seller = sellerResult.rows[0];
            const product = productResult.rows[0];
            const booking = bookingResult.rows[0];
            
            const notificationData = {
                client_name: `${client.first_name} ${client.last_name}`.trim(),
                seller_name: `${seller.first_name} ${seller.last_name}`.trim(),
                product_name: product.title,
                booking_id: booking_id,
                start_date: booking.start_date,
                end_date: booking.end_date,
                amount: booking.total_amount
            };
            
            console.log('🏁 Отправка уведомления о завершении аренды:', {
                booking_id,
                client_name: `${client.first_name} ${client.last_name}`.trim(),
                seller_name: `${seller.first_name} ${seller.last_name}`.trim()
            });
            
            // Уведомление клиенту о завершении
            const clientNotification = await notificationService.sendMultiChannelNotification(
                client_id,
                client.email,
                null,
                'rental_completed',
                'client',
                notificationData
            );
            
            return res.json({
                success: true,
                message: 'Уведомление о завершении аренды отправлено',
                data: {
                    client_notification: clientNotification
                }
            });
            
        } catch (error) {
            console.error('❌ Ошибка отправки уведомления о завершении аренды:', error);
            return res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера'
            });
        }
    }
    
    /**
     * Получить статус интеграции шаблонов
     */
    async getIntegrationStatus(req, res) {
        try {
            console.log('🔍 Получение статуса интеграции...');
            
            const templates = await notificationTemplateService.getAllActiveTemplates();
            console.log('✅ Шаблоны получены:', templates.length);
            
            // Пока убираем stats, так как этого метода нет
            // const stats = await notificationService.getNotificationStats();
            
            const response = {
                success: true,
                data: {
                    active_templates: templates.length,
                    templates: templates,
                    recent_notifications: [], // Пока пустой массив
                    integration_status: 'active'
                }
            };
            
            console.log('📤 Отправка ответа:', response);
            return res.json(response);
            
        } catch (error) {
            console.error('❌ Ошибка получения статуса интеграции:', error);
            console.error('📋 Stack trace:', error.stack);
            return res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера: ' + error.message
            });
        }
    }
}

module.exports = new NotificationIntegrationController();
