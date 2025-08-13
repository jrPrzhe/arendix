const { query } = require('./src/config/database');

async function testSellerProductsCRUD() {
  try {
    console.log('🔧 Тестирование CRUD операций с товарами продавца...\n');
    
    // Используем ID продавца topbloggirs@gmail.com
    const sellerId = '92896506-1201-4518-8b43-e566132bb080';
    console.log('🔍 Тестируем для продавца:', sellerId);
    
    // 1. Тестируем создание товара
    console.log('\n1️⃣ Тестирование создания товара...');
    try {
      const testProduct = {
        title: 'Тестовый товар для проверки API',
        description: 'Это тестовый товар, созданный для проверки работы API создания товаров',
        price_per_day: '500.00',
        category_id: '1d534769-660c-4a44-9ffc-f270c697b840', // ID категории "Мебель"
        quantity: 2
      };
      
      // Проверяем, что категория существует
      const categoryCheck = await query('SELECT id, name FROM categories WHERE id = $1', [testProduct.category_id]);
      if (categoryCheck.rows.length === 0) {
        console.log('❌ Категория не найдена, используем первую доступную...');
        const firstCategory = await query('SELECT id, name FROM categories LIMIT 1');
        if (firstCategory.rows.length > 0) {
          testProduct.category_id = firstCategory.rows[0].id;
          console.log(`✅ Используем категорию: ${firstCategory.rows[0].name}`);
        } else {
          console.log('❌ Нет доступных категорий');
          return;
        }
      } else {
        console.log(`✅ Категория найдена: ${categoryCheck.rows[0].name}`);
      }
      
      // Создаем товар
      const createResult = await query(`
        INSERT INTO products (title, description, price_per_day, category_id, seller_id, status, quantity, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, 'moderation', $6, NOW(), NOW())
        RETURNING id, title, description, price_per_day, category_id, status, quantity, created_at
      `, [testProduct.title, testProduct.description, testProduct.price_per_day, testProduct.category_id, sellerId, testProduct.quantity]);
      
      if (createResult.rows.length > 0) {
        const newProduct = createResult.rows[0];
        console.log('✅ Товар создан успешно:');
        console.log(`   ID: ${newProduct.id}`);
        console.log(`   Название: ${newProduct.title}`);
        console.log(`   Статус: ${newProduct.status}`);
        console.log(`   Количество: ${newProduct.quantity}`);
        
        // Сохраняем ID для дальнейших тестов
        const testProductId = newProduct.id;
        
        // 2. Тестируем обновление товара
        console.log('\n2️⃣ Тестирование обновления товара...');
        try {
          const updatedData = {
            title: 'Обновленный тестовый товар',
            description: 'Это обновленное описание тестового товара',
            price_per_day: '750.00',
            category_id: testProduct.category_id,
            quantity: 3
          };
          
          const updateResult = await query(`
            UPDATE products 
            SET title = $1, description = $2, price_per_day = $3, quantity = $4, 
                status = 'moderation', updated_at = NOW()
            WHERE id = $5 AND seller_id = $6
            RETURNING id, title, description, price_per_day, status, quantity, updated_at
          `, [updatedData.title, updatedData.description, updatedData.price_per_day, updatedData.quantity, testProductId, sellerId]);
          
          if (updateResult.rows.length > 0) {
            const updatedProduct = updateResult.rows[0];
            console.log('✅ Товар обновлен успешно:');
            console.log(`   Новое название: ${updatedProduct.title}`);
            console.log(`   Новая цена: ${updatedProduct.price_per_day} ₽/день`);
            console.log(`   Новое количество: ${updatedProduct.quantity}`);
            console.log(`   Статус: ${updatedProduct.status}`);
          } else {
            console.log('❌ Ошибка обновления товара');
          }
          
        } catch (updateError) {
          console.log('❌ Ошибка обновления товара:', updateError.message);
        }
        
        // 3. Тестируем получение обновленного товара
        console.log('\n3️⃣ Тестирование получения обновленного товара...');
        try {
          const getResult = await query(`
            SELECT 
              p.id, p.title, p.description, p.price_per_day, p.status, p.quantity,
              p.created_at, p.updated_at, p.category_id, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.id = $1 AND p.seller_id = $2
          `, [testProductId, sellerId]);
          
          if (getResult.rows.length > 0) {
            const product = getResult.rows[0];
            console.log('✅ Товар получен успешно:');
            console.log(`   Название: ${product.title}`);
            console.log(`   Описание: ${product.description}`);
            console.log(`   Цена: ${product.price_per_day} ₽/день`);
            console.log(`   Категория: ${product.category_name}`);
            console.log(`   Статус: ${product.status}`);
            console.log(`   Количество: ${product.quantity}`);
            console.log(`   Создан: ${product.created_at}`);
            console.log(`   Обновлен: ${product.updated_at}`);
          } else {
            console.log('❌ Товар не найден после обновления');
          }
          
        } catch (getError) {
          console.log('❌ Ошибка получения товара:', getError.message);
        }
        
        // 4. Тестируем удаление товара
        console.log('\n4️⃣ Тестирование удаления товара...');
        try {
          const deleteResult = await query(`
            DELETE FROM products WHERE id = $1 AND seller_id = $2
          `, [testProductId, sellerId]);
          
          if (deleteResult.rowCount > 0) {
            console.log('✅ Товар удален успешно');
            
            // Проверяем, что товар действительно удален
            const checkDeleted = await query(`
              SELECT id FROM products WHERE id = $1
            `, [testProductId]);
            
            if (checkDeleted.rows.length === 0) {
              console.log('✅ Подтверждение: товар полностью удален из базы');
            } else {
              console.log('⚠️ Внимание: товар все еще существует в базе');
            }
          } else {
            console.log('❌ Ошибка удаления товара');
          }
          
        } catch (deleteError) {
          console.log('❌ Ошибка удаления товара:', deleteError.message);
        }
        
      } else {
        console.log('❌ Ошибка создания тестового товара');
      }
      
    } catch (createError) {
      console.log('❌ Ошибка создания товара:', createError.message);
    }
    
    // 5. Проверяем текущие товары продавца
    console.log('\n5️⃣ Проверка текущих товаров продавца...');
    try {
      const currentProducts = await query(`
        SELECT 
          p.id, p.title, p.status, p.price_per_day, p.quantity,
          c.name as category_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.seller_id = $1
        ORDER BY p.created_at DESC
      `, [sellerId]);
      
      console.log(`✅ Текущих товаров у продавца: ${currentProducts.rows.length}`);
      
      if (currentProducts.rows.length > 0) {
        console.log('\n📦 Список товаров:');
        currentProducts.rows.forEach((product, index) => {
          console.log(`\n${index + 1}. ${product.title}`);
          console.log(`   ID: ${product.id}`);
          console.log(`   Статус: ${product.status}`);
          console.log(`   Цена: ${product.price_per_day} ₽/день`);
          console.log(`   Количество: ${product.quantity}`);
          console.log(`   Категория: ${product.category_name}`);
        });
      }
      
    } catch (listError) {
      console.log('❌ Ошибка получения списка товаров:', listError.message);
    }
    
    console.log('\n✅ Тестирование CRUD операций завершено');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSellerProductsCRUD();
