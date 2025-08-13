const { query } = require('../config/database');
const { createBookingStatusNotification } = require('../controllers/notificationController');

// Создание черновика бронирования
const createDraft = async (req, res) => {
  try {
    console.log('🔍 Создание черновика бронирования...');
    const { productId, startDate, endDate, quantity = 1, notes } = req.body;
    const clientId = req.user.id;

    // Проверяем, что пользователь является клиентом
    if (req.user.role !== 'client') {
      return res.status(403).json({
        success: false,
        error: 'Только клиенты могут создавать бронирования'
      });
    }

    // Получаем информацию о товаре
    const productResult = await query(`
      SELECT p.*, u.id as seller_id
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.id = $1 AND p.status = 'active'
    `, [productId]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Товар не найден или недоступен'
      });
    }

    const product = productResult.rows[0];
    const sellerId = product.seller_id;

    // Проверяем, не является ли клиент продавцом этого товара
    if (clientId === sellerId) {
      return res.status(400).json({
        success: false,
        error: 'Нельзя забронировать собственный товар'
      });
    }

    // Проверяем даты
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return res.status(400).json({
        success: false,
        error: 'Дата начала не может быть в прошлом'
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        error: 'Дата окончания должна быть позже даты начала'
      });
    }

    // Проверяем доступность товара
    const availabilityResult = await query(`
      SELECT * FROM check_product_availability($1, $2, $3, $4)
    `, [productId, startDate, endDate, quantity]);

    if (availabilityResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка проверки доступности товара'
      });
    }

    const availability = availabilityResult.rows[0];

    if (!availability.is_available) {
      // Получаем дополнительную информацию о доступности
      const availabilityInfoResult = await query(`
        SELECT * FROM get_product_availability_info($1, $2, $3)
      `, [productId, startDate, endDate]);

      const availabilityInfo = availabilityInfoResult.rows[0];
      
      let errorMessage = availability.message;
      
      if (availabilityInfo.conflicting_periods && availabilityInfo.conflicting_periods.length > 0) {
        const nextAvailable = availabilityInfo.next_available_date;
        if (nextAvailable) {
          errorMessage += `. Следующая доступная дата: ${nextAvailable.toLocaleDateString('ru-RU')}. Рекомендуется связаться с продавцом для уточнения деталей.`;
        }
      }

      return res.status(400).json({
        success: false,
        error: errorMessage,
        availabilityInfo: {
          totalQuantity: availabilityInfo.total_quantity,
          availableQuantity: availabilityInfo.available_quantity,
          bookedQuantity: availabilityInfo.booked_quantity,
          conflictingPeriods: availabilityInfo.conflicting_periods,
          nextAvailableDate: availabilityInfo.next_available_date
        }
      });
    }

    // Рассчитываем стоимость
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const dailyRate = parseFloat(product.price_per_day);
    const totalAmount = dailyRate * quantity * days;
    const depositAmount = product.deposit_amount || 0;

    // Создаем черновик бронирования
    const bookingResult = await query(`
      INSERT INTO bookings (
        product_id, client_id, seller_id, 
        start_date, end_date, total_days, 
        daily_rate, total_amount, deposit_amount,
        status, pickup_notes, quantity, created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'draft', $10, $11, NOW())
      RETURNING id, total_amount, deposit_amount
    `, [productId, clientId, sellerId, startDate, endDate, days, dailyRate, totalAmount, depositAmount, notes, quantity]);

    const booking = bookingResult.rows[0];

    console.log('✅ Черновик бронирования создан:', booking.id);

    // Создаем чат после бронирования
    try {
      const { createChatAfterBooking } = require('./messageController');
      await createChatAfterBooking(booking.id);
      console.log('✅ Чат создан после бронирования');
    } catch (chatError) {
      console.error('⚠️ Ошибка создания чата после бронирования:', chatError);
      // Не прерываем создание бронирования из-за ошибки чата
    }

    res.status(201).json({
      success: true,
      booking: {
        id: booking.id,
        totalAmount: booking.total_amount,
        depositAmount: booking.deposit_amount,
        quantity: quantity
      }
    });

  } catch (error) {
    console.error('❌ Ошибка создания черновика бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка создания бронирования'
    });
  }
};

// Ручное завершение аренды продавцом (active -> completed)
const completeBooking = async (req, res) => {
  try {
    console.log('🔍 Завершение бронирования продавцом...');
    const { bookingId } = req.params;
    const sellerId = req.user.id;

    // Проверяем права доступа и текущий статус
    const bookingCheck = await query(`
      SELECT b.id, b.status, b.seller_id
      FROM bookings b
      WHERE b.id = $1 AND b.seller_id = $2
    `, [bookingId, sellerId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];
    if (booking.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        error: 'Завершить можно только активную аренду'
      });
    }

    await query(`
      UPDATE bookings
      SET status = 'completed', updated_at = NOW()
      WHERE id = $1
    `, [bookingId]);

    try {
      await createBookingStatusNotification(bookingId, 'completed');
    } catch (notificationError) {
      console.error('⚠️ Ошибка создания уведомлений (completed):', notificationError);
    }

    res.json({
      success: true,
      message: 'Аренда завершена. Спасибо за использование платформы!'
    });

  } catch (error) {
    console.error('❌ Ошибка завершения бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка завершения бронирования'
    });
  }
};

