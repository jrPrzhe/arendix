const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    console.log('🌱 Заполнение базы данных начальными данными...');

    // Создание администратора
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminResult = await query(`
      INSERT INTO users (email, password_hash, role, first_name, last_name, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `, ['admin@arenda.com', adminPassword, 'admin', 'Администратор', 'Системы', true]);

    console.log('✅ Администратор создан');

    // Создание тестового продавца
    const sellerPassword = await bcrypt.hash('seller123', 10);
    const sellerResult = await query(`
      INSERT INTO users (email, password_hash, role, first_name, last_name, phone, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `, ['seller@arenda.com', sellerPassword, 'seller', 'Иван', 'Петров', '+7-999-123-45-67', true]);

    console.log('✅ Тестовый продавец создан');

    // Создание тестового клиента
    const clientPassword = await bcrypt.hash('client123', 10);
    const clientResult = await query(`
      INSERT INTO users (email, password_hash, role, first_name, last_name, phone, email_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `, ['client@arenda.com', clientPassword, 'client', 'Мария', 'Сидорова', '+7-999-987-65-43', true]);

    console.log('✅ Тестовый клиент создан');

    // Создание категорий
    const categories = [
      { name: 'Свадебный декор', slug: 'wedding', icon: '💒', description: 'Декор для свадебных церемоний' },
      { name: 'Фотозоны', slug: 'photo-zones', icon: '📸', description: 'Оформление фотозон' },
      { name: 'Освещение', slug: 'lighting', icon: '💡', description: 'Осветительное оборудование' },
      { name: 'Мебель', slug: 'furniture', icon: '🪑', description: 'Мебель для мероприятий' },
      { name: 'Посуда', slug: 'tableware', icon: '🍽️', description: 'Посуда и столовые приборы' },
      { name: 'Текстиль', slug: 'textiles', icon: '🧵', description: 'Скатерти, салфетки, ткани' }
    ];

    for (const category of categories) {
      await query(`
        INSERT INTO categories (name, slug, description)
        VALUES ($1, $2, $3)
        ON CONFLICT (slug) DO NOTHING
      `, [category.name, category.slug, category.description]);
    }

    console.log('✅ Категории созданы');

    // Получение ID продавца и категории для создания товаров
    const sellerId = sellerResult.rows[0]?.id;
    const weddingCategory = await query('SELECT id FROM categories WHERE slug = $1', ['wedding']);
    const photoCategory = await query('SELECT id FROM categories WHERE slug = $1', ['photo-zones']);

    if (sellerId && weddingCategory.rows[0]) {
      // Создание тестовых товаров
      const products = [
        {
          title: 'Свадебная арка с цветами',
          description: 'Красивая арка для свадебной церемонии, украшенная живыми цветами',
          price_per_day: 5000,
          deposit_amount: 2000,
          location: 'Москва, Центральный округ',
          category_id: weddingCategory.rows[0].id,
          images: JSON.stringify(['wedding-arch-1.jpg', 'wedding-arch-2.jpg']),
          features: JSON.stringify({
            height: '3м',
            width: '2.5м',
            materials: ['дерево', 'цветы'],
            setup_time: '2 часа'
          })
        },
        {
          title: 'Фотозона "Париж"',
          description: 'Романтичная фотозона в парижском стиле с Эйфелевой башней',
          price_per_day: 3500,
          deposit_amount: 1500,
          location: 'Москва, Южный округ',
          category_id: photoCategory.rows[0]?.id,
          images: JSON.stringify(['paris-zone-1.jpg', 'paris-zone-2.jpg']),
          features: JSON.stringify({
            height: '2.5м',
            width: '3м',
            materials: ['пластик', 'декорации'],
            setup_time: '1.5 часа'
          })
        }
      ];

      for (const product of products) {
        await query(`
          INSERT INTO products (seller_id, category_id, title, description, price_per_day, deposit_amount, location, images, features)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `, [
          sellerId,
          product.category_id,
          product.title,
          product.description,
          product.price_per_day,
          product.deposit_amount,
          product.location,
          product.images,
          product.features
        ]);
      }

      console.log('✅ Тестовые товары созданы');
    }

    console.log('🎉 База данных успешно заполнена начальными данными!');
    console.log('\n📋 Тестовые аккаунты:');
    console.log('👤 Администратор: admin@arenda.com / admin123');
    console.log('🏪 Продавец: seller@arenda.com / seller123');
    console.log('👤 Клиент: client@arenda.com / client123');

  } catch (error) {
    console.error('❌ Ошибка при заполнении данных:', error);
    process.exit(1);
  }
};

// Запуск заполнения если файл вызван напрямую
if (require.main === module) {
  seedData().then(() => {
    console.log('✅ Заполнение завершено');
    process.exit(0);
  });
}

module.exports = { seedData }; 