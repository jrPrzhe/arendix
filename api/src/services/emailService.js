const nodemailer = require('nodemailer');

// Создание транспорта для отправки email
const createTransporter = async () => {
  // Принудительно использовать Ethereal, если указано в ENV
  if (
    (process.env.EMAIL_TRANSPORT && process.env.EMAIL_TRANSPORT.toLowerCase() === 'ethereal') ||
    process.env.FORCE_ETHEREAL === 'true'
  ) {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }
  // Если заданы явные SMTP/почтовые параметры — используем их
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    // Поддержка Gmail через service, иначе используем generic SMTP
    if ((process.env.EMAIL_SERVICE || '').toLowerCase() === 'gmail') {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
      });
    }

    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  // Для разработки — автоматически создаём Ethereal аккаунт
  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
};

// Отправка email для подтверждения
const sendVerificationEmail = async (email, token) => {
  try {
    const transporter = await createTransporter();
    
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${token}`;
    console.log('🔗 Verification URL:', verificationUrl);
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@arenda.com',
      to: email,
      subject: 'Подтверждение email адреса - Arendix',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Добро пожаловать в Arendix!</h2>
          <p>Спасибо за регистрацию на платформе аренды декоративных элементов.</p>
          <p>Для завершения регистрации, пожалуйста, подтвердите ваш email адрес:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background: #667eea; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Подтвердить email
            </a>
          </div>
          <p>Или скопируйте эту ссылку в браузер:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p>Ссылка действительна в течение 24 часов.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">
            Если вы не регистрировались на Arendix, просто проигнорируйте это письмо.
          </p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email для подтверждения отправлен:', info.messageId);
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error('❌ Ошибка отправки email для подтверждения:', error);
    const fallbackUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email/${token}`;
    console.log('📎 Вы можете подтвердить email вручную по ссылке:', fallbackUrl);
    throw error;
  }
};

