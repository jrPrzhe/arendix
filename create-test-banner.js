const { query } = require('./api/src/config/database');

async function createTestBanner() {
  try {
    console.log('🎨 Создание тестового баннера...\n');
    
    const sellerId = 'a1a1bc22-e1c8-4269-b6d9-adbf03118afb';
    
    // Сначала проверим, есть ли уже баннер для этого продавца
    const existingBanner = await query(`
      SELECT id FROM seller_banners WHERE seller_id = $1
    `, [sellerId]);
    
    if (existingBanner.rows.length > 0) {
      // Обновляем существующий баннер
      const result = await query(`
        UPDATE seller_banners 
        SET 
          banner_image_url = $2,
          banner_title = $3,
          banner_subtitle = $4,
          banner_button_text = $5,
          banner_button_url = $6,
          is_active = $7,
          updated_at = CURRENT_TIMESTAMP
        WHERE seller_id = $1
        RETURNING *
      `, [
        sellerId,
        '/uploads/banners/test-banner.jpg',
        'ДекорСТОР OFFICIAL',
        'Лучшие декоративные элементы для ваших мероприятий',
        'Перейти в каталог',
        'https://example.com/catalog',
        true
      ]);
      
      console.log('✅ Существующий баннер обновлен:');
      console.log('Seller ID:', result.rows[0].seller_id);
      console.log('Image URL:', result.rows[0].banner_image_url);
      console.log('Title:', result.rows[0].banner_title);
      console.log('Is Active:', result.rows[0].is_active);
    } else {
      // Создаем новый баннер
      const result = await query(`
        INSERT INTO seller_banners (
          seller_id,
          banner_image_url,
          banner_title,
          banner_subtitle,
          banner_button_text,
          banner_button_url,
          is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [
        sellerId,
        '/uploads/banners/test-banner.jpg',
        'ДекорСТОР OFFICIAL',
        'Лучшие декоративные элементы для ваших мероприятий',
        'Перейти в каталог',
        'https://example.com/catalog',
        true
      ]);
      
      console.log('✅ Новый баннер создан:');
      console.log('Seller ID:', result.rows[0].seller_id);
      console.log('Image URL:', result.rows[0].banner_image_url);
      console.log('Title:', result.rows[0].banner_title);
      console.log('Is Active:', result.rows[0].is_active);
    }
    
    // Также активируем один из существующих баннеров для другого продавца
    const activateResult = await query(`
      UPDATE seller_banners 
      SET is_active = true, updated_at = CURRENT_TIMESTAMP
      WHERE seller_id = '78f58d25-f08d-4955-bb47-b8008ae07658' 
      AND id = (
        SELECT id FROM seller_banners 
        WHERE seller_id = '78f58d25-f08d-4955-bb47-b8008ae07658' 
        ORDER BY created_at DESC 
        LIMIT 1
      )
    `);
    
    console.log('\n✅ Активирован баннер для другого продавца');
    
  } catch (error) {
    console.error('❌ Ошибка создания баннера:', error.message);
  } finally {
    process.exit(0);
  }
}

createTestBanner();
