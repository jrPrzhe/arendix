const { query } = require('../config/database');
const { createBookingStatusNotification } = require('./notificationController');

/**
 * Принятие соглашения клиентом
 */
const acceptClientAgreement = async (req, res) => {
  try {
    console.log('📋 Принятие соглашения клиентом...');
    const { bookingId } = req.params;
    const clientId = req.user.id;

    // Проверяем права доступа
    const bookingCheck = await query(`
      SELECT b.id, b.status, b.client_id, b.client_agreement_accepted, p.title
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1 AND b.client_id = $2
    `, [bookingId, clientId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];

    if (booking.client_agreement_accepted) {
      return res.status(400).json({
        success: false,
        error: 'Соглашение уже принято'
      });
    }

    // Принимаем соглашение
    await query(`
      UPDATE bookings 
      SET 
        client_agreement_accepted = TRUE,
        client_agreement_accepted_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
    `, [bookingId]);

    console.log('✅ Соглашение принято клиентом');

    // Проверяем, готово ли соглашение с обеих сторон
    const agreementStatus = await query(`
      SELECT * FROM check_agreement_ready($1)
    `, [bookingId]);

    const isAgreementReady = agreementStatus.rows[0]?.check_agreement_ready;

    // Создаем уведомления
    try {
      await createBookingStatusNotification(bookingId, 'agreement_accepted');
      
      if (isAgreementReady) {
        await createBookingStatusNotification(bookingId, 'agreement_completed');
      }
      
      console.log('✅ Уведомления созданы');
    } catch (notificationError) {
      console.error('⚠️ Ошибка создания уведомлений:', notificationError);
    }

    res.json({
      success: true,
      message: 'Соглашение принято',
      agreementReady: isAgreementReady
    });

  } catch (error) {
    console.error('❌ Ошибка принятия соглашения клиентом:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка принятия соглашения'
    });
  }
};

/**
 * Принятие соглашения продавцом
 */
const acceptSellerAgreement = async (req, res) => {
  try {
    console.log('📋 Принятие соглашения продавцом...');
    const { bookingId } = req.params;
    const sellerId = req.user.id;

    // Проверяем права доступа
    const bookingCheck = await query(`
      SELECT b.id, b.status, b.seller_id, b.seller_agreement_accepted, p.title
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1 AND b.seller_id = $2
    `, [bookingId, sellerId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];

    if (booking.seller_agreement_accepted) {
      return res.status(400).json({
        success: false,
        error: 'Соглашение уже принято'
      });
    }

    // Принимаем соглашение
    await query(`
      UPDATE bookings 
      SET 
        seller_agreement_accepted = TRUE,
        seller_agreement_accepted_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
    `, [bookingId]);

    console.log('✅ Соглашение принято продавцом');

    // Проверяем, готово ли соглашение с обеих сторон
    const agreementStatus = await query(`
      SELECT * FROM check_agreement_ready($1)
    `, [bookingId]);

    const isAgreementReady = agreementStatus.rows[0]?.check_agreement_ready;

    // Создаем уведомления
    try {
      await createBookingStatusNotification(bookingId, 'agreement_accepted');
      
      if (isAgreementReady) {
        await createBookingStatusNotification(bookingId, 'agreement_completed');
      }
      
      console.log('✅ Уведомления созданы');
    } catch (notificationError) {
      console.error('⚠️ Ошибка создания уведомлений:', notificationError);
    }

    res.json({
      success: true,
      message: 'Соглашение принято',
      agreementReady: isAgreementReady
    });

  } catch (error) {
    console.error('❌ Ошибка принятия соглашения продавцом:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка принятия соглашения'
    });
  }
};

/**
 * Получение статуса соглашений для бронирования
 */