// Отправка email для сброса пароля
const sendPasswordResetEmail = async (email, token) => {
  try {
    const transporter = await createTransporter();
    
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${token}`;
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@arenda.com',
      to: email,
      subject: 'Сброс пароля - Arendix',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Сброс пароля</h2>
          <p>Вы запросили сброс пароля для вашего аккаунта на Arendix.</p>
          <p>Для создания нового пароля, нажмите на кнопку ниже:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background: #667eea; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Сбросить пароль
            </a>
          </div>
          <p>Или скопируйте эту ссылку в браузер:</p>
          <p style="word-break: break-all; color: #666;">${resetUrl}</p>
          <p>Ссылка действительна в течение 24 часов.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">
            Если вы не запрашивали сброс пароля, просто проигнорируйте это письмо.
          </p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email для сброса пароля отправлен:', info.messageId);
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error('❌ Ошибка отправки email для сброса пароля:', error);
    throw error;
  }
};

// Отправка уведомления о новом сообщении
const sendMessageNotification = async (email, senderName, messagePreview) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@arenda.com',
      to: email,
      subject: `Новое сообщение от ${senderName} - Arendix`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #667eea;">Новое сообщение</h2>
          <p>Вы получили новое сообщение от <strong>${senderName}</strong>.</p>
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 0; color: #666;">${messagePreview}</p>
          </div>
          <p>Войдите в личный кабинет, чтобы прочитать полное сообщение.</p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">
            Это автоматическое уведомление от платформы Arendix.
          </p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Уведомление о сообщении отправлено:', info.messageId);
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error('❌ Ошибка отправки уведомления о сообщении:', error);
    throw error;
  }
};

// Отправка уведомления о статусе бронирования с новым жизненным циклом
const sendBookingLifecycleNotification = async (email, bookingId, stage, data = {}) => {
  try {
    const transporter = await createTransporter();
    
    // Сообщения для каждого этапа жизненного цикла
    const stageMessages = {
      // Этап 1: Создание черновика
      'client_draft': {
        subject: 'Незаконченное бронирование - Арендикс',
        title: 'У ВАС ЕСТЬ НЕЗАКОНЧЕННОЕ БРОНИРОВАНИЕ',
        message: `Вы начали оформление бронирования товара "${data.productTitle || 'товар'}". Подпишите договор ${data.contractType === 'delivery' ? '№1 (с доставкой)' : '№2 (самовывоз)'} чтобы отправить бронирование продавцу.`
      },
      
      // Этап 2: Клиент подписал договор
      'client_submitted': {
        subject: 'Бронирование отправлено продавцу - Арендикс',
        title: 'ВЫ УСПЕШНО ПОДТВЕРДИЛИ БРОНИРОВАНИЕ',
        message: `Мы отправили бронирование продавцу, ожидайте его подтверждение. Договор ${data.contractType === 'delivery' ? '№1 (с доставкой)' : '№2 (самовывоз)'} подписан с вашей стороны.`
      },
      
      'seller_new_order': {
        subject: 'Новый заказ - Арендикс',
        title: 'У ВАС НОВЫЙ ЗАКАЗ',
        message: `Клиент отправил вам бронирование товара "${data.productTitle || 'товар'}". Просмотрите и подпишите договор ${data.contractType === 'delivery' ? '№1 (с доставкой)' : '№2 (самовывоз)'} для подтверждения заказа.`
      },
      
      // Этап 3: Продавец подписал договор
      'client_confirmed': {
        subject: 'Бронирование подтверждено - Арендикс',
        title: 'ВАШЕ БРОНИРОВАНИЕ ПОДТВЕРЖДЕНО ПРОДАВЦОМ',
        message: `Свяжитесь с продавцом для уточнения ${data.contractType === 'delivery' ? 'доставки' : 'самовывоза'}. Номер бронирования: ${bookingId}`
      },
      
      'seller_confirmed': {
        subject: 'Заказ подтверждён - Арендикс',
        title: 'ЗАКАЗ ВАМИ ПОДТВЕРЖДЁН',
        message: data.contractType === 'delivery' 
          ? 'Организуйте доставку декора клиенту согласно договору.'
          : 'Дождитесь самовывоза согласно договору.'
      },
      
      // Этап 4: Товар в аренде
      'client_in_progress': {
        subject: 'Декор в аренде - Арендикс',
        title: 'ПРИЯТНОГО ИСПОЛЬЗОВАНИЯ!',
        message: `Увидели, что декор у Вас на руках. ${data.isHoliday ? 'Хорошего праздника!' : 'Приятного использования!'} Относитесь к декору бережно. Верните декор до ${data.returnDate || 'указанной даты'} включительно. С Уважением Арендикс.`
      },
      
      'seller_in_progress': {
        subject: 'Декор в аренде - Арендикс',
        title: 'ДЕКОР В АРЕНДЕ',
        message: `Декор успешно передан в аренду. Следите за датой возврата: ${data.returnDate || 'смотрите в договоре'}.`
      },
      
      // Этап 5: Завершение
      'client_completed': {
        subject: 'Заказ завершён - Арендикс',
        title: 'ЗАКАЗ ЗАВЕРШЁН',
        message: `Номер заказа ${bookingId} завершен. Спасибо за использование площадки Арендикс. Если вы остались довольны или недовольны площадкой - дайте нам знать, оставьте отзыв.`
      },
      
      'seller_completed': {
        subject: 'Заказ завершён - Арендикс',
        title: 'ЗАКАЗ УСПЕШНО ЗАВЕРШЁН',
        message: `Заказ №${bookingId} успешно завершён. Спасибо за сотрудничество с платформой Арендикс.`
      }
    };
    
    const config = stageMessages[stage];
    if (!config) {
      console.error('❌ Неизвестный этап уведомления:', stage);
      return;
    }
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@arenda.com',
      to: email,
      subject: config.subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 2rem;">
          <div style="background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
            <div style="text-align: center; margin-bottom: 2rem;">
              <h1 style="color: #667eea; margin: 0; font-size: 1.5rem;">АРЕНДИКС</h1>
              <div style="width: 50px; height: 3px; background: #667eea; margin: 1rem auto;"></div>
            </div>
            
            <h2 style="color: #1f2937; margin-bottom: 1.5rem; font-size: 1.25rem;">${config.title}</h2>
            
            <div style="background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 1rem; margin: 1.5rem 0; border-radius: 0 8px 8px 0;">
              <p style="margin: 0; color: #1e40af; line-height: 1.6;">${config.message}</p>
            </div>
            
            ${data.actionRequired ? `
              <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 1rem; border-radius: 8px; margin: 1.5rem 0;">
                <p style="margin: 0; color: #92400e; font-weight: 600;">⚠️ Требуется действие с вашей стороны</p>
                <p style="margin: 0.5rem 0 0 0; color: #92400e;">${data.actionRequired}</p>
              </div>
            ` : ''}
            
            <div style="text-align: center; margin: 2rem 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/bookings" 
                 style="background: #3b82f6; color: white; padding: 0.75rem 1.5rem; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">
                Перейти в личный кабинет
              </a>
            </div>
            
            <hr style="margin: 2rem 0; border: none; border-top: 1px solid #e5e7eb;">
            
            <div style="text-align: center;">
              <p style="color: #6b7280; font-size: 0.875rem; margin: 0;">
                Это автоматическое уведомление от платформы Арендикс.<br>
                По вопросам обращайтесь в службу поддержки.
              </p>
            </div>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Уведомление этапа "${stage}" отправлено:`, info.messageId);
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error(`❌ Ошибка отправки уведомления этапа "${stage}":`, error);
    throw error;
  }
};