// Отправка бронирования продавцу (клиент соглашается с договором)
const submitBooking = async (req, res) => {
  try {
    console.log('📤 Отправка бронирования продавцу...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа и статус
    const result = await query(`
      SELECT b.*, p.title as product_title, c.email as client_email
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users c ON b.client_id = c.id
      WHERE b.id = $1 AND b.client_id = $2 AND b.status = 'draft'
    `, [bookingId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено или у вас нет прав для его изменения'
      });
    }

    const booking = result.rows[0];

    // Проверяем, что клиент согласился с договором
    if (!booking.client_agreement_accepted) {
      return res.status(400).json({
        success: false,
        error: 'Необходимо согласиться с условиями договора перед отправкой'
      });
    }

    // Обновляем статус на "pending" и время согласия клиента
    await query(`
      UPDATE bookings 
      SET 
        status = 'pending',
        client_agreement_accepted_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
    `, [bookingId]);

    console.log('✅ Бронирование отправлено продавцу:', bookingId);

    // Отправляем уведомление продавцу
    try {
      const { sendNotification } = require('./notificationController');
      await sendNotification({
        userId: booking.seller_id,
        type: 'booking_submitted',
        title: 'Новое бронирование',
        message: `Клиент отправил бронирование для товара "${booking.product_title}"`,
        data: { bookingId: booking.id }
      });
    } catch (notificationError) {
      console.error('⚠️ Ошибка отправки уведомления:', notificationError);
    }

    res.json({
      success: true,
      message: 'Бронирование успешно отправлено продавцу'
    });

  } catch (error) {
    console.error('❌ Ошибка отправки бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отправки бронирования'
    });
  }
};

// Подтверждение бронирования продавцом (продавец соглашается с договором)
const confirmBooking = async (req, res) => {
  try {
    console.log('✅ Подтверждение бронирования продавцом...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа и статус
    const result = await query(`
      SELECT b.*, p.title as product_title, s.email as seller_email
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users s ON b.seller_id = s.id
      WHERE b.id = $1 AND b.seller_id = $2 AND b.status = 'pending'
    `, [bookingId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено или у вас нет прав для его изменения'
      });
    }

    const booking = result.rows[0];

    // Проверяем, что продавец согласился с договором
    if (!booking.seller_agreement_accepted) {
      return res.status(400).json({
        success: false,
        error: 'Необходимо согласиться с условиями договора перед подтверждением'
      });
    }

    // Проверяем доступность товара на указанные даты
    const availabilityResult = await query(`
      SELECT 
        p.quantity as total_quantity,
        COALESCE(
          (SELECT SUM(b2.quantity) 
           FROM bookings b2 
           WHERE b2.product_id = p.id 
           AND b2.status IN ('confirmed', 'in_progress')
           AND b2.id != $1
           AND (
             (b2.start_date <= $2 AND b2.end_date >= $2) OR
             (b2.start_date <= $3 AND b2.end_date >= $3) OR
             (b2.start_date >= $2 AND b2.end_date <= $3)
           )
          ), 0
        ) as booked_quantity
      FROM products p
      WHERE p.id = $4
    `, [bookingId, booking.start_date, booking.end_date, booking.product_id]);

    if (availabilityResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Товар не найден'
      });
    }

    const availability = availabilityResult.rows[0];
    const availableQuantity = availability.total_quantity - availability.booked_quantity;

    if (availableQuantity < booking.quantity) {
      return res.status(400).json({
        success: false,
        error: 'Недостаточно товара на указанные даты',
        availabilityInfo: {
          totalQuantity: availability.total_quantity,
          availableQuantity: availableQuantity,
          bookedQuantity: availability.booked_quantity,
          requestedQuantity: booking.quantity
        }
      });
    }

    // Обновляем статус на "confirmed" и время согласия продавца
    await query(`
      UPDATE bookings 
      SET 
        status = 'confirmed',
        seller_agreement_accepted_at = NOW(),
        confirmed_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
    `, [bookingId]);

    console.log('✅ Бронирование подтверждено продавцом:', bookingId);

    // Отправляем уведомление клиенту
    try {
      const { sendNotification } = require('./notificationController');
      await sendNotification({
        userId: booking.client_id,
        type: 'booking_confirmed',
        title: 'Бронирование подтверждено',
        message: `Продавец подтвердил ваше бронирование товара "${booking.product_title}"`,
        data: { bookingId: booking.id }
      });
    } catch (notificationError) {
      console.error('⚠️ Ошибка отправки уведомления:', notificationError);
    }

    res.json({
      success: true,
      message: 'Бронирование успешно подтверждено'
    });

  } catch (error) {
    console.error('❌ Ошибка подтверждения бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка подтверждения бронирования'
    });
  }
};