const getAgreementStatus = async (req, res) => {
  try {
    console.log('📋 Получение статуса соглашений...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа
    const bookingCheck = await query(`
      SELECT b.id, b.client_id, b.seller_id
      FROM bookings b
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    // Получаем статус соглашений
    const agreementStatus = await query(`
      SELECT * FROM get_agreement_status($1)
    `, [bookingId]);

    if (agreementStatus.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Статус соглашений не найден'
      });
    }

    const status = agreementStatus.rows[0];

    res.json({
      success: true,
      agreementStatus: {
        clientAccepted: status.client_accepted,
        clientAcceptedAt: status.client_accepted_at,
        sellerAccepted: status.seller_accepted,
        sellerAcceptedAt: status.seller_accepted_at,
        isReady: status.is_ready,
        version: status.agreement_version
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения статуса соглашений:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения статуса соглашений'
    });
  }
};

/**
 * Генерация PDF договора с информацией о соглашениях
 */
const generateAgreementPDF = async (req, res) => {
  try {
    console.log('📋 Генерация PDF договора...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа и получаем полную информацию
    const bookingResult = await query(`
      SELECT 
        b.*,
        c.first_name as client_first_name,
        c.last_name as client_last_name,
        c.email as client_email,
        c.phone as client_phone,
        c.address as client_address,
        s.first_name as seller_first_name,
        s.last_name as seller_last_name,
        s.email as seller_email,
        s.phone as seller_phone,
        s.address as seller_address,
        p.title as product_title,
        p.description as product_description,
        p.price_per_day,
        cat.name as category_name
      FROM bookings b
      JOIN users c ON b.client_id = c.id
      JOIN users s ON b.seller_id = s.id
      JOIN products p ON b.product_id = p.id
      LEFT JOIN categories cat ON p.category_id = cat.id
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingResult.rows[0];

    // Проверяем, что оба соглашения приняты
    if (!booking.client_agreement_accepted || !booking.seller_agreement_accepted) {
      return res.status(400).json({
        success: false,
        error: 'Для генерации PDF оба соглашения должны быть приняты'
      });
    }

    // Формируем данные для PDF
    const contractData = {
      contractNumber: `ДОГ-${bookingId.toString().substring(0, 8).toUpperCase()}`,
      contractDate: new Date().toLocaleDateString('ru-RU'),
      clientInfo: {
        name: `${booking.client_first_name} ${booking.client_last_name}`,
        email: booking.client_email,
        phone: booking.client_phone,
        address: booking.client_address
      },
      sellerInfo: {
        name: `${booking.seller_first_name} ${booking.seller_last_name}`,
        email: booking.seller_email,
        phone: booking.seller_phone,
        address: booking.seller_address
      },
      productInfo: {
        title: booking.product_title,
        description: booking.product_description,
        category: booking.category_name,
        dailyRate: booking.daily_rate,
        totalAmount: booking.total_amount,
        depositAmount: booking.deposit_amount
      },
      rentalInfo: {
        startDate: new Date(booking.start_date).toLocaleDateString('ru-RU'),
        endDate: new Date(booking.end_date).toLocaleDateString('ru-RU'),
        totalDays: booking.total_days,
        quantity: booking.quantity
      },
      agreements: {
        clientAccepted: booking.client_agreement_accepted,
        clientAcceptedAt: booking.client_agreement_accepted_at ? 
          new Date(booking.client_agreement_accepted_at).toLocaleString('ru-RU') : null,
        sellerAccepted: booking.seller_agreement_accepted,
        sellerAcceptedAt: booking.seller_accepted_at ? 
          new Date(booking.seller_accepted_at).toLocaleString('ru-RU') : null,
        version: booking.agreement_version || '1.0'
      }
    };

    res.json({
      success: true,
      message: 'Данные для PDF готовы',
      contractData
    });

  } catch (error) {
    console.error('❌ Ошибка генерации PDF договора:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка генерации PDF договора'
    });
  }
};

/**
 * Отзыв соглашения (только для отмененных бронирований)
 */
const revokeAgreement = async (req, res) => {
  try {
    console.log('📋 Отзыв соглашения...');
    const { bookingId } = req.params;
    const userId = req.user.id;

    // Проверяем права доступа
    const bookingCheck = await query(`
      SELECT b.id, b.status, b.client_id, b.seller_id, b.client_agreement_accepted, b.seller_agreement_accepted
      FROM bookings b
      WHERE b.id = $1 AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено'
      });
    }

    const booking = bookingCheck.rows[0];

    // Можно отозвать соглашение только для отмененных бронирований
    if (booking.status !== 'cancelled') {
      return res.status(400).json({
        success: false,
        error: 'Соглашение можно отозвать только для отмененных бронирований'
      });
    }

    // Определяем роль пользователя и отзываем соответствующее соглашение
    let updateField = '';
    let updateTimeField = '';
    
    if (booking.client_id === userId) {
      updateField = 'client_agreement_accepted';
      updateTimeField = 'client_agreement_accepted_at';
    } else if (booking.seller_id === userId) {
      updateField = 'seller_agreement_accepted';
      updateTimeField = 'seller_agreement_accepted_at';
    } else {
      return res.status(403).json({
        success: false,
        error: 'Нет прав для отзыва соглашения'
      });
    }

    // Отзываем соглашение
    await query(`
      UPDATE bookings 
      SET 
        ${updateField} = FALSE,
        ${updateTimeField} = NULL,
        updated_at = NOW()
      WHERE id = $1
    `, [bookingId]);

    console.log('✅ Соглашение отозвано');

    res.json({
      success: true,
      message: 'Соглашение отозвано'
    });

  } catch (error) {
    console.error('❌ Ошибка отзыва соглашения:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка отзыва соглашения'
    });
  }
};

module.exports = {
  acceptClientAgreement,
  acceptSellerAgreement,
  getAgreementStatus,
  generateAgreementPDF,
  revokeAgreement
};
