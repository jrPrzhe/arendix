import axios from 'axios';

// Создание экземпляра axios с базовой конфигурацией
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Интерцептор для добавления токена к запросам
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Детальное логирование запроса
    const logData = {
      method: config.method?.toUpperCase(),
      url: config.url,
      headers: config.headers,
      hasToken: !!token
    };
    
    if (config.data instanceof FormData) {
      logData.dataType = 'FormData';
      logData.formDataKeys = Array.from(config.data.keys());
      logData.formDataValues = Array.from(config.data.entries()).map(([key, value]) => {
        if (value instanceof File) {
          return [key, `File: ${value.name} (${value.type}, ${value.size} bytes)`];
        }
        return [key, value];
      });
    } else if (config.data) {
      logData.dataType = 'JSON/Object';
      logData.data = config.data;
    } else {
      logData.dataType = 'No data';
    }
    
    console.log('📤 API Request:', logData);
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ответов
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('❌ API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method,
      data: error.response?.data,
      headers: error.response?.headers,
      message: error.message,
      stack: error.stack
    });
    
    // Дополнительная информация для отладки
    if (error.response?.status >= 400) {
      console.error('❌ HTTP Error Details:', {
        status: error.response.status,
        statusText: error.response.statusText,
        url: error.config?.url,
        method: error.config?.method?.toUpperCase(),
        requestData: error.config?.data,
        responseData: error.response.data,
        responseHeaders: error.response.headers
      });
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API для аутентификации
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification: (email) => api.post('/auth/resend-verification', { email }),
  getProfile: () => api.get('/auth/me'),
};