// Отклонение бронирования продавцом (pending -> rejected)
const rejectBooking = async (req, res) => {
  try {
    console.log('🔍 Отклонение бронирования продавцом...');
    const { bookingId } = req.params;
    const { reason } = req.body;
    const sellerId = req.user.id;

    // Проверяем права доступа
    const bookingCheck = await query(`
      SELECT id, status, seller_id FROM bookings 
      WHERE id = $1 AND seller_id = $2
    `, [bookingId, sellerId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Можно отклонить только ожидающее бронирование'
      });
    }

    // Обновляем статус на "отклонено"
    await query(`
      UPDATE bookings 
      SET status = 'rejected', cancellation_reason = $1, updated_at = NOW()
      WHERE id = $2
    `, [reason, bookingId]);

    console.log('✅ Бронирование отклонено продавцом');

    // Создаем уведомления об отклонении
    try {
      await createBookingStatusNotification(bookingId, 'rejected', { rejectionReason: reason || 'Причина не указана' });
      console.log('✅ Уведомления об отклонении созданы');
    } catch (notificationError) {
      console.error('⚠️ Ошибка создания уведомлений:', notificationError);
    }

    res.json({
      success: true,
      message: 'Бронирование отклонено'
    });

  } catch (error) {
    console.error('❌ Ошибка отклонения бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отклонения бронирования'
    });
  }
};

// Отмена бронирования (любой статус -> cancelled)
const cancelBooking = async (req, res) => {
  try {
    console.log('🔍 Отмена бронирования...');
    const { bookingId } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    // Проверяем права доступа
    const bookingCheck = await query(`
      SELECT id, status, client_id, seller_id FROM bookings 
      WHERE id = $1 AND (client_id = $2 OR seller_id = $2)
    `, [bookingId, userId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];

    // Проверяем, можно ли отменить
    // Разрешаем отмену до начала аренды (до active)
    const cancellableStatuses = ['draft', 'pending', 'confirmed', 'paid', 'ready'];
    if (!cancellableStatuses.includes(booking.status)) {
      return res.status(400).json({
        success: false,
        error: 'Нельзя отменить бронирование в текущем статусе'
      });
    }

    // Обновляем статус на "отменено"
    await query(`
      UPDATE bookings 
      SET status = 'cancelled', cancellation_reason = $1, cancelled_by = $2, cancelled_at = NOW(), updated_at = NOW()
      WHERE id = $3
    `, [reason, userId, bookingId]);

    console.log('✅ Бронирование отменено');

    // Создаем уведомления об отмене
    try {
      await createBookingStatusNotification(bookingId, 'cancelled', { cancellationReason: reason || 'Причина не указана' });
      console.log('✅ Уведомления об отмене созданы');
    } catch (notificationError) {
      console.error('⚠️ Ошибка создания уведомлений:', notificationError);
    }

    res.json({
      success: true,
      message: 'Бронирование отменено'
    });

  } catch (error) {
    console.error('❌ Ошибка отмены бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отмены бронирования'
    });
  }
};

// Получение списка бронирований пользователя
const getUserBookings = async (req, res) => {
  try {
    console.log('🔍 Получение списка бронирований пользователя...');
    const userId = req.user.id;
    const { status, role } = req.query;

    let whereClause = '';
    let params = [userId];

    if (role === 'client') {
      whereClause = 'WHERE b.client_id = $1';
    } else if (role === 'seller') {
      whereClause = 'WHERE b.seller_id = $1';
    } else {
      whereClause = 'WHERE b.client_id = $1 OR b.seller_id = $1';
    }

    if (status) {
      whereClause += ` AND b.status = $${params.length + 1}`;
      params.push(status);
    }

    const result = await query(`
      SELECT 
        b.id,
        b.status,
        b.start_date,
        b.end_date,
        b.total_days,
        b.total_amount,
        b.deposit_amount,
        b.pickup_notes,
        b.payment_required,
        b.created_at,
        b.confirmed_at,
        b.cancelled_at,
        b.client_id,
        b.seller_id,
        b.client_agreement_accepted,
        b.client_agreement_accepted_at,
        b.seller_agreement_accepted,
        b.seller_agreement_accepted_at,
        b.agreement_terms,
        b.agreement_version,
        p.title as product_title,
        p.id as product_id,
        p.price_per_day,
        c.first_name as client_first_name,
        c.last_name as client_last_name,
        c.email as client_email,
        s.first_name as seller_first_name,
        s.last_name as seller_last_name,
        s.email as seller_email
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      ${whereClause}
      ORDER BY b.created_at DESC
    `, params);

    console.log('✅ Бронирования получены:', result.rows.length);
    
    // Отладочная информация о каждом бронировании
    result.rows.forEach((booking, index) => {
      console.log(`📋 Бронирование ${index + 1}:`, {
        id: booking.id,
        status: booking.status,
        client_id: booking.client_id,
        seller_id: booking.seller_id,
        client_email: booking.client_email,
        seller_email: booking.seller_email,
        product_title: booking.product_title
      });
    });

    res.json({
      success: true,
      bookings: result.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения бронирований:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения списка бронирований'
    });
  }
};

