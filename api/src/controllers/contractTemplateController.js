const { query } = require('../config/database');

// Получение шаблона договора по типу доставки
const getTemplateByDeliveryType = async (req, res) => {
  try {
    console.log('🔍 Получение шаблона договора по типу доставки...');
    
    const { type } = req.params;
    console.log('📋 Тип доставки:', type);

    // Валидация типа доставки
    const validTypes = ['delivery', 'pickup', 'both'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        error: 'Недопустимый тип доставки. Допустимые значения: delivery, pickup, both'
      });
    }

    // Поиск активного шаблона по умолчанию для данного типа
    const result = await query(`
      SELECT 
        id,
        name,
        description,
        template_type,
        html_content,
        is_default,
        created_at,
        updated_at
      FROM contract_templates 
      WHERE template_type = $1 
        AND is_active = TRUE 
        AND is_default = TRUE
      ORDER BY created_at DESC
      LIMIT 1
    `, [type]);

    if (result.rows.length === 0) {
      // Если нет шаблона по умолчанию, ищем любой активный для данного типа
      const fallbackResult = await query(`
        SELECT 
          id,
          name,
          description,
          template_type,
          html_content,
          is_default,
          created_at,
          updated_at
        FROM contract_templates 
        WHERE template_type = $1 
          AND is_active = TRUE
        ORDER BY created_at DESC
        LIMIT 1
      `, [type]);

      if (fallbackResult.rows.length === 0) {
        console.log('⚠️ Шаблон не найден для типа:', type);
        return res.status(404).json({
          success: false,
          error: `Шаблон договора для типа "${type}" не найден`
        });
      }

      console.log('✅ Найден fallback шаблон:', fallbackResult.rows[0].name);
      return res.json({
        success: true,
        template: fallbackResult.rows[0]
      });
    }

    console.log('✅ Найден шаблон по умолчанию:', result.rows[0].name);
    res.json({
      success: true,
      template: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка получения шаблона:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения шаблона договора'
    });
  }
};

// Получение шаблона договора для конкретного бронирования
const getTemplateForBooking = async (req, res) => {
  try {
    console.log('🔍 Получение шаблона договора для бронирования...');
    
    const { bookingId } = req.params;
    const userId = req.user.id;
    console.log('📋 ID бронирования:', bookingId);
    console.log('👤 ID пользователя:', userId);

    // Получаем информацию о бронировании
    const bookingResult = await query(`
      SELECT 
        b.id,
        b.client_id,
        b.seller_id,
        b.contract_type,
        b.delivery_type
      FROM bookings b
      WHERE b.id = $1 
        AND (b.client_id = $2 OR b.seller_id = $2)
    `, [bookingId, userId]);

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено или нет доступа'
      });
    }

    const booking = bookingResult.rows[0];
    console.log('📦 Бронирование найдено, тип доставки:', booking.delivery_type);

    // Определяем тип доставки для поиска шаблона
    // Приоритет: contract_type из бронирования -> delivery_type из продукта -> 'pickup' по умолчанию
    let deliveryType = booking.contract_type || booking.delivery_type || 'pickup';
    
    // Нормализуем тип доставки
    if (deliveryType === 'delivery') {
      deliveryType = 'delivery';
    } else if (deliveryType === 'pickup' || deliveryType === 'self-pickup') {
      deliveryType = 'pickup';
    } else {
      deliveryType = 'pickup'; // fallback
    }

    console.log('🚚 Используемый тип доставки для шаблона:', deliveryType);

    // Ищем подходящий шаблон
    const templateResult = await query(`
      SELECT 
        id,
        name,
        description,
        template_type,
        html_content,
        is_default,
        created_at,
        updated_at
      FROM contract_templates 
      WHERE template_type = $1 
        AND is_active = TRUE 
        AND is_default = TRUE
      ORDER BY created_at DESC
      LIMIT 1
    `, [deliveryType]);

    if (templateResult.rows.length === 0) {
      // Fallback: ищем любой активный шаблон для данного типа
      const fallbackResult = await query(`
        SELECT 
          id,
          name,
          description,
          template_type,
          html_content,
          is_default,
          created_at,
          updated_at
        FROM contract_templates 
        WHERE template_type = $1 
          AND is_active = TRUE
        ORDER BY created_at DESC
        LIMIT 1
      `, [deliveryType]);

      if (fallbackResult.rows.length === 0) {
        console.log('⚠️ Шаблон не найден для типа:', deliveryType);
        return res.status(404).json({
          success: false,
          error: `Шаблон договора для типа "${deliveryType}" не найден`
        });
      }

      console.log('✅ Найден fallback шаблон для бронирования:', fallbackResult.rows[0].name);
      return res.json({
        success: true,
        template: fallbackResult.rows[0],
        booking_info: {
          id: booking.id,
          delivery_type: deliveryType
        }
      });
    }

    console.log('✅ Найден шаблон для бронирования:', templateResult.rows[0].name);
    res.json({
      success: true,
      template: templateResult.rows[0],
      booking_info: {
        id: booking.id,
        delivery_type: deliveryType
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения шаблона для бронирования:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения шаблона договора'
    });
  }
};

// Получение всех доступных шаблонов (для админки)
const getAllTemplates = async (req, res) => {
  try {
    console.log('🔍 Получение всех шаблонов договоров...');

    const result = await query(`
      SELECT 
        id,
        name,
        description,
        template_type,
        is_active,
        is_default,
        created_at,
        updated_at,
        LENGTH(html_content) as content_length
      FROM contract_templates 
      ORDER BY template_type, is_default DESC, created_at DESC
    `);

    console.log('✅ Найдено шаблонов:', result.rows.length);
    res.json({
      success: true,
      templates: result.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения списка шаблонов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения списка шаблонов'
    });
  }
};