// API для пользователей
export const usersAPI = {
  getUsers: (params) => api.get('/users', { params }),
  getUser: (id) => api.get(`/users/${id}`),
  createUser: (userData) => api.post('/users', userData),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// API для товаров
export const productsAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  createProduct: (productData) => api.post('/products', productData),
  updateProduct: (id, productData) => api.put(`/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

// API для публичных категорий
export const publicCategoriesAPI = {
  getCategories: () => api.get('/categories'),
  getCategory: (id) => api.get(`/categories/${id}`),
};

// API для продавцов
export const sellersAPI = {
  getSellers: (params = {}) => api.get('/seller/list', { params }),
  getSeller: (id) => api.get(`/seller/${id}`),
  getSellerProducts: (sellerId, params) => api.get(`/seller/${sellerId}/products`, { params }),
  getSellerReviews: (sellerId, params) => api.get(`/sellers/${sellerId}/reviews`, { params }),
  createSellerReview: (sellerId, reviewData) => api.post(`/sellers/${sellerId}/reviews`, reviewData),
  updateSellerProfile: (id, profileData) => api.put(`/sellers/${id}/profile`, profileData),
  
  // Настройки магазина
  getCategorySettings: () => api.get('/seller-settings/categories'),
  updateCategorySettings: (categories) => api.put('/seller-settings/categories', { categories }),
  getSchedule: () => api.get('/seller-settings/schedule'),
  updateSchedule: (schedule) => api.put('/seller-settings/schedule', { schedule }),
  getBanner: () => api.get('/seller-settings/banner'),
  uploadBanner: (formData) => api.post('/seller-settings/banner/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateBannerText: (bannerData) => api.put('/seller-settings/banner/text', bannerData),
  
  // Геолокация (Location)
  getLocation: () => api.get('/seller-settings/location'),
  updateLocation: (locationData) => api.put('/seller-settings/location', locationData),
  
  // Адреса продавца (Addresses)
  getAddresses: () => api.get('/seller-settings/addresses'),
  createAddress: (addressData) => api.post('/seller-settings/addresses', addressData),
  updateAddress: (addressId, addressData) => api.put(`/seller-settings/addresses/${addressId}`, addressData),
  deleteAddress: (addressId) => api.delete(`/seller-settings/addresses/${addressId}`),
  reorderAddresses: (addressIds) => api.put('/seller-settings/addresses/reorder', { addressIds }),
  
  // Город магазина
  getStoreCity: () => api.get('/seller-settings/store-city'),
  updateStoreCity: (cityId) => api.put('/seller-settings/store-city', { cityId }),

  // Статус заполнения профиля
  getProfileCompletion: () => api.get('/seller-settings/profile-completion'),
  
  // Публичные настройки магазина
  getPublicSettings: (sellerId) => api.get(`/seller-settings/${sellerId}/public`),
  
  // Статистика продавца
  getStats: () => api.get('/seller/stats'),
  
  // Альтернативные методы для совместимости (убраны дубли)
};

// API для отзывов
export const reviewsAPI = {
  getSellerReviews: (sellerId, params) => api.get(`/seller/${sellerId}/reviews`, { params }),
  createReview: (sellerId, reviewData) => api.post(`/seller/${sellerId}/reviews`, reviewData),
  updateReview: (reviewId, reviewData) => api.put(`/reviews/${reviewId}`, reviewData),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
  
  // Новые методы для системы отзывов
  getRequiredReviews: () => api.get('/reviews/required'),
  createReviewForBooking: (bookingId, reviewData) => api.post(`/reviews/${bookingId}`, reviewData),
  getUserReviews: (params) => api.get('/reviews/my', { params }),
  getUserReviewStats: () => api.get('/reviews/my/stats'),
  getUserPublicReviews: (userId) => api.get(`/reviews/user/${userId}`),
  
  // Методы для отзывов о товарах
  getProductReviews: (productId) => api.get(`/reviews/product/${productId}`),
  createReviewForProduct: (productId, bookingId, reviewData) => api.post(`/reviews/product/${productId}/booking/${bookingId}`, reviewData),
  getUserProductBookings: (productId) => api.get(`/reviews/product/${productId}/bookings`),
};

// API для акций (промо-наборов)
export const promotionsAPI = {
  // Продавец
  getSellerPromotions: () => api.get('/promotions/seller'),
  createPromotion: (formData) => api.post('/promotions/seller', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updatePromotion: (id, data) => api.put(`/promotions/seller/${id}`, data),
  updatePromotionCover: (id, formData) => api.put(`/promotions/seller/${id}/cover`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  // Публичные
  getSellerPublicPromotions: (sellerId) => api.get(`/promotions/seller/${sellerId}/list`),
  getPromotion: (id) => api.get(`/promotions/${id}`),
  // Бронирование акций
  checkAvailability: (id, params) => api.post(`/promotions/${id}/book?check_only=true`, params),
  bookPromotion: (id, bookingData) => api.post(`/promotions/${id}/book`, bookingData),
};



// API для бронирований
export const bookingsAPI = {
  // === НОВЫЙ ЖИЗНЕННЫЙ ЦИКЛ БРОНИРОВАНИЯ ===
  
  // Создание черновика бронирования
  createDraft: (bookingData) => api.post('/bookings/draft', bookingData),
  
  // Подписание договора клиентом и отправка продавцу (draft → pending)
  signContractAndSubmit: (bookingId, contractData) => api.post(`/bookings/${bookingId}/sign-and-submit`, { contractData }),
  
  // Подписание договора продавцом и подтверждение (pending → confirmed)
  signContractAndConfirm: (bookingId, contractData) => api.post(`/bookings/${bookingId}/sign-and-confirm`, { contractData }),
  
  // Передача товара в аренду (confirmed → in_progress)
  transferItem: (bookingId) => api.post(`/bookings/${bookingId}/transfer`),
  
  // Завершение аренды - возврат товара (in_progress → completed)
  completeBooking: (bookingId) => api.post(`/bookings/${bookingId}/complete`),
  
  // Отклонение бронирования продавцом
  rejectBooking: (bookingId, reason) => api.post(`/bookings/${bookingId}/reject`, { reason }),
  
  // Отмена бронирования
  cancelBooking: (bookingId, reason) => api.post(`/bookings/${bookingId}/cancel`, { reason }),
  
  // Проверка доступности товара
  checkAvailability: (productId, params) => api.get(`/bookings/availability/${productId}`, { params }),
  
  // === ОБРАТНАЯ СОВМЕСТИМОСТЬ ===
  
  // Старые методы для обратной совместимости
  submitBooking: (bookingId, contractData) => {
    if (contractData) {
      return api.post(`/bookings/${bookingId}/sign-and-submit`, { contractData });
    }
    return api.post(`/bookings/${bookingId}/submit`);
  },
  
  confirmBooking: (bookingId, contractData) => {
    if (contractData) {
      return api.post(`/bookings/${bookingId}/sign-and-confirm`, { contractData });
    }
    return api.post(`/bookings/${bookingId}/confirm`);
  },
  
  // Получение списка бронирований пользователя
  getUserBookings: (params = {}) => api.get('/bookings', { params }),
  
  // Получение всех бронирований (для администратора)
  getAllBookings: (params = {}) => api.get('/bookings/admin/all', { params }),
  
  // Удаление бронирования (для администратора)
  deleteBooking: (bookingId) => api.delete(`/bookings/admin/${bookingId}`),
  
  // Удаление всех бронирований (для администратора)
  deleteAllBookings: () => api.delete('/admin/bookings/all'),
  
  // Получение деталей бронирования
  getBookingDetails: (bookingId) => api.get(`/bookings/${bookingId}`),
  
  // Сохранение договора
  saveContract: (bookingId, contractData) => api.post(`/bookings/${bookingId}/contract`, contractData),
  
  // Получение договора
  getContract: (bookingId) => api.get(`/bookings/${bookingId}/contract`),
  
  // Скачивание PDF договора
  downloadContractPDF: (bookingId) => api.get(`/bookings/${bookingId}/contract/pdf`),
  
  // Обновление статуса бронирования
  updateBookingStatus: (bookingId, statusData) => api.patch(`/bookings/${bookingId}/status`, statusData),
};

// API для сообщений
export const messagesAPI = {
  getChats: () => api.get('/messages/chats'),
  getMessages: (chatId) => api.get(`/messages/${chatId}/messages`),
  sendMessage: (chatId, messageText) => api.post(`/messages/${chatId}/messages`, { message_text: messageText }),
  sendMessageWithImage: (formData) => api.post('/messages/send-with-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  getUnreadCount: () => api.get('/messages/unread-count'),
  markAsRead: (chatId) => api.patch(`/messages/${chatId}/mark-read`),
  initiateChat: (productId) => api.post(`/messages/initiate/${productId}`),
  getChatLogs: (bookingId) => api.get(`/messages/${bookingId}/logs`), // Оставляем для совместимости
};

// API для категорий
export const categoriesAPI = {
  getCategories: (params) => api.get('/categories', { params }),
  getCategory: (id) => api.get(`/categories/${id}`),
  getCategoryDimensions: (id) => api.get(`/categories/${id}/dimensions`),
  createCategory: (categoryData) => api.post('/categories', categoryData),
  updateCategory: (id, categoryData) => api.put(`/categories/${id}`, categoryData),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

// API для городов
export const citiesAPI = {
  // Получить все города
  getCities: () => api.get('/cities'),
  
  // Поиск городов по названию
  searchCities: (query) => api.get('/cities/search', { params: { q: query } }),
  
  // Получить город по ID
  getCity: (cityId) => api.get(`/cities/${cityId}`),
};

// API для администратора
export const adminAPI = {
  // Статистика
  getStats: () => api.get('/admin/stats'),
  
  // Пользователи
  getUsers: (params) => api.get('/admin/users', { params }),
  createUser: (userData) => api.post('/admin/users', userData),
  updateUser: (id, userData) => api.put(`/admin/users/${id}`, userData),
  changeUserStatus: (id, status, reason) => api.patch(`/admin/users/${id}/status`, { status, reason }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  
  // Товары
  getProducts: (params) => api.get('/admin/products', { params }),
  moderateProduct: (id, status, reason) => api.patch(`/admin/products/${id}/moderate`, { status, reason }),
  updateProduct: (id, productData) => api.put(`/admin/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  
  // Категории
  getCategories: () => api.get('/admin/categories'),
  createCategory: (categoryData) => api.post('/admin/categories', categoryData),
  updateCategory: (id, categoryData) => api.put(`/admin/categories/${id}`, categoryData),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`),
  
  // Логи
  getLogs: (params) => api.get('/admin/logs', { params }),
  
  // Чаты
  getChats: () => api.get('/admin/chats'),
  getChatMessages: (chatId) => api.get(`/admin/chats/${chatId}/messages`),
  sendChatMessage: (chatId, messageText) => api.post(`/admin/chats/${chatId}/messages`, { message_text: messageText }),
  
  // Получение всех пользователей для создания чатов
  getAllUsers: () => api.get('/admin/users/all'),
  
  // Создание чата с пользователем
  createChat: (userId) => api.post('/admin/chats/create', { userId }),
  
  // Отзывы
  getAllReviews: (params) => api.get('/admin/reviews', { params }),
  getReview: (id) => api.get(`/admin/reviews/${id}`),
  updateReview: (id, reviewData) => api.put(`/admin/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
  moderateReview: (id, status, reason) => api.patch(`/admin/reviews/${id}/moderate`, { status, reason }),
  
  // Рекламы
  getAdvertisements: () => api.get('/advertisements/admin/all'),
  createAdvertisement: (adData) => {
    // Если adData является FormData, не устанавливаем Content-Type
    const config = adData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    
    console.log('🔄 Отправка запроса на создание рекламы:', {
      config,
      isFormData: adData instanceof FormData,
      formDataKeys: adData instanceof FormData ? Array.from(adData.keys()) : Object.keys(adData)
    });
    
    if (adData instanceof FormData) {
      console.log('📋 Содержимое FormData:');
      for (let [key, value] of adData.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      }
    } else {
      console.log('📋 Содержимое JSON данных:', adData);
    }
    
    return api.post('/advertisements', adData, config);
  },
  updateAdvertisement: (id, adData) => {
    // Если adData является FormData, не устанавливаем Content-Type
    const config = adData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    
    console.log('🔄 Отправка запроса на обновление рекламы:', {
      id,
      config,
      isFormData: adData instanceof FormData,
      formDataKeys: adData instanceof FormData ? Array.from(adData.keys()) : Object.keys(adData)
    });
    
    if (adData instanceof FormData) {
      console.log('📋 Содержимое FormData:');
      for (let [key, value] of adData.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      }
    } else {
      console.log('📋 Содержимое JSON данных:', adData);
    }
    
    return api.put(`/advertisements/${id}`, adData, config);
  },
  deleteAdvertisement: (id) => api.delete(`/advertisements/${id}`),
  toggleAdvertisementStatus: (id, isActive) => api.patch(`/advertisements/${id}/status`, { is_active: isActive }),
  updateAdvertisementOrder: (advertisements) => api.patch('/advertisements/order', { advertisements }),
  // Акции
  getPromotions: () => api.get('/admin/promotions'),
  updatePromotionStatus: (id, data) => api.patch(`/admin/promotions/${id}/status`, data),
};

// API для продавца
export const sellerAPI = {
  // Статистика
  getStats: () => api.get('/seller/stats'),
  
  // Товары
  getProducts: (params) => api.get('/seller/products', { params }),
  createProduct: (productData) => api.post('/seller/products', productData),
  updateProduct: (id, productData) => {
    // Если productData является FormData, не устанавливаем Content-Type
    const config = productData instanceof FormData 
      ? { headers: { 'Content-Type': 'multipart/form-data' } }
      : {};
    
    console.log('🔄 Отправка запроса на обновление товара:', {
      id,
      config,
      isFormData: productData instanceof FormData,
      formDataKeys: productData instanceof FormData ? Array.from(productData.keys()) : Object.keys(productData)
    });
    
    if (productData instanceof FormData) {
      console.log('📋 Содержимое FormData:');
      for (let [key, value] of productData.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      }
    } else {
      console.log('📋 Содержимое JSON данных:', productData);
    }
    
    return api.put(`/seller/products/${id}`, productData, config);
  },
  archiveProduct: (id) => api.patch(`/seller/products/${id}/archive`),
  restoreProduct: (id) => api.patch(`/seller/products/${id}/restore`),
  toggleProductVisibility: (id, showInStore) => api.patch(`/seller/products/${id}/visibility`, { show_in_store: showInStore }),
  // Изображения товара (продавец)
  getProductImages: (productId) => api.get(`/seller/products/${productId}/images`),
  deleteProductImage: (productId, imageId) => api.delete(`/seller/products/${productId}/images/${imageId}`),
  setPrimaryImage: (productId, imageId) => api.patch(`/seller/products/${productId}/images/${imageId}/primary`),
  updateImageOrder: (productId, orderData) => api.patch(`/seller/products/${productId}/images/order`, { images: orderData }),
  replaceProductImage: (productId, imageId, formData) => api.put(`/seller/products/${productId}/images/${imageId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  addProductImages: (productId, formData) => api.post(`/seller/products/${productId}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  
  // Заказы
  getOrders: (params) => api.get('/seller/orders', { params }),
  updateOrderStatus: (id, status, reason) => api.patch(`/seller/orders/${id}/status`, { status, reason }),
  
  // Календарь
  getCalendar: (productId, month, year) => api.get(`/seller/calendar/${productId}`, { params: { month, year } }),
  
  // Профиль
  getProfile: () => api.get('/seller/profile'),
  updateProfile: (profileData) => api.put('/seller/profile', profileData),
  
  // Сообщения
  getMessages: (params) => api.get('/seller/messages', { params }),
  getMessageHistory: (bookingId) => api.get(`/seller/messages/${bookingId}`),
  sendMessage: (bookingId, content) => api.post(`/seller/messages/${bookingId}`, { content }),
  
  // Обновление статуса бронирования
  updateBookingStatus: (id, statusData) => api.patch(`/seller/bookings/${id}/status`, statusData),
  
  // Отмена бронирования
  cancelBooking: (id, reason) => api.post(`/bookings/${id}/cancel`, { reason }),
};

// API для клиента
export const clientAPI = {
  // Статистика
  getStats: () => api.get('/client/stats'),
  
  // Бронирования
  getBookings: (params) => api.get('/client/bookings', { params }),
  getBooking: (id) => api.get(`/client/bookings/${id}`),
  getBookingDetails: (id) => api.get(`/client/bookings/${id}`), // Алиас для совместимости
  cancelBooking: (id, reason) => api.patch(`/client/bookings/${id}/cancel`, { reason }),
  updateBookingStatus: (id, statusData) => api.patch(`/client/bookings/${id}/status`, statusData),
  
  // Договоры
  saveContract: (bookingId, contractData) => api.post(`/bookings/${bookingId}/contract`, contractData),
  getContract: (bookingId) => api.get(`/bookings/${bookingId}/contract`),
  downloadContractPDF: (bookingId) => api.get(`/bookings/${bookingId}/contract/pdf`),
  
  // Избранное
  getFavorites: (params) => api.get('/client/favorites', { params }),
  addToFavorites: (productId) => api.post('/client/favorites', { product_id: productId }),
  removeFromFavorites: (productId) => api.delete(`/client/favorites/${productId}`),
  
  // Сообщения
  getMessages: (params) => api.get('/client/messages', { params }),
  getMessageHistory: (bookingId) => api.get(`/client/messages/${bookingId}`),
  sendMessage: (bookingId, content) => api.post(`/client/messages/${bookingId}`, { content }),
  
  // Отзывы
  getReviews: (params) => api.get('/client/reviews', { params }),
  createReview: (reviewData) => api.post('/client/reviews', reviewData),
  updateReview: (id, reviewData) => api.put(`/client/reviews/${id}`, reviewData),
  deleteReview: (id) => api.delete(`/client/reviews/${id}`),
  
  // Профиль
  getProfile: () => api.get('/client/profile'),
  updateProfile: (profileData) => api.put('/client/profile', profileData),
};

// API для уведомлений
export const notificationsAPI = {
  // Получить уведомления пользователя
  getNotifications: (page = 1, limit = 20) => 
    api.get('/notifications', { params: { page, limit } }),
  
  // Получить количество непрочитанных уведомлений
  getUnreadCount: () => api.get('/notifications/unread-count'),
  
  // Получить историю уведомлений по заказу
  getBookingHistory: (bookingId) => 
    api.get(`/notifications/booking/${bookingId}/history`),
  
  // Пометить уведомление как прочитанное
  markAsRead: (notificationId) => 
    api.put(`/notifications/${notificationId}/read`),
  
  // Пометить все уведомления как прочитанные
  markAllAsRead: () => api.put('/notifications/read-all'),
  
  // Удалить уведомление
  deleteNotification: (notificationId) => 
    api.delete(`/notifications/${notificationId}`),
};



// Утилиты для работы с API
export const apiUtils = {
  // Обработка ошибок
  handleError: (error) => {
    console.log('🔍 Обработка ошибки в handleError:', error);
    
    if (error.response?.data?.error) {
      console.log('📝 Найдена ошибка в response.data.error:', error.response.data.error);
      return { message: error.response.data.error };
    }
    if (error.response?.data?.message) {
      console.log('📝 Найдено сообщение в response.data.message:', error.response.data.message);
      return { message: error.response.data.message };
    }
    if (error.message) {
      console.log('📝 Найдено сообщение в error.message:', error.message);
      return { message: error.message };
    }
    if (error.response?.status) {
      console.log('📝 Найден статус ошибки:', error.response.status);
      return { message: `HTTP ${error.response.status}: ${error.response.statusText || 'Ошибка запроса'}` };
    }
    
    console.log('⚠️ Не удалось извлечь сообщение об ошибке, возвращаем дефолтное');
    return { message: 'Произошла ошибка при выполнении запроса' };
  },

  // Форматирование даты
  formatDate: (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  // Форматирование даты и времени
  formatDateTime: (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  // Форматирование цены
  formatPrice: (price) => {
    if (!price) return '0 ₽';
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(price);
  },

  // Получение статуса заказа
  getBookingStatusText: (status) => {
    const statusMap = {
      'draft': 'Черновик',
      'pending': 'Ожидает подтверждения',
      'confirmed': 'Подтверждён',
      'paid': 'Оплачен',
      'ready': 'Готов к передаче',
      'active': 'В аренде',
      'completed': 'Завершён',
      'cancelled': 'Отменён',
    };
    return statusMap[status] || status;
  },

  // Получение статуса товара
  getProductStatusText: (status) => {
    const statusMap = {
      'pending': 'На модерации',
      'active': 'Активен',
      'archived': 'Архивирован',
      'rejected': 'Отклонён',
    };
    return statusMap[status] || status;
  },

  // Получение статуса пользователя
  getUserStatusText: (status) => {
    const statusMap = {
      'active': 'Активен',
      'blocked': 'Заблокирован',
      'pending': 'Ожидает подтверждения',
    };
    return statusMap[status] || status;
  },

  // Получение роли пользователя
  getUserRoleText: (role) => {
    const roleMap = {
      'admin': 'Администратор',
      'seller': 'Продавец',
      'client': 'Клиент',
    };
    return roleMap[role] || role;
  },

  // Валидация email
  validateEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // Валидация телефона
  validatePhone: (phone) => {
    const re = /^\+?[1-9]\d{1,14}$/;
    return re.test(phone.replace(/\D/g, ''));
  },

  // Валидация пароля
  validatePassword: (password) => {
    return password.length >= 6;
  },
};

// API для поиска
export const searchAPI = {
  search: (query, limit = 6) => api.get('/search', { params: { q: query, limit } }),
};

// API для email кампаний
export const emailCampaignsAPI = {
  // Шаблоны
  getTemplates: (params) => api.get('/admin/email-campaigns/templates', { params }),
  getTemplate: (id) => api.get(`/admin/email-campaigns/templates/${id}`),
  createTemplate: (templateData) => api.post('/admin/email-campaigns/templates', templateData),
  updateTemplate: (id, templateData) => api.put(`/admin/email-campaigns/templates/${id}`, templateData),
  deleteTemplate: (id) => api.delete(`/admin/email-campaigns/templates/${id}`),
  
  // Кампании
  getCampaigns: (params) => api.get('/admin/email-campaigns', { params }),
  getCampaign: (id) => api.get(`/admin/email-campaigns/${id}`),
  createCampaign: (campaignData) => api.post('/admin/email-campaigns', campaignData),
  updateCampaign: (id, campaignData) => api.put(`/admin/email-campaigns/${id}`, campaignData),
  deleteCampaign: (id) => api.delete(`/admin/email-campaigns/${id}`),
  executeCampaign: (id) => api.post(`/admin/email-campaigns/${id}/execute`),
  cancelCampaign: (id) => api.post(`/admin/email-campaigns/${id}/cancel`),
  
  // Статистика и логи
  getCampaignStats: (id) => api.get(`/admin/email-campaigns/${id}/stats`),
  getCampaignLogs: (id, params) => api.get(`/admin/email-campaigns/${id}/logs`, { params }),
  
  // Вспомогательные функции
  getUsersByGroups: (groups) => api.post('/admin/email-campaigns/users-by-groups', { groups }),
  sendTestEmail: (emailData) => api.post('/admin/email-campaigns/send-test-email', emailData),
  getTemplateVariables: () => api.get('/admin/email-campaigns/template-variables'),
};

// API для избранного
export const favoritesAPI = {
  // Получить список избранного
  getFavorites: (params) => api.get('/favorites', { params }),
  
  // Добавить товар в избранное
  addToFavorites: (productId) => api.post('/favorites', { product_id: productId }),
  
  // Удалить товар из избранного
  removeFromFavorites: (productId) => api.delete(`/favorites/${productId}`),
  
  // Проверить, находится ли товар в избранном
  checkFavorite: (productId) => api.get(`/favorites/check/${productId}`),
};

// API для новостей
export const newsAPI = {
  getAllNews: (params) => api.get('/news', { params }),
  getNewsBySlug: (slug) => api.get(`/news/${slug}`),
  getNewsById: (id) => api.get(`/news/admin/${id}`),
  createNews: (newsData) => api.post('/news', newsData),
  updateNews: (id, newsData) => api.put(`/news/${id}`, newsData),
  deleteNews: (id) => api.delete(`/news/${id}`),
  toggleLike: (newsId) => api.post(`/news/${newsId}/like`),
  getNewsStats: () => api.get('/news/admin/stats'),
};

export default api; 