// Получение детальной информации о бронировании
const getBookingDetails = async (req, res) => {
  try {
    console.log('🔍 Получение деталей бронирования...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа
    const result = await query(`
      SELECT 
        b.*,
        p.title as product_title,
        p.description as product_description,
        p.price_per_day,
        p.pickup_address,
        c.first_name as client_first_name,
        c.last_name as client_last_name,
        c.email as client_email,
        c.phone as client_phone,
        s.first_name as seller_first_name,
        s.last_name as seller_last_name,
        s.email as seller_email,
        s.phone as seller_phone,
        -- Добавляем информацию о соглашениях
        b.client_agreement_accepted,
        b.client_agreement_accepted_at,
        b.seller_agreement_accepted,
        b.seller_agreement_accepted_at,
        b.agreement_version
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = result.rows[0];

    console.log('✅ Детали бронирования получены');

    res.json({
      success: true,
      booking
    });

  } catch (error) {
    console.error('❌ Ошибка получения деталей бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения деталей бронирования'
    });
  }
};

// Сохранение договора
const saveContract = async (req, res) => {
  try {
    console.log('📋 Сохранение договора...');
    console.log('🔍 Параметры запроса:', {
      bookingId: req.params.bookingId,
      contractData: req.body.contractData,
      user: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role
      }
    });
    
    const { bookingId } = req.params;
    const { contractData } = req.body;
    const userId = req.user.id;

    // Проверяем права доступа
    const bookingResult = await query(`
      SELECT b.*, c.email as client_email, s.email as seller_email
      FROM bookings b
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingResult.rows[0];
    const userEmail = req.user.email;

    // Определяем роль пользователя
    const isClient = booking.client_email === userEmail;
    const isSeller = booking.seller_email === userEmail;

    console.log('🔍 Проверка прав доступа:', {
      userEmail,
      clientEmail: booking.client_email,
      sellerEmail: booking.seller_email,
      isClient,
      isSeller
    });

    if (!isClient && !isSeller) {
      console.log('❌ Доступ запрещен: пользователь не является участником бронирования');
      return res.status(403).json({
        success: false,
        error: 'Нет прав для работы с этим бронированием'
      });
    }

    // Создаем папку для договоров, если её нет
    const fs = require('fs');
    const path = require('path');
    const contractsDir = path.join(__dirname, '../../contracts');
    
    if (!fs.existsSync(contractsDir)) {
      fs.mkdirSync(contractsDir, { recursive: true });
    }

    // Генерируем имя файла
    const contractNumber = `ДОГ-${bookingId.toString().padStart(6, '0')}`;
    const contractDate = new Date().toLocaleDateString('ru-RU').replace(/\./g, '-');
    const fileName = `${contractNumber}_${contractDate}.json`;

    // Сохраняем данные договора
    const contractInfo = {
      bookingId: parseInt(bookingId),
      contractNumber,
      contractDate: new Date().toISOString(),
      contractData,
      clientAgreed: isClient,
      sellerAgreed: isSeller,
      clientAgreedAt: isClient ? new Date().toISOString() : null,
      sellerAgreedAt: isSeller ? new Date().toISOString() : null,
      userEmail,
      userRole: isClient ? 'client' : 'seller'
    };

    const contractPath = path.join(contractsDir, fileName);
    fs.writeFileSync(contractPath, JSON.stringify(contractInfo, null, 2));

    // Обновляем статус согласия в базе данных
    if (isClient) {
      console.log('👤 Обновляем согласие клиента в базе данных...');
      const updateResult = await query(`
        UPDATE bookings 
        SET 
          client_agreement_accepted = TRUE,
          client_agreement_accepted_at = NOW(),
          agreement_terms = $1,
          updated_at = NOW()
        WHERE id = $2
        RETURNING id, client_agreement_accepted, client_agreement_accepted_at
      `, [JSON.stringify(contractData), bookingId]);
      
      console.log('✅ Результат обновления согласия клиента:', updateResult.rows[0]);
    } else if (isSeller) {
      console.log('👤 Обновляем согласие продавца в базе данных...');
      const updateResult = await query(`
        UPDATE bookings 
        SET 
          seller_agreement_accepted = TRUE,
          seller_agreement_accepted_at = NOW(),
          agreement_terms = $1,
          updated_at = NOW()
        WHERE id = $2
        RETURNING id, seller_agreement_accepted, seller_agreement_accepted_at
      `, [JSON.stringify(contractData), bookingId]);
      
      console.log('✅ Результат обновления согласия продавца:', updateResult.rows[0]);
    }

    console.log('✅ Договор сохранен:', fileName);

    res.json({
      success: true,
      message: 'Договор успешно сохранен',
      contractInfo
    });

  } catch (error) {
    console.error('❌ Ошибка сохранения договора:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка сохранения договора'
    });
  }
};

// Получение договора
const getContract = async (req, res) => {
  try {
    console.log('📋 Получение договора...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа
    const bookingResult = await query(`
      SELECT b.*, c.email as client_email, s.email as seller_email
      FROM bookings b
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingResult.rows[0];
    const userEmail = req.user.email;

    // Определяем роль пользователя
    const isClient = booking.client_email === userEmail;
    const isSeller = booking.seller_email === userEmail;

    if (!isClient && !isSeller) {
      return res.status(403).json({
        success: false,
        error: 'Нет прав для работы с этим бронированием'
      });
    }

    // Ищем файл договора
    const fs = require('fs');
    const path = require('path');
    const contractsDir = path.join(__dirname, '../../contracts');
    
    if (!fs.existsSync(contractsDir)) {
      return res.status(404).json({
        success: false,
        error: 'Договор не найден'
      });
    }

    // Ищем файл договора по ID бронирования
    const contractFiles = fs.readdirSync(contractsDir);
    const contractFile = contractFiles.find(file => file.includes(`ДОГ-${bookingId.toString().padStart(6, '0')}`));

    if (!contractFile) {
      return res.status(404).json({
        success: false,
        error: 'Файл договора не найден'
      });
    }

    const contractPath = path.join(contractsDir, contractFile);
    const contractData = JSON.parse(fs.readFileSync(contractPath, 'utf8'));

    // Получаем полную информацию о договоре
    const contractInfo = {
      ...contractData,
      booking: {
        id: booking.id,
        status: booking.status,
        start_date: booking.start_date,
        end_date: booking.end_date,
        total_days: booking.total_days,
        total_amount: booking.total_amount,
        deposit_amount: booking.deposit_amount,
        quantity: booking.quantity
      },
      agreements: {
        client: {
          accepted: booking.client_agreement_accepted,
          acceptedAt: booking.client_agreement_accepted_at
        },
        seller: {
          accepted: booking.seller_agreement_accepted,
          acceptedAt: booking.seller_agreement_accepted_at
        }
      },
      canDownload: true,
      canSign: !contractData[isClient ? 'clientAgreed' : 'sellerAgreed']
    };

    console.log('✅ Договор получен:', contractFile);

    res.json({
      success: true,
      contract: contractInfo
    });

  } catch (error) {
    console.error('❌ Ошибка получения договора:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения договора'
    });
  }
};

// Скачивание PDF договора
const downloadContractPDF = async (req, res) => {
  try {
    console.log('📄 Скачивание PDF договора...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа
    const bookingResult = await query(`
      SELECT b.*, c.email as client_email, s.email as seller_email
      FROM bookings b
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingResult.rows[0];
    const userEmail = req.user.email;

    // Определяем роль пользователя
    const isClient = booking.client_email === userEmail;
    const isSeller = booking.seller_email === userEmail;

    if (!isClient && !isSeller) {
      return res.status(403).json({
        success: false,
        error: 'Нет прав для работы с этим бронированием'
      });
    }

    // Ищем файл договора
    const fs = require('fs');
    const path = require('path');
    const contractsDir = path.join(__dirname, '../../contracts');
    
    if (!fs.existsSync(contractsDir)) {
      return res.status(404).json({
        success: false,
        error: 'Договор не найден'
      });
    }

    // Ищем файл договора по ID бронирования
    const contractFiles = fs.readdirSync(contractsDir);
    const contractFile = contractFiles.find(file => file.includes(`ДОГ-${bookingId.toString().padStart(6, '0')}`));

    if (!contractFile) {
      return res.status(404).json({
        success: false,
        error: 'Файл договора не найден'
      });
    }

    const contractPath = path.join(contractsDir, contractFile);
    const contractData = JSON.parse(fs.readFileSync(contractPath, 'utf8'));

    // Генерируем безопасное имя файла для скачивания (только латиница и цифры)
    const contractNumber = contractData.contractNumber || `DOG-${bookingId.toString().padStart(6, '0')}`;
    const currentDate = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const downloadFileName = `Contract_${contractNumber}_${currentDate}.pdf`;

    console.log('📄 Сгенерировано имя файла:', downloadFileName);
    console.log('📋 Данные договора:', contractData);

    // Отправляем JSON с данными для генерации PDF на фронтенде
    res.json({
      success: true,
      message: 'PDF договора готов к скачиванию',
      contractData: contractData,
      fileName: downloadFileName
    });

  } catch (error) {
    console.error('❌ Ошибка скачивания PDF договора:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка скачивания PDF договора'
    });
  }
};

// Получение всех бронирований (только для администратора)
const getAllBookings = async (req, res) => {
  try {
    console.log('🔍 Получение всех бронирований (админ)...');
    
    // Проверяем, что пользователь является администратором
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Доступ запрещен. Требуются права администратора.'
      });
    }

    const { status } = req.query;
    let whereClause = '';
    let params = [];

    if (status) {
      whereClause = 'WHERE b.status = $1';
      params.push(status);
    }

    const result = await query(`
      SELECT 
        b.id,
        b.status,
        b.start_date,
        b.end_date,
        b.total_days,
        b.total_amount,
        b.deposit_amount,
        b.pickup_notes,
        b.created_at,
        b.confirmed_at,
        b.cancelled_at,
        p.title as product_title,
        p.id as product_id,
        p.price_per_day,
        c.first_name as client_first_name,
        c.last_name as client_last_name,
        c.email as client_email,
        s.first_name as seller_first_name,
        s.last_name as seller_last_name,
        s.email as seller_email
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      ${whereClause}
      ORDER BY b.created_at DESC
    `, params);

    console.log('✅ Все бронирования получены:', result.rows.length);

    res.json({
      success: true,
      bookings: result.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения всех бронирований:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения списка бронирований'
    });
  }
};