// Старая функция для обратной совместимости
const sendBookingStatusNotification = async (email, bookingId, status, productTitle) => {
  // Преобразуем старые статусы в новые этапы
  const statusToStage = {
    'confirmed': 'client_confirmed',
    'in_progress': 'client_in_progress',
    'completed': 'client_completed',
    'cancelled': 'client_cancelled'
  };
  
  const stage = statusToStage[status] || 'client_confirmed';
  return sendBookingLifecycleNotification(email, bookingId, stage, { productTitle });
};

// Отправка email-уведомления о статусе бронирования (расширенная версия)
const sendBookingStatusEmailNotification = async (userEmail, userName, notificationData) => {
  try {
    const transporter = await createTransporter();
    
    const statusColors = {
      'draft': '#FF6B6B',
      'pending': '#FF6B6B',
      'rejected': '#FFA726',
      'confirmed': '#FFD93D',
      'paid': '#FFD93D',
      'ready': '#FFD93D',
      'active': '#FFD93D',
      'completed': '#4ECDC4',
      'cancelled': '#4CAF50'
    };

    const statusText = {
      'draft': 'Черновик создан',
      'pending': 'Запрос на аренду отправлен',
      'rejected': 'Бронирование отклонено',
      'confirmed': 'Бронирование подтверждено',
      'paid': 'Оплата получена',
      'ready': 'Товар готов к передаче',
      'active': 'Аренда началась',
      'completed': 'Аренда завершена',
      'cancelled': 'Бронирование отменено'
    };

    const status = notificationData.type;
    const color = statusColors[status] || '#3b82f6';
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'topbloggirs@gmail.com',
      to: userEmail,
      subject: `${statusText[status]} - Arendix`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Arendix</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Платформа аренды декоративных элементов</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 40px 30px;">
            <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 24px;">
              ${statusText[status]}
            </h2>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Здравствуйте, <strong>${userName}</strong>!
            </p>
            
            <div style="background: #f7fafc; border-left: 4px solid ${color}; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0;">
              <p style="margin: 0; color: #2d3748; font-size: 16px; line-height: 1.6;">
                ${notificationData.message}
              </p>
            </div>
            
            ${notificationData.booking_number ? `
            <div style="background: #edf2f7; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin: 0 0 15px 0; color: #2d3748; font-size: 18px;">Детали бронирования</h3>
              <p style="margin: 0; color: #4a5568;">
                <strong>Номер заказа:</strong> №${notificationData.booking_number}<br>
                ${notificationData.product_title ? `<strong>Товар:</strong> ${notificationData.product_title}<br>` : ''}
                ${notificationData.seller_name ? `<strong>Продавец:</strong> ${notificationData.seller_name}<br>` : ''}
                ${notificationData.client_name ? `<strong>Клиент:</strong> ${notificationData.client_name}<br>` : ''}
                ${notificationData.amount ? `<strong>Сумма:</strong> ${notificationData.amount} ₽<br>` : ''}
                ${notificationData.deliveryDate ? `<strong>Дата доставки:</strong> ${notificationData.deliveryDate}<br>` : ''}
                ${notificationData.returnDate ? `<strong>Дата возврата:</strong> ${notificationData.returnDate}<br>` : ''}
              </p>
            </div>
            ` : ''}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/notifications" 
                 style="background: ${color}; color: white; padding: 15px 30px; 
                        text-decoration: none; border-radius: 8px; display: inline-block; 
                        font-size: 16px; font-weight: 600; transition: all 0.3s ease;">
                Перейти к уведомлениям
              </a>
            </div>
            
            <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
              Это автоматическое уведомление от платформы Arendix. 
              Если у вас есть вопросы, свяжитесь с нашей службой поддержки.
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #718096; font-size: 12px;">
              © 2024 Arendix. Все права защищены.
            </p>
            <p style="margin: 5px 0 0 0; color: #a0aec0; font-size: 12px;">
              Отправлено с ${process.env.EMAIL_FROM || 'topbloggirs@gmail.com'}
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email-уведомление о статусе ${status} отправлено на ${userEmail}:`, info.messageId);
    
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error(`❌ Ошибка отправки email-уведомления на ${userEmail}:`, error);
    throw error;
  }
};

// Отправка email-уведомления о новом сообщении в чате
const sendChatMessageEmailNotification = async (userEmail, userName, senderName, messagePreview, bookingId) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'topbloggirs@gmail.com',
      to: userEmail,
      subject: `Новое сообщение от ${senderName} - Arendix`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Arendix</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Платформа аренды декоративных элементов</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 40px 30px;">
            <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 24px;">
              Новое сообщение в чате
            </h2>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Здравствуйте, <strong>${userName}</strong>!
            </p>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Вы получили новое сообщение от <strong>${senderName}</strong>.
            </p>
            
            <div style="background: #f7fafc; border-left: 4px solid #667eea; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0;">
              <p style="margin: 0; color: #2d3748; font-size: 16px; line-height: 1.6;">
                <em>"${messagePreview}"</em>
              </p>
            </div>
            
            ${bookingId ? `
            <div style="background: #edf2f7; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #4a5568;">
                <strong>Бронирование:</strong> №${bookingId}
              </p>
            </div>
            ` : ''}
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/chat" 
                 style="background: #667eea; color: white; padding: 15px 30px; 
                        text-decoration: none; border-radius: 8px; display: inline-block; 
                        font-size: 16px; font-weight: 600; transition: all 0.3s ease;">
                Перейти к чату
              </a>
            </div>
            
            <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
              Это автоматическое уведомление от платформы Arendix. 
              Если у вас есть вопросы, свяжитесь с нашей службой поддержки.
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #718096; font-size: 12px;">
              © 2024 Arendix. Все права защищены.
            </p>
            <p style="margin: 5px 0 0 0; color: #a0aec0; font-size: 12px;">
              Отправлено с ${process.env.EMAIL_FROM || 'topbloggirs@gmail.com'}
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email-уведомление о сообщении отправлено на ${userEmail}:`, info.messageId);
    
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error(`❌ Ошибка отправки email-уведомления о сообщении на ${userEmail}:`, error);
    throw error;
  }
};

