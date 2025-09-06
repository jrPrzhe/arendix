const { query } = require('./api/src/config/database');
const fs = require('fs');
const path = require('path');

// ID пользователя topbloggirs@gmail.com
const SELLER_ID = '92896506-1201-4518-8b43-e566132bb080';

// Правильные ID категорий
const CATEGORIES = [
  { id: '1d534769-660c-4a44-9ffc-f270c697b840', name: 'Мебель' },
  { id: 'ada123f1-78f3-44ec-bf45-1d7573c31a5b', name: 'Освещение' },
  { id: '43b962ea-3d80-474d-9a4a-bcef7e41eb6f', name: 'Посуда и сервировка' },
  { id: '18bd6fe8-ca04-427a-bc07-d69c57f9863e', name: 'Разное' },
  { id: 'f08f62b6-aeea-4c2c-b48c-3cb8aaa6504f', name: 'Свадебный декор' },
  { id: '3cd7b2cb-8a8e-48cf-b7c3-3f793492c94f', name: 'Текстиль' },
  { id: '9ee1ae86-5d27-4212-b1de-3525fd1b2e4d', name: 'Цветы и растения' }
];

// Оставшиеся фотографии товаров (те, что не были использованы)
const REMAINING_IMAGES = [
  '34.jpg', '38.jpg', '39.jpg', '43.jpg', '49.jpg', '50.jpg', '54.jpg', '56.jpg'
];

// Рандомные названия товаров
const PRODUCT_NAMES = {
  'Освещение': [
    'Неоновая подсветка ретро',
    'Светильник "Лунное сияние"',
    'Прожектор для фотосессий'
  ],
  'Цветы и растения': [
    'Композиция "Полевые цветы"',
    'Цветочная арка романтик'
  ],
  'Мебель': [
    'Стулья кьявари белые'
  ],
  'Посуда и сервировка': [
    'Набор хрустальных бокалов',
    'Фарфоровый сервиз "Империя"',
    'Серебряные подсвечники',
    'Тарелки золотая кайма'
  ],
  'Разное': [
    'Зеркала в раме барокко',
    'Колонны античные белые',
    'Ширма декоративная',
    'Статуэтки ангелов'
  ],
  'Свадебный декор': [
    'Фон фотозоны "Love"'
  ],
  'Текстиль': [
    'Чехлы на стулья белые'
  ]
};

// Функция для случайного выбора
function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Функция для генерации случайной цены
function generateRandomPrice() {
  const priceRanges = [
    { min: 500, max: 1500 },
    { min: 1500, max: 3000 },
    { min: 3000, max: 5000 },
    { min: 5000, max: 10000 }
  ];
  
  const range = getRandomElement(priceRanges);
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

// Функция для генерации случайного количества
function generateRandomQuantity() {
  const quantities = [1, 2, 3, 5, 8, 10, 15, 20];
  return getRandomElement(quantities);
}

// Функция для копирования изображения
async function copyProductImage(sourceFile, destinationFileName) {
  const sourcePath = path.join('./api/uploads/фото карточек товара', sourceFile);
  const destPath = path.join('./api/uploads/products', destinationFileName);
  
  try {
    if (!fs.existsSync('./api/uploads/products')) {
      fs.mkdirSync('./api/uploads/products', { recursive: true });
    }
    
    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      return `/uploads/products/${destinationFileName}`;
    } else {
      console.log(`⚠️  Файл не найден: ${sourcePath}`);
      return null;
    }
  } catch (error) {
    console.error(`❌ Ошибка копирования файла ${sourceFile}:`, error.message);
    return null;
  }
}

// Генерация описания товара
function generateDescription(productName, category) {
  const descriptions = [
    `Прекрасный ${productName.toLowerCase()} для вашего мероприятия. Высокое качество, стильный дизайн.`,
    `Элегантный ${productName.toLowerCase()} добавит изысканности любому празднику. Идеально подходит для ${category.toLowerCase()}.`,
    `Качественный ${productName.toLowerCase()} в отличном состоянии. Создаст неповторимую атмосферу торжества.`,
    `Стильный ${productName.toLowerCase()} для особых случаев. Профессиональное качество по доступной цене.`
  ];
  return getRandomElement(descriptions);
}

