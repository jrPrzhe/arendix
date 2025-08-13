const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function addReviewActionTypes() {
  try {
    console.log('🔍 Добавляем недостающие типы действий для отзывов...\n');
    
    // Проверяем существующие значения
    const existingValues = await pool.query(`
      SELECT enumlabel
      FROM pg_enum
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'admin_action_type')
      ORDER BY enumsortorder
    `);
    
    console.log('📋 Существующие значения admin_action_type:');
    existingValues.rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.enumlabel}`);
    });
    
    // Проверяем, какие значения нам нужны
    const neededValues = ['update_review', 'delete_review', 'moderate_review'];
    const missingValues = neededValues.filter(needed => 
      !existingValues.rows.some(existing => existing.enumlabel === needed)
    );
    
    if (missingValues.length === 0) {
      console.log('\n✅ Все необходимые значения уже существуют');
      return;
    }
    
    console.log(`\n🔧 Добавляем недостающие значения: ${missingValues.join(', ')}`);
    
    // Добавляем недостающие значения
    for (const value of missingValues) {
      try {
        await pool.query(`
          ALTER TYPE admin_action_type ADD VALUE '${value}'
        `);
        console.log(`✅ Добавлено: ${value}`);
      } catch (error) {
        if (error.code === '42710') { // duplicate_object
          console.log(`⚠️ Значение ${value} уже существует`);
        } else {
          console.log(`❌ Ошибка добавления ${value}:`, error.message);
        }
      }
    }
    
    // Проверяем результат
    const finalValues = await pool.query(`
      SELECT enumlabel
      FROM pg_enum
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'admin_action_type')
      ORDER BY enumsortorder
    `);
    
    console.log('\n🎯 Финальные значения admin_action_type:');
    finalValues.rows.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.enumlabel}`);
    });
    
    console.log('\n🎉 Обновление завершено!');
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

addReviewActionTypes();