// Отправка email-уведомления о новом отзыве
const sendReviewEmailNotification = async (userEmail, userName, reviewerName, productTitle, rating) => {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'topbloggirs@gmail.com',
      to: userEmail,
      subject: `Новый отзыв о товаре "${productTitle}" - Arendix`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Arendix</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Платформа аренды декоративных элементов</p>
          </div>
          
          <!-- Content -->
          <div style="padding: 40px 30px;">
            <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 24px;">
              Новый отзыв о вашем товаре
            </h2>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Здравствуйте, <strong>${userName}</strong>!
            </p>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Пользователь <strong>${reviewerName}</strong> оставил отзыв о вашем товаре.
            </p>
            
            <div style="background: #f7fafc; border-left: 4px solid #f6ad55; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0;">
              <p style="margin: 0; color: #2d3748; font-size: 16px; line-height: 1.6;">
                <strong>Товар:</strong> ${productTitle}<br>
                <strong>Оценка:</strong> ${'⭐'.repeat(rating)} (${rating}/5)
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/reviews" 
                 style="background: #f6ad55; color: white; padding: 15px 30px; 
                        text-decoration: none; border-radius: 8px; display: inline-block; 
                        font-size: 16px; font-weight: 600; transition: all 0.3s ease;">
                Посмотреть отзыв
              </a>
            </div>
            
            <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
              Это автоматическое уведомление от платформы Arendix. 
              Если у вас есть вопросы, свяжитесь с нашей службой поддержки.
            </p>
          </div>
          
          <!-- Footer -->
          <div style="background: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #718096; font-size: 12px;">
              © 2024 Arendix. Все права защищены.
            </p>
            <p style="margin: 5px 0 0 0; color: #a0aec0; font-size: 12px;">
              Отправлено с ${process.env.EMAIL_FROM || 'topbloggirs@gmail.com'}
            </p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email-уведомление о отзыве отправлено на ${userEmail}:`, info.messageId);
    
    const previewUrl = nodemailer.getTestMessageUrl?.(info);
    if (previewUrl) {
      console.log('🔗 Preview URL (Ethereal):', previewUrl);
    }
    
    return info;
  } catch (error) {
    console.error(`❌ Ошибка отправки email-уведомления о отзыве на ${userEmail}:`, error);
    throw error;
  }
};

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendMessageNotification,
  sendBookingStatusNotification,
  sendBookingLifecycleNotification,
  sendBookingStatusEmailNotification,
  sendChatMessageEmailNotification,
  sendReviewEmailNotification
}; 