// Получение шаблона по ID (для админки)
const getTemplateById = async (req, res) => {
  try {
    console.log('🔍 Получение шаблона договора по ID...');
    
    const { id } = req.params;
    console.log('📋 ID шаблона:', id);

    const result = await query(`
      SELECT 
        id,
        name,
        description,
        template_type,
        html_content,
        is_active,
        is_default,
        created_at,
        updated_at
      FROM contract_templates 
      WHERE id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Шаблон не найден'
      });
    }

    console.log('✅ Шаблон найден:', result.rows[0].name);
    res.json({
      success: true,
      template: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка получения шаблона по ID:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения шаблона'
    });
  }
};

// Создание нового шаблона (для админки)
const createTemplate = async (req, res) => {
  try {
    console.log('🔍 Создание нового шаблона договора...');
    
    const { name, description, template_type, html_content, is_default } = req.body;
    console.log('📋 Данные шаблона:', { name, template_type, is_default });

    // Валидация
    if (!name || !template_type || !html_content) {
      return res.status(400).json({
        success: false,
        error: 'Обязательные поля: name, template_type, html_content'
      });
    }

    const validTypes = ['delivery', 'pickup'];
    if (!validTypes.includes(template_type)) {
      return res.status(400).json({
        success: false,
        error: 'Недопустимый тип шаблона. Допустимые значения: delivery, pickup'
      });
    }

    // Если устанавливается по умолчанию, сбрасываем флаг у остальных шаблонов этого типа
    if (is_default) {
      await query(`
        UPDATE contract_templates 
        SET is_default = FALSE 
        WHERE template_type = $1
      `, [template_type]);
    }

    const result = await query(`
      INSERT INTO contract_templates (name, description, template_type, html_content, is_default, is_active)
      VALUES ($1, $2, $3, $4, $5, TRUE)
      RETURNING id, name, description, template_type, is_active, is_default, created_at, updated_at
    `, [name, description, template_type, html_content, is_default || false]);

    console.log('✅ Шаблон создан с ID:', result.rows[0].id);
    res.status(201).json({
      success: true,
      template: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка создания шаблона:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка создания шаблона'
    });
  }
};

// Обновление шаблона (для админки)
const updateTemplate = async (req, res) => {
  try {
    console.log('🔍 Обновление шаблона договора...');
    
    const { id } = req.params;
    const { name, description, template_type, html_content, is_default, is_active } = req.body;
    console.log('📋 Обновление шаблона ID:', id);

    // Проверяем существование шаблона
    const existingResult = await query('SELECT * FROM contract_templates WHERE id = $1', [id]);
    if (existingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Шаблон не найден'
      });
    }

    // Если устанавливается по умолчанию, сбрасываем флаг у остальных шаблонов этого типа
    if (is_default && template_type) {
      await query(`
        UPDATE contract_templates 
        SET is_default = FALSE 
        WHERE template_type = $1 AND id != $2
      `, [template_type, id]);
    }

    const result = await query(`
      UPDATE contract_templates 
      SET 
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        template_type = COALESCE($3, template_type),
        html_content = COALESCE($4, html_content),
        is_default = COALESCE($5, is_default),
        is_active = COALESCE($6, is_active),
        updated_at = NOW()
      WHERE id = $7
      RETURNING id, name, description, template_type, is_active, is_default, created_at, updated_at
    `, [name, description, template_type, html_content, is_default, is_active, id]);

    console.log('✅ Шаблон обновлен:', result.rows[0].name);
    res.json({
      success: true,
      template: result.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка обновления шаблона:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка обновления шаблона'
    });
  }
};

// Удаление шаблона (для админки)
const deleteTemplate = async (req, res) => {
  try {
    console.log('🔍 Удаление шаблона договора...');
    
    const { id } = req.params;
    console.log('📋 Удаление шаблона ID:', id);

    const result = await query('DELETE FROM contract_templates WHERE id = $1 RETURNING name', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Шаблон не найден'
      });
    }

    console.log('✅ Шаблон удален:', result.rows[0].name);
    res.json({
      success: true,
      message: `Шаблон "${result.rows[0].name}" успешно удален`
    });

  } catch (error) {
    console.error('❌ Ошибка удаления шаблона:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка удаления шаблона'
    });
  }
};

// Установка шаблона по умолчанию (для админки)
const setDefaultTemplate = async (req, res) => {
  try {
    console.log('🔍 Установка шаблона по умолчанию...');
    
    const { id } = req.params;
    console.log('📋 Установка по умолчанию для ID:', id);

    // Получаем тип шаблона
    const templateResult = await query('SELECT template_type, name FROM contract_templates WHERE id = $1', [id]);
    if (templateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Шаблон не найден'
      });
    }

    const { template_type, name } = templateResult.rows[0];

    // Сбрасываем флаг у всех шаблонов этого типа
    await query('UPDATE contract_templates SET is_default = FALSE WHERE template_type = $1', [template_type]);

    // Устанавливаем флаг для выбранного шаблона
    await query('UPDATE contract_templates SET is_default = TRUE WHERE id = $1', [id]);

    console.log('✅ Шаблон установлен по умолчанию:', name);
    res.json({
      success: true,
      message: `Шаблон "${name}" установлен по умолчанию для типа "${template_type}"`
    });

  } catch (error) {
    console.error('❌ Ошибка установки шаблона по умолчанию:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка установки шаблона по умолчанию'
    });
  }
};

module.exports = {
  getTemplateByDeliveryType,
  getTemplateForBooking,
  getAllTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  setDefaultTemplate
};