// Удаление бронирования (только для администратора)
const deleteBooking = async (req, res) => {
  try {
    console.log('🗑️ Удаление бронирования (админ)...');
    const { bookingId } = req.params;
    
    // Проверяем, что пользователь является администратором
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Доступ запрещен. Требуются права администратора.'
      });
    }

    // Проверяем, что бронирование существует
    const bookingResult = await query(`
      SELECT b.*, p.title as product_title
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1
    `, [bookingId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingResult.rows[0];

    // Удаляем связанные записи (чаты, сообщения, договоры)
    await query('DELETE FROM messages WHERE booking_id = $1', [bookingId]);
    await query('DELETE FROM chat_logs WHERE booking_id = $1', [bookingId]);
    
    // Удаляем файлы договоров, если они есть
    const fs = require('fs');
    const path = require('path');
    const contractsDir = path.join(__dirname, '../../contracts');
    const contractNumber = `ДОГ-${bookingId.toString().padStart(6, '0')}`;
    
    if (fs.existsSync(contractsDir)) {
      const files = fs.readdirSync(contractsDir).filter(file => 
        file.startsWith(contractNumber) && file.endsWith('.json')
      );
      
      files.forEach(file => {
        const filePath = path.join(contractsDir, file);
        fs.unlinkSync(filePath);
        console.log('🗑️ Удален файл договора:', file);
      });
    }

    // Удаляем само бронирование
    await query('DELETE FROM bookings WHERE id = $1', [bookingId]);

    console.log('✅ Бронирование удалено:', bookingId);

    res.json({
      success: true,
      message: 'Бронирование успешно удалено',
      deletedBooking: {
        id: booking.id,
        productTitle: booking.product_title,
        status: booking.status
      }
    });

  } catch (error) {
    console.error('❌ Ошибка удаления бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка удаления бронирования'
    });
  }
};

