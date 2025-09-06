async function testAPI() {
  try {
    console.log('🔍 Тестирование API...\n');
    
    // Тестируем список продавцов
    console.log('📋 Тестирование /api/seller/list...');
    const listRes = await fetch('http://localhost:3001/api/seller/list');
    const list = await listRes.json();
    console.log('Статус:', listRes.status);
    console.log('Успех:', list.success);
    console.log('Количество продавцов:', list.sellers?.length || 0);
    
    if (list.sellers && list.sellers.length > 0) {
      const sellerId = list.sellers[0].id;
      console.log('\n🎯 Тестирование /api/seller/' + sellerId + '...');
      
      const sellerRes = await fetch(`http://localhost:3001/api/seller/${sellerId}`);
      const seller = await sellerRes.json();
      console.log('Статус:', sellerRes.status);
      console.log('Успех:', seller.success);
      
      if (seller.success) {
        console.log('Продавец:', seller.seller.first_name, seller.seller.last_name);
        console.log('Баннер:', seller.seller.banner ? '✅ Есть' : '❌ Нет');
        if (seller.seller.banner) {
          console.log('  - Image URL:', seller.seller.banner.banner_image_url);
          console.log('  - Title:', seller.seller.banner.banner_title);
        }
      } else {
        console.log('Ошибка:', seller.error);
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  }
}

testAPI();