async function createRemainingProducts() {
  try {
    console.log('📦 Создаем недостающие товары...\n');
    
    // Проверяем сколько товаров уже создано
    const existingResult = await query('SELECT COUNT(*) as count FROM products WHERE seller_id = $1', [SELLER_ID]);
    const existingCount = parseInt(existingResult.rows[0].count);
    const needToCreate = 25 - existingCount;
    
    console.log(`👤 Продавец ID: ${SELLER_ID}`);
    console.log(`📊 Уже создано товаров: ${existingCount}`);
    console.log(`📦 Нужно создать еще: ${needToCreate}`);
    console.log(`🖼️  Доступно фотографий: ${REMAINING_IMAGES.length}\n`);
    
    if (needToCreate <= 0) {
      console.log('✅ Все товары уже созданы!');
      return;
    }
    
    let createdCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < Math.min(needToCreate, REMAINING_IMAGES.length); i++) {
      console.log(`📝 Создаем товар ${existingCount + i + 1}/25`);
      
      try {
        // Выбираем случайную категорию
        const category = getRandomElement(CATEGORIES);
        const categoryNames = PRODUCT_NAMES[category.name] || ['Декоративный элемент'];
        
        // Выбираем случайное название товара
        const baseName = getRandomElement(categoryNames);
        const variations = ['Люкс', 'Премиум', 'Классик', 'Эко', 'Винтаж', 'Модерн'];
        const productTitle = `${baseName} ${getRandomElement(variations)}`;
        
        // Генерируем цены и количество
        const pricePerDay = generateRandomPrice();
        const quantity = generateRandomQuantity();
        
        // Выбираем изображение
        const imageFile = REMAINING_IMAGES[i];
        const timestamp = Date.now();
        const randomNum = Math.floor(Math.random() * 1000000);
        const newFileName = `product-${timestamp}-${randomNum}-${imageFile}`;
        
        // Копируем изображение
        const imageUrl = await copyProductImage(imageFile, newFileName);
        
        if (!imageUrl) {
          console.log(`   ❌ Не удалось скопировать изображение для товара ${i + 1}`);
          errorCount++;
          continue;
        }
        
        // Создаем товар
        const productResult = await query(`
          INSERT INTO products (
            seller_id, category_id, title, description, status,
            price_per_day, price_per_week, price_per_month,
            quantity, available_quantity,
            condition, pickup_city, min_rental_days, max_rental_days
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
          RETURNING id
        `, [
          SELLER_ID,
          category.id,
          productTitle,
          generateDescription(productTitle, category.name),
          'active',
          pricePerDay,
          Math.round(pricePerDay * 6), // цена за неделю
          Math.round(pricePerDay * 25), // цена за месяц
          quantity,
          quantity,
          'good',
          'Москва',
          1,
          30
        ]);
        
        const productId = productResult.rows[0].id;
        
        // Добавляем изображение товара
        await query(`
          INSERT INTO product_images (product_id, image_url, is_primary, sort_order)
          VALUES ($1, $2, $3, $4)
        `, [productId, imageUrl, true, 0]);
        
        console.log(`   ✅ "${productTitle}" - ${pricePerDay}₽/день (${quantity} шт.)`);
        console.log(`      Категория: ${category.name}`);
        console.log(`      Фото: ${imageFile} → ${newFileName}`);
        createdCount++;
        
      } catch (error) {
        console.log(`   ❌ Ошибка создания товара ${i + 1}:`, error.message);
        errorCount++;
      }
      
      console.log('');
    }
    
    // Финальная проверка
    const finalResult = await query('SELECT COUNT(*) as count FROM products WHERE seller_id = $1', [SELLER_ID]);
    const finalCount = parseInt(finalResult.rows[0].count);
    
    console.log('📊 Финальные результаты:');
    console.log(`   ✅ Создано дополнительно: ${createdCount}`);
    console.log(`   ❌ Ошибок: ${errorCount}`);
    console.log(`   📦 Общее количество товаров: ${finalCount}/25`);
    
  } catch (error) {
    console.error('❌ Критическая ошибка:', error.message);
    process.exit(1);
  }
}

// Запуск скрипта
if (require.main === module) {
  createRemainingProducts()
    .then(() => {
      console.log('\n🎉 Создание недостающих товаров завершено!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Фатальная ошибка:', error.message);
      process.exit(1);
    });
}

module.exports = { createRemainingProducts };

