const { query } = require('./src/config/database');
const jwt = require('jsonwebtoken');

async function testSellerProductsWithAuth() {
  try {
    console.log('🔍 Тестирование API товаров продавца с аутентификацией...');
    
    // Находим продавца для тестирования
    console.log('👥 Поиск продавца для тестирования...');
    const sellerResult = await query(`
      SELECT id, email, first_name, last_name 
      FROM users 
      WHERE role = 'seller' 
      LIMIT 1
    `);
    
    if (sellerResult.rows.length === 0) {
      console.log('❌ Продавцы не найдены');
      return;
    }
    
    const seller = sellerResult.rows[0];
    console.log(`✅ Найден продавец: ${seller.first_name} ${seller.last_name} (${seller.email})`);
    
    // Создаем JWT токен для продавца
    const token = jwt.sign(
      { userId: seller.id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    );
    
    console.log(`🔐 JWT токен создан для продавца ${seller.id}`);
    
    // Тестируем запрос товаров продавца (имитируем middleware)
    console.log('\n🧪 Тестирование запроса товаров продавца...');
    
    const productsResult = await query(`
      SELECT 
        p.id,
        p.title,
        p.description,
        p.price_per_day,
        p.status,
        p.created_at,
        p.updated_at,
        p.category_id,
        c.name as category_name,
        (
          SELECT json_agg(
            json_build_object(
              'id', pi.id,
              'image_url', pi.image_url,
              'is_main', pi.is_primary,
              'display_order', pi.sort_order
            ) ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.created_at ASC
          )
          FROM product_images pi 
          WHERE pi.product_id = p.id
        ) as images,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.seller_id = $1
      ORDER BY p.created_at DESC
      LIMIT 10
    `, [seller.id]);
    
    console.log('✅ Запрос товаров выполнен успешно');
    console.log(`📊 Найдено товаров: ${productsResult.rows.length}`);
    
    if (productsResult.rows.length > 0) {
      console.log('\n📦 Детали товаров:');
      productsResult.rows.forEach((product, index) => {
        console.log(`\n${index + 1}. ${product.title}`);
        console.log(`   ID: ${product.id}`);
        console.log(`   Статус: ${product.status}`);
        console.log(`   Категория: ${product.category_name}`);
        console.log(`   Цена за день: ${product.price_per_day} ₽`);
        console.log(`   Изображений: ${product.images_count}`);
        console.log(`   Создан: ${product.created_at}`);
        
        if (product.images && product.images.length > 0) {
          console.log(`   🖼️ Изображения: ${product.images.length} шт.`);
          product.images.forEach((img, imgIndex) => {
            console.log(`      ${imgIndex + 1}. ${img.is_main ? '⭐' : '📷'} ${img.image_url}`);
          });
        }
      });
    } else {
      console.log('ℹ️ У продавца нет товаров');
    }
    
    // Проверяем общее количество товаров продавца
    const totalCountResult = await query(`
      SELECT COUNT(*) as total
      FROM products p
      WHERE p.seller_id = $1
    `, [seller.id]);
    
    console.log(`\n📊 Общее количество товаров продавца: ${totalCountResult.rows[0].total}`);
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    process.exit(0);
  }
}

testSellerProductsWithAuth();