// Проверка доступности товара
const checkProductAvailability = async (req, res) => {
  try {
    console.log('🔍 Проверка доступности товара...');
    const { productId } = req.params;
    const { startDate, endDate, quantity = 1 } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: 'Необходимо указать даты начала и окончания'
      });
    }

    // Проверяем, что товар существует и активен
    const productResult = await query(`
      SELECT id, title, quantity, available_quantity
      FROM products 
      WHERE id = $1 AND status = 'active'
    `, [productId]);

    if (productResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Товар не найден или недоступен'
      });
    }

    const product = productResult.rows[0];

    // Проверяем доступность
    const availabilityResult = await query(`
      SELECT * FROM check_product_availability($1, $2, $3, $4)
    `, [productId, startDate, endDate, quantity]);

    if (availabilityResult.rows.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка проверки доступности товара'
      });
    }

    const availability = availabilityResult.rows[0];

    // Получаем дополнительную информацию о доступности
    const availabilityInfoResult = await query(`
      SELECT * FROM get_product_availability_info($1, $2, $3)
    `, [productId, startDate, endDate]);

    const availabilityInfo = availabilityInfoResult.rows[0];

    res.json({
      success: true,
      product: {
        id: product.id,
        title: product.title,
        totalQuantity: product.quantity,
        availableQuantity: product.available_quantity
      },
      availability: {
        isAvailable: availability.is_available,
        requestedQuantity: parseInt(quantity),
        availableQuantity: availability.available_quantity,
        message: availability.message
      },
      details: {
        totalQuantity: availabilityInfo.total_quantity,
        bookedQuantity: availabilityInfo.booked_quantity,
        conflictingPeriods: availabilityInfo.conflicting_periods,
        nextAvailableDate: availabilityInfo.next_available_date,
        message: availabilityInfo.message
      }
    });

  } catch (error) {
    console.error('❌ Ошибка проверки доступности товара:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка проверки доступности товара'
    });
  }
};

