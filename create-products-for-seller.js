const { query } = require('./api/src/config/database');
const fs = require('fs');
const path = require('path');

// ID пользователя topbloggirs@gmail.com
const SELLER_ID = '92896506-1201-4518-8b43-e566132bb080';

// Доступные фотографии товаров
const PRODUCT_IMAGES_FOLDER = './api/uploads/фото карточек товара';
const PRODUCT_IMAGES = [
  '1.jpg', '2.jpg', '31.jpg', '34.jpg', '35.jpg', '36.jpg', '37.jpg', '38.jpg', 
  '39.jpg', '40.jpg', '41.jpg', '42.jpg', '43.jpg', '45.jpg', '46.jpg', '47.jpg', 
  '48.jpg', '49.jpg', '50.jpg', '51.jpg', '52.jpg', '53.jpg', '54.jpg', '56.jpg', '57.jpg'
];

// ID категорий (полученные из базы)
const CATEGORIES = [
  { id: '1d534769-660c-4a44-9ffc-f270c697b840', name: 'Мебель' },
  { id: 'ada123f1-78f3-44ec-bf45-1d7573c31a5b', name: 'Освещение' },
  { id: '542a5aa7-ba87-4d75-a7a0-6e38ad5bfa2b', name: 'Посуда и сервировка' },
  { id: 'ac58c41c-e6d7-4c2f-be16-4d6b90d0a712', name: 'Разное' },
  { id: 'f08f62b6-aeea-4c2c-b48c-3cb8aaa6504f', name: 'Свадебный декор' },
  { id: '3cd7b2cb-8a8e-48cf-b7c3-3f793492c94f', name: 'Текстиль' },
  { id: '10b273af-989c-45bb-93ef-66f2f27db99b', name: 'Фотозоны' },
  { id: '9ee1ae86-5d27-4212-b1de-3525fd1b2e4d', name: 'Цветы и растения' }
];

// Рандомные названия товаров по категориям
const PRODUCT_NAMES = {
  'Освещение': [
    'LED гирлянда "Золотые звезды"',
    'Неоновая подсветка ретро',
    'Светильник "Лунное сияние"',
    'Прожектор для фотосессий'
  ],
  'Цветы и растения': [
    'Букет роз пионовидных',
    'Композиция "Полевые цветы"',
    'Венок из эвкалипта',
    'Цветочная арка романтик'
  ],
  'Мебель': [
    'Кресло барокко золотое',
    'Стол банкетный классик',
    'Диван честерфилд винтаж',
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
    'Арка свадебная "Романс"',
    'Композиция на стол жениха',
    'Фон фотозоны "Love"',
    'Подушечка для колец'
  ],
  'Текстиль': [
    'Скатерть атласная персик',
    'Салфетки льняные эко',
    'Шторы велюр бордо',
    'Чехлы на стулья белые'
  ],
  'Фотозоны': [
    'Фон с пайетками золото',
    'Фотобутафория свадьба',
    'Арка из воздушных шаров',
    'Баннер с инициалами'
  ]
};

// Функция для случайного выбора
function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Функция для генерации случайной цены
function generateRandomPrice() {
  const priceRanges = [
    { min: 500, max: 1500 },    // Бюджетные товары
    { min: 1500, max: 3000 },   // Средний сегмент
    { min: 3000, max: 5000 },   // Премиум товары
    { min: 5000, max: 10000 }   // Эксклюзив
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
  const sourcePath = path.join(PRODUCT_IMAGES_FOLDER, sourceFile);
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

async function createProductsForSeller() {
  try {
    console.log('🛍️  Начинаем создание товаров для продавца...\n');
    console.log(`👤 Продавец ID: ${SELLER_ID}`);
    console.log(`📦 Количество товаров для создания: 25`);
    console.log(`🖼️  Доступно фотографий: ${PRODUCT_IMAGES.length}\n`);
    
    // Перемешиваем массив изображений для случайного распределения
    const shuffledImages = [...PRODUCT_IMAGES].sort(() => Math.random() - 0.5);
    
    let createdCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < 25; i++) {
      console.log(`📝 Создаем товар ${i + 1}/25`);
      
      try {
        // Выбираем случайную категорию
        const category = getRandomElement(CATEGORIES);
        const categoryNames = PRODUCT_NAMES[category.name] || PRODUCT_NAMES['Разное'];
        
        // Выбираем случайное название товара
        const baseName = getRandomElement(categoryNames);
        const variations = ['Люкс', 'Премиум', 'Классик', 'Эко', 'Винтаж', 'Модерн'];
        const productTitle = `${baseName} ${getRandomElement(variations)}`;
        
        // Генерируем цены и количество
        const pricePerDay = generateRandomPrice();
        const quantity = generateRandomQuantity();
        
        // Выбираем уникальное изображение
        const imageFile = shuffledImages[i]; // Берем по порядку, чтобы не повторялись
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
    
    console.log('📊 Результаты создания товаров:');
    console.log(`   ✅ Успешно создано: ${createdCount}`);
    console.log(`   ❌ Ошибок: ${errorCount}`);
    console.log(`   📦 Всего попыток: 25`);
    
  } catch (error) {
    console.error('❌ Критическая ошибка:', error.message);
    process.exit(1);
  }
}

// Запуск скрипта
if (require.main === module) {
  createProductsForSeller()
    .then(() => {
      console.log('\n🎉 Создание товаров завершено!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Фатальная ошибка:', error.message);
      process.exit(1);
    });
}

module.exports = { createProductsForSeller };
