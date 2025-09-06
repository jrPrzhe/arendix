const { query } = require('./api/src/config/database');

async function fixBannerImagePaths() {
  try {
    console.log('🔧 Исправляем пути к изображениям баннеров...\n');
    
    // Получаем все баннеры с неконсистентными путями
    const bannersResult = await query(`
      SELECT id, seller_id, banner_image_url
      FROM seller_banners
      WHERE banner_image_url IS NOT NULL
    `);
    
    console.log(`📊 Найдено баннеров: ${bannersResult.rows.length}\n`);
    
    let fixedCount = 0;
    
    for (const banner of bannersResult.rows) {
      let originalPath = banner.banner_image_url;
      let fixedPath = originalPath;
      
      // Нормализуем путь - убираем двойные слеши и обеспечиваем правильный формат
      if (originalPath) {
        // Убираем начальный слеш, если он есть
        if (fixedPath.startsWith('/')) {
          fixedPath = fixedPath.slice(1);
        }
        
        // Убираем двойные слеши
        fixedPath = fixedPath.replace(/\/+/g, '/');
        
        // Обеспечиваем, что путь начинается с uploads/banners/
        if (!fixedPath.startsWith('uploads/banners/')) {
          if (fixedPath.includes('uploads/banners/')) {
            // Извлекаем только часть после uploads/banners/
            const bannerPart = fixedPath.split('uploads/banners/')[1];
            fixedPath = `uploads/banners/${bannerPart}`;
          }
        }
        
        // Если путь изменился, обновляем в БД
        if (fixedPath !== originalPath) {
          await query(`
            UPDATE seller_banners 
            SET banner_image_url = $1 
            WHERE id = $2
          `, [fixedPath, banner.id]);
          
          console.log(`✅ Исправлен путь для баннера ${banner.id}:`);
          console.log(`   Было: ${originalPath}`);
          console.log(`   Стало: ${fixedPath}\n`);
          
          fixedCount++;
        }
      }
    }
    
    console.log(`🎉 Исправлено путей: ${fixedCount} из ${bannersResult.rows.length}`);
    
    // Проверяем результат
    console.log('\n🔍 Проверяем результат:');
    const checkResult = await query(`
      SELECT DISTINCT banner_image_url
      FROM seller_banners
      WHERE banner_image_url IS NOT NULL
      LIMIT 10
    `);
    
    checkResult.rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.banner_image_url}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

fixBannerImagePaths();