// Правильное обновление статуса бронирования с проверкой жизненного цикла
const updateBookingStatus = async (req, res) => {
  try {
    console.log('🔍 Обновление статуса бронирования...');
    console.log('📋 req.params:', req.params);
    console.log('📋 req.body:', req.body);
    console.log('📋 req.user:', req.user);
    
    const id = req.params.bookingId || req.params.id;
    const { status, cancel_reason } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log('📋 Параметры обновления:', {
      id,
      status,
      cancel_reason,
      userId,
      userRole
    });

    // Проверяем, что бронирование существует
    const bookingCheck = await query(`
      SELECT b.*, p.title as product_name, p.seller_id
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1
    `, [id]);

    if (bookingCheck.rows.length === 0) {
      console.log('❌ Бронирование не найдено');
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];
    const currentStatus = booking.status;

    console.log('📋 Текущее бронирование:', {
      id: booking.id,
      currentStatus,
      product_name: booking.product_name,
      seller_id: booking.seller_id,
      client_id: booking.client_id
    });

    // Проверяем права доступа
    let hasAccess = false;
    if (userRole === 'client' && booking.client_id === userId) {
      hasAccess = true;
    } else if (userRole === 'seller' && booking.seller_id === userId) {
      hasAccess = true;
    } else if (userRole === 'admin') {
      hasAccess = true;
    }

    console.log('🔐 Проверка прав доступа:', {
      hasAccess,
      userRole,
      userId,
      bookingClientId: booking.client_id,
      bookingSellerId: booking.seller_id
    });

    if (!hasAccess) {
      console.log('❌ Недостаточно прав для изменения статуса');
      return res.status(403).json({
        success: false,
        error: 'Недостаточно прав для изменения статуса'
      });
    }

    // Определяем разрешенные переходы статусов для каждой роли
    const allowedTransitions = getStatusTransitions(userRole, currentStatus);
    
    console.log('🔄 Разрешенные переходы статусов:', {
      currentStatus,
      newStatus: status,
      allowedTransitions,
      isAllowed: allowedTransitions.includes(status)
    });
    
    if (!allowedTransitions.includes(status)) {
      console.log('❌ Недопустимый переход статуса');
      return res.status(400).json({
        success: false,
        error: `Недопустимый переход статуса с "${getStatusText(currentStatus)}" на "${getStatusText(status)}" для роли "${getRoleText(userRole)}"`,
        allowedTransitions: allowedTransitions.map(s => ({ status: s, text: getStatusText(s) })),
        currentStatus: { status: currentStatus, text: getStatusText(currentStatus) }
      });
    }

    // Дополнительные проверки для определенных статусов
    const validationResult = await validateStatusChange(booking, status, userRole, req.body);
    console.log('✅ Результат валидации:', validationResult);
    
    if (!validationResult.isValid) {
      console.log('❌ Валидация не пройдена:', validationResult.error);
      return res.status(400).json({
        success: false,
        error: validationResult.error
      });
    }

    // Обновляем статус
    let updateQuery = '';
    let updateParams = [];

    console.log('🔄 Обновляем статус на:', status);

    if (status === 'cancelled') {
      updateQuery = `
        UPDATE bookings 
        SET status = $1, cancel_reason = $2, cancelled_at = NOW(), updated_at = NOW()
        WHERE id = $3
        RETURNING *
      `;
      updateParams = [status, cancel_reason, id];
    } else if (status === 'completed') {
      updateQuery = `
        UPDATE bookings 
        SET status = $1, completed_at = NOW(), updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      updateParams = [status, id];
    } else if (status === 'confirmed') {
      updateQuery = `
        UPDATE bookings 
        SET status = $1, confirmed_at = NOW(), updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      updateParams = [status, id];
    } else {
      updateQuery = `
        UPDATE bookings 
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      updateParams = [status, id];
    }

    console.log('📝 SQL запрос:', updateQuery);
    console.log('📋 Параметры:', updateParams);

    const result = await query(updateQuery, updateParams);
    console.log('✅ Результат обновления:', result.rows[0]);

    // Создаем уведомление об изменении статуса
    try {
      await createBookingStatusNotification(id, status, {
        changedBy: userRole,
        previousStatus: currentStatus,
        cancel_reason: cancel_reason
      });
    } catch (notificationError) {
      console.error('⚠️ Ошибка создания уведомления:', notificationError);
    }

    console.log(`✅ Статус бронирования изменен с "${getStatusText(currentStatus)}" на "${getStatusText(status)}"`);

    res.json({
      success: true,
      message: `Статус бронирования успешно обновлен на "${getStatusText(status)}"`,
      booking: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка обновления статуса бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка обновления статуса бронирования',
      details: error.message
    });
  }
};

// Получение разрешенных переходов статусов для роли
const getStatusTransitions = (userRole, currentStatus) => {
  const transitions = {
    client: {
      'draft': ['pending', 'cancelled'],
      'pending': ['cancelled'],
      'confirmed': ['cancelled'],
      'paid': ['cancelled'],
      'ready': ['cancelled'],
      'in_progress': ['completed'],
      'completed': [],
      'cancelled': [],
      'rejected': ['cancelled'],
      'chat_only': ['cancelled']
    },
    seller: {
      'draft': [],
      'pending': ['confirmed', 'rejected'],
      'confirmed': ['ready'],
      'paid': ['ready'],
      'ready': ['in_progress'],
      'in_progress': ['completed'],
      'completed': [],
      'cancelled': [],
      'rejected': [],
      'chat_only': ['confirmed', 'rejected']
    },
    admin: {
      'draft': ['pending', 'cancelled'],
      'pending': ['confirmed', 'rejected', 'cancelled'],
      'confirmed': ['ready', 'cancelled'],
      'paid': ['ready', 'cancelled'],
      'ready': ['in_progress', 'cancelled'],
      'in_progress': ['completed', 'cancelled'],
      'completed': [],
      'cancelled': [],
      'rejected': ['cancelled'],
      'chat_only': ['confirmed', 'rejected', 'cancelled']
    }
  };

  return transitions[userRole]?.[currentStatus] || [];
};

// Валидация изменения статуса
const validateStatusChange = async (booking, newStatus, userRole, body) => {
  // Проверка для отмены
  if (newStatus === 'cancelled') {
    if (!body.cancel_reason?.trim()) {
      return {
        isValid: false,
        error: 'При отмене бронирования необходимо указать причину'
      };
    }
    
    // Клиент может отменить только до начала аренды
    if (userRole === 'client' && ['in_progress', 'completed'].includes(booking.status)) {
      return {
        isValid: false,
        error: 'Нельзя отменить активную или завершенную аренду'
      };
    }
  }

  // Проверка для завершения
  if (newStatus === 'completed') {
    if (booking.status !== 'in_progress') {
      return {
        isValid: false,
        error: 'Завершить можно только активную аренду'
      };
    }
  }

  // Проверка для подтверждения продавцом
  if (newStatus === 'confirmed' && userRole === 'seller') {
    console.log('🔍 Проверяем доступность товара для подтверждения продавцом...');
    console.log('📋 Данные бронирования:', {
      product_id: booking.product_id,
      start_date: booking.start_date,
      end_date: booking.end_date,
      quantity: booking.quantity
    });
    
    try {
      // Проверяем доступность товара
      const availabilityResult = await query(`
        SELECT * FROM check_product_availability($1, $2, $3, $4)
      `, [booking.product_id, booking.start_date, booking.end_date, booking.quantity]);
      
      console.log('📡 Результат проверки доступности:', availabilityResult.rows);
      
      if (availabilityResult.rows.length === 0 || !availabilityResult.rows[0].is_available) {
        console.log('⚠️ Товар недоступен, но пропускаем проверку для продавца');
        // Для продавца пропускаем проверку доступности, так как он сам решает
        // Триггер в базе данных проверит доступность и выдаст ошибку, если товара недостаточно
      }
    } catch (error) {
      console.log('⚠️ Ошибка проверки доступности, пропускаем:', error.message);
      // При ошибке проверки пропускаем для продавца
    }
  }

  return { isValid: true };
};

// Вспомогательные функции для текста статусов и ролей
const getStatusText = (status) => {
  const statusTexts = {
    'draft': 'Черновик',
    'pending': 'Ожидает подтверждения',
    'confirmed': 'Подтверждено',
    'paid': 'Оплачено',
    'ready': 'Готово к передаче',
    'in_progress': 'В аренде',
    'completed': 'Завершено',
    'cancelled': 'Отменено',
    'rejected': 'Отклонено',
    'chat_only': 'Только для чата'
  };
  return statusTexts[status] || status;
};

const getRoleText = (role) => {
  const roleTexts = {
    'client': 'Клиент',
    'seller': 'Продавец',
    'admin': 'Администратор'
  };
  return roleTexts[role] || role;
};

module.exports = {
  createDraft,
  submitBooking,
  confirmBooking,
  rejectBooking,
  cancelBooking,
  getUserBookings,
  getBookingDetails,
  saveContract,
  getContract,
  getAllBookings,
  deleteBooking,
  checkProductAvailability,
  completeBooking,
  downloadContractPDF,
  updateBookingStatus
}; 