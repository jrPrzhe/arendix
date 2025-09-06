const { query } = require('./api/src/config/database');

// Тематические названия магазинов для аренды декоративных элементов
const STORE_NAMES = [
  // Элегантные названия
  'Элегант Декор',
  'Роскошь и Стиль',
  'Изящные Моменты',
  'Благородный Декор',
  'Премиум Оформление',
  'Эксклюзив Декор',
  'Аристократ Стиль',
  'Золотое Руно',
  
  // Свадебные и торжественные
  'Свадебный Рай',
  'Торжество Декор',
  'Праздничная Магия',
  'Белый Ангел',
  'Мечта Невесты',
  'Королевская Свадьба',
  'Сказочный День',
  'Романтик Декор',
  
  // Творческие и современные
  'Арт Пространство',
  'Креатив Зона',
  'Дизайн Студия+',
  'Модерн Декор',
  'Стильная Идея',
  'Творческая Мастерская',
  'Инновации в Декоре',
  'Арт Галерея',
  
  // Природные и цветочные
  'Цветочная Симфония',
  'Природный Шарм',
  'Садовая Идиллия',
  'Лесной Декор',
  'Цветущий Сад',
  'Ботанический Рай',
  'Флористический Дом',
  'Зеленый Оазис',
  
  // Классические и винтажные
  'Винтажный Шик',
  'Ретро Стиль',
  'Классика Декор',
  'Антикварный Дом',
  'Ностальгия',
  'Старинный Шарм',
  'Историческое Наследие',
  'Дворцовый Стиль',
  
  // Праздничные и сезонные
  'Фестиваль Декора',
  'Карнавальная Магия',
  'Новогодние Чудеса',
  'Праздничный Дворец',
  'Сезонные Краски',
  'Торжественный Бал',
  'Фейерверк Эмоций',
  'Атмосфера Праздника',
  
  // Уютные и домашние
  'Уютный Дом',
  'Домашний Очаг',
  'Семейный Комфорт',
  'Теплая Атмосфера',
  'Родной Уголок',
  'Гостеприимный Дом',
  'Семейные Традиции',
  'Домашний Рай',
  
  // Профессиональные
  'Декор Профи',
  'Мастерская Событий',
  'Профессиональный Декор',
  'Студия Оформления',
  'Экспертный Декор',
  'Декораторская Мастерская',
  'Профи Центр',
  'Мастера Декора',
  
  // Уникальные и запоминающиеся
  'Магия Превращений',
  'Сокровищница Декора',
  'Декор Вселенная',
  'Мир Красоты',
  'Калейдоскоп Стилей',
  'Радуга Декора',
  'Палитра Эмоций',
  'Империя Декора',
  
  // Дополнительные варианты
  'Декор Лаборатория',
  'Фантазия Декор',
  'Волшебный Декор',
  'Идеальное Оформление',
  'Декор Мечты',
  'Стиль и Комфорт',
  'Эстетика Плюс',
  'Гармония Декора'
];

// Функция для случайного выбора элемента из массива
function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Функция для перемешивания массива
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

async function assignStoreNames() {
  try {
    console.log('🏪 Начинаем присвоение названий магазинам...\n');
    
    // Получаем всех продавцов
    const sellersResult = await query(`
      SELECT id, email, store_name 
      FROM users 
      WHERE role = 'seller' 
      ORDER BY created_at DESC
    `);
    
    console.log(`📊 Найдено продавцов: ${sellersResult.rows.length}`);
    console.log(`🏷️  Доступно названий: ${STORE_NAMES.length}\n`);
    
    if (sellersResult.rows.length === 0) {
      console.log('❌ Продавцы не найдены');
      return;
    }
    
    // Перемешиваем названия для случайного распределения
    const shuffledNames = shuffleArray(STORE_NAMES);
    
    let assignedCount = 0;
    let skippedCount = 0;
    let nameIndex = 0;
    
    for (const seller of sellersResult.rows) {
      console.log(`👤 Обрабатываем продавца: ${seller.email}`);
      console.log(`   Текущее название: "${seller.store_name || 'Не задано'}"`);
      
      // Выбираем новое название
      let newStoreName;
      if (nameIndex < shuffledNames.length) {
        newStoreName = shuffledNames[nameIndex++];
      } else {
        // Если названий не хватает, берем случайное
        newStoreName = getRandomElement(STORE_NAMES);
      }
      
      // Проверяем, не занято ли уже это название
      const existingNameResult = await query(`
        SELECT id FROM users 
        WHERE store_name = $1 AND id != $2 AND role = 'seller'
      `, [newStoreName, seller.id]);
      
      if (existingNameResult.rows.length > 0) {
        // Если название занято, добавляем номер
        let counter = 1;
        let uniqueName = `${newStoreName} ${counter}`;
        
        while (true) {
          const checkUniqueResult = await query(`
            SELECT id FROM users 
            WHERE store_name = $1 AND id != $2 AND role = 'seller'
          `, [uniqueName, seller.id]);
          
          if (checkUniqueResult.rows.length === 0) {
            newStoreName = uniqueName;
            break;
          }
          
          counter++;
          uniqueName = `${newStoreName} ${counter}`;
          
          if (counter > 100) {
            // Защита от бесконечного цикла
            newStoreName = `${newStoreName} ${Date.now()}`;
            break;
          }
        }
      }
      
      // Обновляем название магазина
      await query(`
        UPDATE users 
        SET store_name = $1, updated_at = NOW()
        WHERE id = $2
      `, [newStoreName, seller.id]);
      
      console.log(`   ✅ Новое название: "${newStoreName}"`);
      assignedCount++;
      console.log('');
    }
    
    console.log('📈 Результаты присвоения названий:');
    console.log(`   ✅ Обновлено названий: ${assignedCount}`);
    console.log(`   ⏭️  Пропущено: ${skippedCount}`);
    console.log(`   📊 Всего продавцов: ${sellersResult.rows.length}`);
    
  } catch (error) {
    console.error('❌ Ошибка при присвоении названий:', error.message);
    process.exit(1);
  }
}

// Запуск скрипта
if (require.main === module) {
  assignStoreNames()
    .then(() => {
      console.log('\n🎉 Присвоение названий магазинам завершено!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Критическая ошибка:', error.message);
      process.exit(1);
    });
}

module.exports = { assignStoreNames };

