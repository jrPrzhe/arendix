const { query } = require('./api/src/config/database');

async function createTestProducts() {
  try {
    console.log('🔄 Создание тестовых товаров...');
    
    // Получаем первого продавца
    const seller = await query(`
      SELECT id, email FROM users WHERE role = 'seller' LIMIT 1
    `);
    
    if (seller.rows.length === 0) {
      console.log('❌ Нет продавцов в системе');
      return;
    }
    
    const sellerId = seller.rows[0].id;
    console.log('👤 Продавец:', seller.rows[0].email);
    
    // Получаем первую категорию
    const category = await query(`
      SELECT id, name FROM categories LIMIT 1
    `);
    
    if (category.rows.length === 0) {
      console.log('❌ Нет категорий в системе');
      return;
    }
    
    const categoryId = category.rows[0].id;
    console.log('📂 Категория:', category.rows[0].name);
    
    // Создаем тестовые товары
    const products = [
      {
        title: 'Свадебная арка "Ромашка"',
        description: 'Красивая арка для свадебной церемонии',
        price_per_day: 2500.00,
        dimensions: JSON.stringify({ height: 220, width: 180, depth: 80 }),
        weight: 15.5
      },
      {
        title: 'Гирлянда "Звезды"',
        description: 'Светящаяся гирлянда для украшения',
        price_per_day: 800.00,
        dimensions: JSON.stringify({ length: 500, power: 50 }),
        weight: 2.0
      },
      {
        title: 'Фотофон "Лес"',
        description: 'Фон для фотосессии в лесной тематике',
        price_per_day: 1200.00,
        dimensions: JSON.stringify({ height: 200, width: 300, thickness: 5 }),
        weight: 8.0
      }
    ];
    
    for (const product of products) {
      const result = await query(`
        INSERT INTO products (
          seller_id, category_id, title, description, price_per_day, 
          dimensions, weight, status, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING id, title
      `, [
        sellerId,
        categoryId,
        product.title,
        product.description,
        product.price_per_day,
        product.dimensions,
        product.weight,
        'active'
      ]);
      
      console.log('✅ Товар создан:', result.rows[0]);
    }
    
    console.log('🎉 Все товары созданы!');
    
  } catch (error) {
    console.error('❌ Ошибка создания товаров:', error);
  } finally {
    process.exit(0);
  }
}

createTestProducts();


