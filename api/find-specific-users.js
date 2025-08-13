const { query } = require('./src/config/database');

async function findSpecificUsers() {
  try {
    console.log('🔍 Поиск конкретных пользователей...\n');

    const emails = ['client@arenda.com', 'seller@arenda.com'];
    
    for (const email of emails) {
      const result = await query(`
        SELECT id, email, first_name, last_name, role, status
        FROM users 
        WHERE email = $1
      `, [email]);

      if (result.rows.length > 0) {
        const user = result.rows[0];
        console.log(`✅ Найден: ${user.email} (${user.role}) - ${user.first_name} ${user.last_name} [${user.status}]`);
      } else {
        console.log(`❌ Не найден: ${email}`);
      }
    }

    console.log('\n🔍 Поиск альтернативных пользователей...');
    
    const clientResult = await query(`
      SELECT id, email, first_name, last_name, role, status
      FROM users 
      WHERE role = 'client' AND status = 'active'
      LIMIT 1
    `);

    const sellerResult = await query(`
      SELECT id, email, first_name, last_name, role, status
      FROM users 
      WHERE role = 'seller' AND status = 'active'
      LIMIT 1
    `);

    if (clientResult.rows.length > 0) {
      const client = clientResult.rows[0];
      console.log(`✅ Альтернативный клиент: ${client.email} - ${client.first_name} ${client.last_name}`);
    }

    if (sellerResult.rows.length > 0) {
      const seller = sellerResult.rows[0];
      console.log(`✅ Альтернативный продавец: ${seller.email} - ${seller.first_name} ${seller.last_name}`);
    }

  } catch (error) {
    console.error('❌ Ошибка поиска пользователей:', error);
  }
}

findSpecificUsers(); 