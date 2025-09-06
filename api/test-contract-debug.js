const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Test user credentials
const testUser = {
  email: 'testclient@test.com',
  password: 'password123'
};

let authToken = null;

const getAuthToken = async () => {
  try {
    console.log('🔐 Getting auth token...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, testUser);
    
    if (response.data.success) {
      authToken = response.data.token;
      console.log('✅ Auth token received');
      return authToken;
    } else {
      throw new Error('Login failed');
    }
  } catch (error) {
    console.error('❌ Error getting auth token:', error.response?.data || error.message);
    throw error;
  }
};

const createTestBooking = async () => {
  try {
    console.log('📝 Creating test booking...');
    const response = await axios.post(`${API_BASE_URL}/bookings/draft`, {
      productId: '1ea3c52a-dc6c-40f3-aace-0291c49add1d',
      startDate: '2024-12-20',
      endDate: '2024-12-22',
      quantity: 1,
      notes: 'Test booking for contract debug'
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ Test booking created:', response.data.booking.id);
      return response.data.booking.id;
    } else {
      throw new Error('Failed to create booking');
    }
  } catch (error) {
    console.error('❌ Error creating test booking:', error.response?.data || error.message);
    throw error;
  }
};

const saveContract = async (bookingId) => {
  try {
    console.log('📋 Saving contract...');
    const contractData = {
      Номер_договора: `ДОГ-${bookingId.toString().padStart(6, '0')}`,
      Дата_подписания_ДД_ММ_ГГГГ: new Date().toLocaleDateString('ru-RU'),
      Город_подписания: 'Москва',
      ФИО_Арендодателя_или_НаименованиеЮЛ: 'Иванов Иван Иванович',
      ФИО_Арендатора: 'Петров Петр Петрович',
      Название_декора: 'Тестовый декор',
      Количество_суток: 2,
      Дата_начала_ДД_ММ_ГГГГ: '20.12.2024',
      Дата_окончания_ДД_ММ_ГГГГ: '22.12.2024',
      Сумма_аренды: 2000,
      Сумма_залога: 1000,
      Название_платформы: 'Arendix',
      Email_Арендодателя: 'seller@test.com',
      Email_Арендатора: 'client@test.com',
      Согласие_клиента: 'СОГЛАСЕН',
      Согласие_продавца: '',
      Дата_согласия_клиента: new Date().toLocaleString('ru-RU'),
      Дата_согласия_продавца: ''
    };

    const response = await axios.post(`${API_BASE_URL}/bookings/${bookingId}/contract`, {
      contractData
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ Contract saved successfully');
      console.log('📋 Contract info:', response.data.contractInfo);
      return response.data.contractInfo;
    } else {
      throw new Error('Failed to save contract');
    }
  } catch (error) {
    console.error('❌ Error saving contract:', error.response?.data || error.message);
    throw error;
  }
};

const getContract = async (bookingId) => {
  try {
    console.log('📋 Getting contract...');
    const response = await axios.get(`${API_BASE_URL}/bookings/${bookingId}/contract`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ Contract retrieved successfully');
      console.log('📋 Contract data:', response.data.contract);
      return response.data.contract;
    } else {
      throw new Error('Failed to get contract');
    }
  } catch (error) {
    console.error('❌ Error getting contract:', error.response?.data || error.message);
    throw error;
  }
};

const testContractSystem = async () => {
  try {
    console.log('🚀 Starting contract system debug test...\n');

    // Step 1: Get auth token
    await getAuthToken();

    // Step 2: Create test booking
    const bookingId = await createTestBooking();

    // Step 3: Save contract (client agreement)
    const savedContract = await saveContract(bookingId);

    // Step 4: Get contract to verify it was saved
    const retrievedContract = await getContract(bookingId);

    console.log('\n✅ Contract system debug test completed successfully!');
    console.log('📋 Summary:');
    console.log('- Booking ID:', bookingId);
    console.log('- Contract saved:', !!savedContract);
    console.log('- Contract retrieved:', !!retrievedContract);
    console.log('- Client agreed:', retrievedContract.clientAgreed);
    console.log('- Seller agreed:', retrievedContract.sellerAgreed);

  } catch (error) {
    console.error('\n❌ Contract system debug test failed:', error.message);
  }
};

// Run the test
testContractSystem(); 