const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/arenda_platform'
});

async function createProductsTable() {
  try {
    console.log('🔧 Создание таблицы products...');
    
    const client = await pool.connect();
    console.log('✅ Подключение к базе данных установлено');
    
    // Проверяем существование таблицы products
    const tableExists = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'products'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      console.log('✅ Таблица products уже существует');
      
      // Проверяем структуру таблицы
      const columns = await client.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_name = 'products'
        ORDER BY ordinal_position;
      `);
      
      console.log('📋 Структура таблицы products:');
      columns.rows.forEach(col => {
        console.log(`   - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'YES' ? '(nullable)' : '(not null)'}`);
      });
      
      // Проверяем количество записей
      const count = await client.query('SELECT COUNT(*) FROM products');
      console.log(`📊 Записей в таблице: ${count.rows[0].count}`);
      
    } else {
      console.log('📋 Создаем таблицу products...');
      
      // Создаем таблицу products с полной структурой
      await client.query(`
        CREATE TABLE products (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(255) NOT NULL,
          description TEXT,
          price DECIMAL(10,2) NOT NULL DEFAULT 0,
          status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive', 'rejected')),
          seller_id UUID,
          category_id UUID,
          quantity INTEGER DEFAULT 1,
          is_available BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
      
      console.log('✅ Таблица products создана');
      
      // Создаем индексы
      await client.query('CREATE INDEX idx_products_status ON products(status)');
      await client.query('CREATE INDEX idx_products_seller_id ON products(seller_id)');
      await client.query('CREATE INDEX idx_products_category_id ON products(category_id)');
      await client.query('CREATE INDEX idx_products_created_at ON products(created_at)');
      
      console.log('✅ Индексы созданы');
    }
    
    // Создаем тестовые товары если таблица пустая
    const count = await client.query('SELECT COUNT(*) FROM products');
    if (parseInt(count.rows[0].count) === 0) {
      console.log('📦 Создаем тестовые товары...');
      
      const testProducts = [
        {
          name: 'Свадебная арка',
          description: 'Красивая арка для свадебной церемонии',
          price: 5000,
          status: 'active'
        },
        {
          name: 'Столы для банкета',
          description: 'Комплект столов для банкета на 20 человек',
          price: 3000,
          status: 'pending'
        },
        {
          name: 'Гирлянды светодиодные',
          description: 'Светодиодные гирлянды для украшения',
          price: 1500,
          status: 'active'
        },
        {
          name: 'Стулья складные',
          description: 'Складные стулья для мероприятий',
          price: 800,
          status: 'inactive'
        },
        {
          name: 'Фотоаппарат',
          description: 'Профессиональный фотоаппарат для съемки',
          price: 12000,
          status: 'rejected'
        }
      ];
      
      for (const product of testProducts) {
        await client.query(`
          INSERT INTO products (name, description, price, status)
          VALUES ($1, $2, $3, $4)
        `, [product.name, product.description, product.price, product.status]);
        
        console.log(`   ✅ Товар "${product.name}" создан (статус: ${product.status})`);
      }
    }
    
    // Проверяем статистику
    console.log('\n📊 Проверяем статистику товаров...');
    
    const stats = await client.query(`
      SELECT 
        COUNT(*) as total_products,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_products,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_products,
        COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive_products,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_products
      FROM products
    `);
    
    console.log('📈 Статистика товаров:');
    console.log(`   Всего товаров: ${stats.rows[0].total_products}`);
    console.log(`   На модерации: ${stats.rows[0].pending_products}`);
    console.log(`   Активных: ${stats.rows[0].active_products}`);
    console.log(`   Неактивных: ${stats.rows[0].inactive_products}`);
    console.log(`   Отклоненных: ${stats.rows[0].rejected_products}`);
    
    client.release();
    
    console.log('\n🎉 Таблица products готова к использованию!');
    console.log('📋 Теперь перезапустите API сервер и проверьте статистику');
    
  } catch (error) {
    console.error('❌ Ошибка создания таблицы products:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 База данных недоступна. Проверьте:');
      console.log('   - Запущен ли PostgreSQL сервер');
      console.log('   - Правильность DATABASE_URL в .env файле');
    }
    
  } finally {
    await pool.end();
  }
}

createProductsTable();
