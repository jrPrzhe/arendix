const { query } = require('./api/src/config/database');
const fs = require('fs');
const path = require('path');

// Список доступных банеров в папке
const BANNER_FOLDER = './api/uploads/фото банеры продавца';
const BANNER_FILES = [
  '11.jpg', '12.jpg', '13.jpg', '14.jpg', '15.jpg', '16.jpg', 
  '17.jpg', '18.jpg', '19.jpg', '20.jpg', '21.jpg', '22.jpg', 
  '23.jpg', '24.jpg', '33.jpg', '44.jpg'
];

// Функция для случайного выбора элемента из массива
function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Функция для копирования файла в папку banners
async function copyBannerFile(sourceFile, destinationFileName) {
  const sourcePath = path.join(BANNER_FOLDER, sourceFile);
  const destPath = path.join('./api/uploads/banners', destinationFileName);
  
  try {
    if (!fs.existsSync('./api/uploads/banners')) {
      fs.mkdirSync('./api/uploads/banners', { recursive: true });
    }
    
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      return `/uploads/banners/${destinationFileName}`;
    } else {
      console.log(`⚠️  Файл не найден: ${sourcePath}`);
      return null;
    }
  } catch (error) {
    console.error(`❌ Ошибка копирования файла ${sourceFile}:`, error.message);
    return null;
  }
}

async function distributeBannersToSellers() {
  try {
    console.log('🎨 Начинаем распределение банеров по продавцам...\n');
    
    // Получаем всех продавцов
    const sellersResult = await query(`
      SELECT id, email, store_name 
      FROM users 
      WHERE role = 'seller' 
      ORDER BY created_at DESC
    `);
    
    console.log(`📊 Найдено продавцов: ${sellersResult.rows.length}`);
    console.log(`🖼️  Доступно банеров: ${BANNER_FILES.length}\n`);
    
    if (sellersResult.rows.length === 0) {
      console.log('❌ Продавцы не найдены');
      return;
    }
    
    let assignedCount = 0;
    let skippedCount = 0;
    
    for (const seller of sellersResult.rows) {
      console.log(`👤 Обрабатываем продавца: ${seller.email} (${seller.store_name || 'Без названия'})`);
      
      // Проверяем, есть ли уже активный баннер
      const existingBannerResult = await query(`
        SELECT id FROM seller_banners 
        WHERE seller_id = $1 AND is_active = true
      `, [seller.id]);
      
      if (existingBannerResult.rows.length > 0) {
        console.log(`   ⏭️  Пропускаем - уже есть активный баннер\n`);
        skippedCount++;
        continue;
      }
      
      // Выбираем случайный банер
      const randomBanner = getRandomElement(BANNER_FILES);
      const timestamp = Date.now();
      const randomNum = Math.floor(Math.random() * 1000000);
      const newFileName = `banner-${seller.id}-${timestamp}-${randomNum}.jpg`;
      
      // Копируем файл
      const bannerUrl = await copyBannerFile(randomBanner, newFileName);
      
      if (bannerUrl) {
        // Деактивируем старые банеры продавца
        await query(`
          UPDATE seller_banners 
          SET is_active = false 
          WHERE seller_id = $1
        `, [seller.id]);
        
        // Добавляем новый баннер
        await query(`
          INSERT INTO seller_banners (
            seller_id, 
            banner_image_url, 
            banner_title, 
            banner_subtitle, 
            banner_button_text, 
            banner_button_url, 
            is_active
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
          seller.id,
          bannerUrl,
          'Добро пожаловать в наш магазин!',
          'Качественная аренда декоративных элементов',
          'Смотреть товары',
          `/seller/${seller.id}`,
          true
        ]);
        
        console.log(`   ✅ Установлен баннер: ${randomBanner} → ${newFileName}`);
        assignedCount++;
      } else {
        console.log(`   ❌ Не удалось установить баннер`);
      }
      
      console.log('');
    }
    
    console.log('📈 Результаты распределения:');
    console.log(`   ✅ Назначено банеров: ${assignedCount}`);
    console.log(`   ⏭️  Пропущено (уже есть): ${skippedCount}`);
    console.log(`   📊 Всего продавцов: ${sellersResult.rows.length}`);
    
  } catch (error) {
    console.error('❌ Ошибка при распределении банеров:', error.message);
    process.exit(1);
  }
}

// Запуск скрипта
if (require.main === module) {
  distributeBannersToSellers()
    .then(() => {
      console.log('\n🎉 Распределение банеров завершено!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Критическая ошибка:', error.message);
      process.exit(1);
    });
}

module.exports = { distributeBannersToSellers };

