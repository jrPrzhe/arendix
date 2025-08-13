import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { adminAPI, messagesAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import ProductModerationModal from '../components/ProductModerationModal';
import ChatLogs from '../components/ChatLogs';
import UserEditModal from '../components/UserEditModal';
import ProductEditModal from '../components/ProductEditModal';
import AdminChatWindow from '../components/AdminChatWindow';
import CategoryManagementModal from '../components/CategoryManagementModal';
import ReviewEditModal from '../components/ReviewEditModal';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #e9ecef;
`;

const Title = styled.h1`
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
`;

const MenuContainer = styled.div`
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
`;

const MenuButton = styled.button`
  padding: 12px 24px;
  background: ${props => props.active ? '#3498db' : '#f8f9fa'};
  color: ${props => props.active ? 'white' : '#495057'};
  border: 2px solid ${props => props.active ? '#3498db' : '#dee2e6'};
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.active ? '#2980b9' : '#e9ecef'};
    border-color: ${props => props.active ? '#2980b9' : '#adb5bd'};
  }
`;

const ContentArea = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  min-height: 400px;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
`;

const StatCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 25px;
  border-radius: 12px;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 10px;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  opacity: 0.9;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
`;

const Th = styled.th`
  background: #f8f9fa;
  padding: 15px;
  text-align: left;
  border-bottom: 2px solid #dee2e6;
  font-weight: 600;
  color: #495057;
`;

const Td = styled.td`
  padding: 15px;
  border-bottom: 1px solid #dee2e6;
  color: #6c757d;
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  margin: 0 4px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  
  &.edit {
    background: #ffc107;
    color: #212529;
    
    &:hover {
      background: #e0a800;
    }
  }
  
  &.delete {
    background: #dc3545;
    color: white;
    
    &:hover {
      background: #c82333;
    }
  }

  &.moderate {
    background: #17a2b8;
    color: white;
    
    &:hover {
      background: #138496;
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6c757d;
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
`;

const FilterSelect = styled.select`
  padding: 8px 12px;
  border: 2px solid #dee2e6;
  border-radius: 6px;
  background: white;
  font-size: 0.9rem;
  min-width: 150px;

  &:focus {
    outline: none;
    border-color: #3498db;
  }
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;

  &.moderation {
    background: #fff3cd;
    color: #856404;
  }

  &.active {
    background: #d4edda;
    color: #155724;
  }

  &.inactive {
    background: #f8d7da;
    color: #721c24;
  }

  &.draft {
    background: #e2e3e5;
    color: #383d41;
  }
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
  border: 1px solid #c3e6cb;
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
  border: 1px solid #f5c6cb;
`;

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeMenu, setActiveMenu] = useState('stats');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Состояния для отзывов
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewFilters, setReviewFilters] = useState({
    search: '',
    status: '',
    rating: ''
  });
  const [reviewPagination, setReviewPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });
  
  // Состояния для модерации
  const [moderationModal, setModerationModal] = useState({
    isOpen: false,
    product: null,
    loading: false
  });
  
  // Состояния для редактирования пользователей
  const [userEditModal, setUserEditModal] = useState({
    isOpen: false,
    user: null
  });
  
  // Состояния для редактирования товаров
  const [productEditModal, setProductEditModal] = useState({
    isOpen: false,
    product: null
  });
  
  // Состояния для управления категориями
  const [categoryModal, setCategoryModal] = useState({
    isOpen: false
  });
  
  // Состояния для управления отзывами
  const [reviewEditModal, setReviewEditModal] = useState({
    isOpen: false,
    review: null
  });
  
  // Фильтры для товаров
  const [productFilters, setProductFilters] = useState({
    status: '',
    category_id: '',
    search: ''
  });

  // Загрузка статистики
  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getStats();
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка пользователей
  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers();
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка товаров
  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {};
      if (productFilters.status) params.status = productFilters.status;
      if (productFilters.category_id) params.category_id = productFilters.category_id;
      if (productFilters.search) params.search = productFilters.search;
      
      const response = await adminAPI.getProducts(params);
      if (response.data.success) {
        setProducts(response.data.products);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка чатов
  const loadChats = async () => {
    try {
      setChatsLoading(true);
      setError('');
      console.log('🔄 Загрузка чатов для админа...');
      const response = await adminAPI.getChats();
      console.log('📡 Ответ API чатов для админа:', response.data);
      if (response.data.success) {
        setChats(response.data.chats);
        console.log(`✅ Загружено чатов для админа: ${response.data.chats.length}`);
      } else {
        setError('Ошибка загрузки чатов');
        console.log('❌ Ошибка загрузки чатов:', response.data.error);
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
      console.log('❌ Ошибка API чатов для админа:', error);
    } finally {
      setChatsLoading(false);
    }
  };

  // Загрузка отзывов
  const loadReviews = async () => {
    try {
      setReviewsLoading(true);
      setError('');
      
      const params = {
        page: reviewPagination.page,
        limit: reviewPagination.limit
      };
      
      if (reviewFilters.search) params.search = reviewFilters.search;
      if (reviewFilters.status) params.status = reviewFilters.status;
      if (reviewFilters.rating) params.rating = reviewFilters.rating;
      
      const response = await adminAPI.getAllReviews(params);
      
      if (response.data.success) {
        setReviews(response.data.reviews);
        setReviewPagination(response.data.pagination);
      } else {
        setError('Ошибка загрузки отзывов');
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
    } finally {
      setReviewsLoading(false);
    }
  };

  // Функции для модерации
  const handleOpenModerationModal = (product) => {
    setModerationModal({
      isOpen: true,
      product,
      loading: false
    });
  };

  const handleCloseModerationModal = () => {
    setModerationModal({
      isOpen: false,
      product: null,
      loading: false
    });
  };

  const handleModerateProduct = async (productId, status, reason) => {
    try {
      setModerationModal(prev => ({ ...prev, loading: true }));
      
      const response = await adminAPI.moderateProduct(productId, status, reason);
      
      if (response.data.success) {
        setSuccessMessage(`Товар успешно ${status === 'active' ? 'одобрен' : 'отклонен'}`);
        handleCloseModerationModal();
        loadProducts(); // Перезагружаем список товаров
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setModerationModal(prev => ({ ...prev, loading: false }));
    }
  };

  // Функции для управления пользователями
  const handleOpenUserEditModal = (user) => {
    setUserEditModal({
      isOpen: true,
      user
    });
  };

  const handleCloseUserEditModal = () => {
    setUserEditModal({
      isOpen: false,
      user: null
    });
  };

  const handleSaveUser = async (userId, userData) => {
    try {
      const response = await adminAPI.updateUser(userId, userData);
      if (response.data.success) {
        setSuccessMessage('Пользователь успешно обновлен');
        loadUsers(); // Перезагружаем список пользователей
      }
    } catch (error) {
      throw new Error(apiUtils.handleError(error).message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этого пользователя? Это действие нельзя отменить.')) {
      return;
    }

    try {
      const response = await adminAPI.deleteUser(userId);
      if (response.data.success) {
        setSuccessMessage('Пользователь успешно удален');
        loadUsers(); // Перезагружаем список пользователей
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    }
  };

  // Функции для управления товарами
  const handleOpenProductEditModal = (product) => {
    setProductEditModal({
      isOpen: true,
      product
    });
  };

  const handleCloseProductEditModal = () => {
    setProductEditModal({
      isOpen: false,
      product: null
    });
  };

  const handleSaveProduct = async (productId, productData) => {
    try {
      const response = await adminAPI.updateProduct(productId, productData);
      if (response.data.success) {
        setSuccessMessage('Товар успешно обновлен');
        loadProducts(); // Перезагружаем список товаров
      }
    } catch (error) {
      throw new Error(apiUtils.handleError(error).message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот товар? Это действие нельзя отменить.')) {
      return;
    }

    try {
      const response = await adminAPI.deleteProduct(productId);
      if (response.data.success) {
        setSuccessMessage('Товар успешно удален');
        loadProducts(); // Перезагружаем список товаров
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    }
  };

  // Обработчики для управления категориями
  const handleOpenCategoryModal = () => {
    setCategoryModal({ isOpen: true });
  };

  const handleCloseCategoryModal = () => {
    setCategoryModal({ isOpen: false });
  };

  const handleCategoryChange = () => {
    // Перезагружаем статистику и товары при изменении категорий
    if (activeMenu === 'stats') {
      loadStats();
    }
    if (activeMenu === 'products') {
      loadProducts();
    }
  };

  const handleFilterChange = (filterName, value) => {
    setProductFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Функции для управления отзывами
  const handleOpenReviewEditModal = (review) => {
    setReviewEditModal({
      isOpen: true,
      review
    });
  };

  const handleCloseReviewEditModal = () => {
    setReviewEditModal({
      isOpen: false,
      review: null
    });
  };

  const handleSaveReview = async (reviewId, reviewData) => {
    try {
      const response = await adminAPI.updateReview(reviewId, reviewData);
      
      if (response.data.success) {
        setSuccessMessage('Отзыв успешно обновлен');
        loadReviews();
        handleCloseReviewEditModal();
      } else {
        setError('Ошибка обновления отзыва');
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот отзыв?')) {
      return;
    }

    try {
      const response = await adminAPI.deleteReview(reviewId);
      
      if (response.data.success) {
        setSuccessMessage('Отзыв успешно удален');
        loadReviews();
      } else {
        setError('Ошибка удаления отзыва');
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
    }
  };

  const handleModerateReview = async (reviewId, status, reason) => {
    try {
      const response = await adminAPI.moderateReview(reviewId, status, reason);
      
      if (response.data.success) {
        setSuccessMessage(`Статус отзыва изменен на: ${status}`);
        loadReviews();
      } else {
        setError('Ошибка модерации отзыва');
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
    }
  };

  const handleReviewFilterChange = (filterName, value) => {
    setReviewFilters(prev => ({ ...prev, [filterName]: value }));
    setReviewPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleReviewPageChange = (newPage) => {
    setReviewPagination(prev => ({ ...prev, page: newPage }));
  };

  // Загрузка данных при изменении активного меню
  useEffect(() => {
    setError('');
    setSuccessMessage('');
    switch (activeMenu) {
      case 'stats':
        loadStats();
        break;
      case 'users':
        loadUsers();
        break;
      case 'products':
        loadProducts();
        break;
      case 'chats':
        loadChats();
        break;
      case 'reviews':
        loadReviews();
        break;
    }
  }, [activeMenu]);

  // Перезагрузка товаров при изменении фильтров
  useEffect(() => {
    if (activeMenu === 'products') {
      loadProducts();
    }
  }, [productFilters]);

  // Перезагрузка отзывов при изменении фильтров
  useEffect(() => {
    if (activeMenu === 'reviews') {
      loadReviews();
    }
  }, [reviewFilters, reviewPagination.page]);

  const renderStats = () => (
    <div>
      <h2>Общая статистика</h2>
      {loading ? (
        <div>Загрузка статистики...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
      <StatsGrid>
          <StatCard>
            <StatNumber>{stats.total_users || 0}</StatNumber>
            <StatLabel>Пользователей</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.total_products || 0}</StatNumber>
            <StatLabel>Товаров</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.total_bookings || 0}</StatNumber>
            <StatLabel>Бронирований</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>₽{stats.total_revenue || 0}</StatNumber>
            <StatLabel>Общий доход</StatLabel>
          </StatCard>
      </StatsGrid>
      )}
            </div>
  );

  const renderUsers = () => (
            <div>
      <h2>Управление пользователями</h2>
      {loading ? (
        <div>Загрузка пользователей...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
                <Table>
                  <thead>
                    <tr>
              <Th>ФИО</Th>
                      <Th>Email</Th>
                      <Th>Роль</Th>
                      <Th>Статус</Th>
                      <Th>Дата регистрации</Th>
                      <Th>Последний вход</Th>
                      <Th>Действия</Th>
                    </tr>
                  </thead>
                  <tbody>
            {users.length === 0 ? (
              <tr>
                <Td colSpan="7" style={{ textAlign: 'center' }}>Пользователи не найдены</Td>
              </tr>
            ) : (
              users.map(user => (
                      <tr key={user.id}>
                  <Td>{user.full_name}</Td>
                        <Td>{user.email}</Td>
                  <Td>{user.role}</Td>
                  <Td>{user.status}</Td>
                  <Td>{new Date(user.registration_date).toLocaleDateString()}</Td>
                  <Td>{user.last_login_at ? new Date(user.last_login_at).toLocaleDateString() : 'Не входил'}</Td>
                  <Td>
                    <ActionButton 
                      className="edit"
                      onClick={() => handleOpenUserEditModal(user)}
                    >
                      Редактировать
                    </ActionButton>
                    <ActionButton 
                      className="delete"
                      onClick={() => handleDeleteUser(user.id)}
                    >
                      Удалить
                    </ActionButton>
                        </Td>
                      </tr>
              ))
            )}
                  </tbody>
                </Table>
      )}
            </div>
  );

  const renderChats = () => (
    <div>
      <h2>Управление чатами</h2>
      {chatsLoading ? (
        <div>Загрузка чатов...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
        <div style={{ display: 'flex', gap: '20px', height: '600px' }}>
          <div style={{ flex: '1', border: '1px solid #e9ecef', borderRadius: '8px', overflow: 'hidden' }}>
            <div style={{ padding: '15px', background: '#f8f9fa', borderBottom: '1px solid #e9ecef' }}>
              <h3 style={{ margin: 0 }}>Список чатов ({chats.length})</h3>
            </div>
            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {chats.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#6c757d' }}>
                  Чаты не найдены
                </div>
              ) : (
                chats.map(chat => (
                  <div
                    key={chat.chat_id}
                    style={{
                      padding: '15px',
                      borderBottom: '1px solid #f1f3f4',
                      cursor: 'pointer',
                      background: selectedChat?.chat_id === chat.chat_id ? '#e3f2fd' : 'white',
                      transition: 'background-color 0.2s',
                      position: 'relative'
                    }}
                    onClick={() => setSelectedChat(chat)}
                  >
                    <div style={{ fontWeight: '600', marginBottom: '5px' }}>
                      {chat.user1_first_name} {chat.user1_last_name} ↔ {chat.user2_first_name} {chat.user2_last_name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6c757d', marginBottom: '5px' }}>
                      {chat.user1_email} ↔ {chat.user2_email}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#adb5bd' }}>
                      {chat.last_message ? chat.last_message.substring(0, 50) + '...' : 'Нет сообщений'}
                    </div>
                    {chat.unread_count > 0 && (
                      <div style={{
                        background: '#dc3545',
                        color: 'white',
                        borderRadius: '50%',
                        width: '20px',
                        height: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.7rem',
                        position: 'absolute',
                        right: '10px',
                        top: '10px'
                      }}>
                        {chat.unread_count}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div style={{ flex: '1' }}>
            <AdminChatWindow chat={selectedChat} currentUser={user} />
          </div>
        </div>
      )}
    </div>
  );

  const renderReviews = () => (
    <div>
      <h2>Управление отзывами</h2>
      
      {successMessage && (
        <SuccessMessage>
          {successMessage}
        </SuccessMessage>
      )}
      
      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      <FiltersContainer>
        <FilterSelect
          value={reviewFilters.search}
          onChange={(e) => handleReviewFilterChange('search', e.target.value)}
          placeholder="Поиск по товару, пользователям..."
        />
        <FilterSelect
          value={reviewFilters.status}
          onChange={(e) => handleReviewFilterChange('status', e.target.value)}
        >
          <option value="">Все статусы</option>
          <option value="active">Активные</option>
          <option value="pending">На модерации</option>
          <option value="rejected">Отклоненные</option>
          <option value="hidden">Скрытые</option>
        </FilterSelect>
        <FilterSelect
          value={reviewFilters.rating}
          onChange={(e) => handleReviewFilterChange('rating', e.target.value)}
        >
          <option value="">Все оценки</option>
          <option value="5">5 звезд</option>
          <option value="4">4 звезды</option>
          <option value="3">3 звезды</option>
          <option value="2">2 звезды</option>
          <option value="1">1 звезда</option>
        </FilterSelect>
      </FiltersContainer>

      {reviewsLoading ? (
        <div>Загрузка отзывов...</div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          Отзывы не найдены
        </div>
      ) : (
        <>
          <Table>
            <thead>
              <tr>
                <Th>Товар</Th>
                <Th>От кого</Th>
                <Th>Кому</Th>
                <Th>Оценка</Th>
                <Th>Пунктуальность</Th>
                <Th>Качество</Th>
                <Th>Комментарий</Th>
                <Th>Статус</Th>
                <Th>Дата</Th>
                <Th>Действия</Th>
              </tr>
            </thead>
            <tbody>
              {reviews.map(review => (
                <tr key={review.id}>
                  <Td>
                    <div style={{ fontWeight: '500' }}>{review.product_title}</div>
                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                      Бронирование: {review.booking_id.substring(0, 8)}...
                    </div>
                  </Td>
                  <Td>
                    <div style={{ fontWeight: '500' }}>
                      {review.reviewer_first_name} {review.reviewer_last_name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                      {review.reviewer_email}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#adb5bd' }}>
                      {review.reviewer_role === 'seller' ? 'Продавец' : 'Клиент'}
                    </div>
                  </Td>
                  <Td>
                    <div style={{ fontWeight: '500' }}>
                      {review.reviewed_first_name} {review.reviewed_last_name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                      {review.reviewed_email}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#adb5bd' }}>
                      {review.reviewed_role === 'seller' ? 'Продавец' : 'Клиент'}
                    </div>
                  </Td>
                  <Td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <span style={{ color: '#ffc107' }}>★</span>
                      <span>{review.rating}/5</span>
                    </div>
                  </Td>
                  <Td>
                    <div style={{ fontSize: '0.9rem' }}>
                      {review.punctuality_rating === 3 ? 'Отлично' : 
                       review.punctuality_rating === 2 ? 'Хорошо' : 'Плохо'}
                    </div>
                  </Td>
                  <Td>
                    <div style={{ fontSize: '0.9rem' }}>
                      {review.quality_rating === 3 ? 'Отлично' : 
                       review.quality_rating === 2 ? 'Хорошо' : 'Плохо'}
                    </div>
                  </Td>
                  <Td>
                    <div style={{ maxWidth: '200px', wordWrap: 'break-word' }}>
                      {review.comment}
                    </div>
                  </Td>
                  <Td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      background: review.status === 'active' ? '#d4edda' : 
                                 review.status === 'pending' ? '#fff3cd' : 
                                 review.status === 'rejected' ? '#f8d7da' : '#e2e3e5',
                      color: review.status === 'active' ? '#155724' : 
                             review.status === 'pending' ? '#856404' : 
                             review.status === 'rejected' ? '#721c24' : '#6c757d'
                    }}>
                      {review.status === 'active' ? 'Активен' : 
                       review.status === 'pending' ? 'На модерации' : 
                       review.status === 'rejected' ? 'Отклонен' : 'Скрыт'}
                    </span>
                  </Td>
                  <Td>
                    <div style={{ fontSize: '0.8rem', color: '#6c757d' }}>
                      {new Date(review.created_at).toLocaleDateString()}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#adb5bd' }}>
                      {new Date(review.created_at).toLocaleTimeString()}
                    </div>
                  </Td>
                  <Td>
                    <div style={{ display: 'flex', gap: '5px', flexDirection: 'column' }}>
                      <ActionButton 
                        className="edit"
                        onClick={() => handleOpenReviewEditModal(review)}
                      >
                        Редактировать
                      </ActionButton>
                      <ActionButton 
                        className="delete"
                        onClick={() => handleDeleteReview(review.id)}
                      >
                        Удалить
                      </ActionButton>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>

          {/* Пагинация */}
          {reviewPagination.pages > 1 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '10px', 
              marginTop: '20px',
              alignItems: 'center'
            }}>
              <button
                onClick={() => handleReviewPageChange(reviewPagination.page - 1)}
                disabled={reviewPagination.page <= 1}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #dee2e6',
                  background: reviewPagination.page <= 1 ? '#f8f9fa' : 'white',
                  borderRadius: '4px',
                  cursor: reviewPagination.page <= 1 ? 'not-allowed' : 'pointer'
                }}
              >
                ←
              </button>
              
              <span style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                Страница {reviewPagination.page} из {reviewPagination.pages}
              </span>
              
              <button
                onClick={() => handleReviewPageChange(reviewPagination.page + 1)}
                disabled={reviewPagination.page >= reviewPagination.pages}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #dee2e6',
                  background: reviewPagination.page >= reviewPagination.pages ? '#f8f9fa' : 'white',
                  borderRadius: '4px',
                  cursor: reviewPagination.page >= reviewPagination.pages ? 'not-allowed' : 'pointer'
                }}
              >
                →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderProducts = () => (
    <div>
      <h2>Управление товарами</h2>
      
      {successMessage && (
        <SuccessMessage>
          {successMessage}
        </SuccessMessage>
      )}
      
      {error && (
        <ErrorMessage>
          {error}
        </ErrorMessage>
      )}

      <FiltersContainer>
        <FilterSelect
          value={productFilters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="">Все статусы</option>
          <option value="moderation">На модерации</option>
          <option value="active">Активные</option>
          <option value="inactive">Отклоненные</option>
          <option value="draft">Черновики</option>
        </FilterSelect>
        
        <FilterSelect
          value={productFilters.category_id}
          onChange={(e) => handleFilterChange('category_id', e.target.value)}
        >
          <option value="">Все категории</option>
          {/* Здесь можно добавить список категорий */}
        </FilterSelect>
      </FiltersContainer>

      {loading ? (
        <div>Загрузка товаров...</div>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Название</Th>
              <Th>Категория</Th>
              <Th>Цена</Th>
              <Th>Статус</Th>
              <Th>Продавец</Th>
              <Th>Дата создания</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <Td colSpan="7" style={{ textAlign: 'center' }}>Товары не найдены</Td>
              </tr>
            ) : (
              products.map(product => (
                <tr key={product.id}>
                  <Td>{product.title}</Td>
                  <Td>{product.category_name || 'Без категории'}</Td>
                  <Td>₽{product.price_per_day}/день</Td>
                  <Td>
                    <StatusBadge className={product.status}>
                      {product.status === 'moderation' ? 'На модерации' : 
                       product.status === 'active' ? 'Активный' :
                       product.status === 'inactive' ? 'Отклонен' :
                       product.status === 'draft' ? 'Черновик' : product.status}
                    </StatusBadge>
                  </Td>
                  <Td>{product.seller_name || 'Неизвестно'}</Td>
                  <Td>{new Date(product.created_at).toLocaleDateString()}</Td>
                  <Td>
                    {product.status === 'moderation' && (
                      <ActionButton 
                        className="moderate"
                        onClick={() => handleOpenModerationModal(product)}
                      >
                        Модерировать
                      </ActionButton>
                    )}
                    <ActionButton 
                      className="edit"
                      onClick={() => handleOpenProductEditModal(product)}
                    >
                      Редактировать
                    </ActionButton>
                    <ActionButton 
                      className="delete"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      Удалить
                    </ActionButton>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeMenu) {
      case 'stats':
        return renderStats();
      case 'users':
        return renderUsers();
      case 'products':
        return renderProducts();
      case 'chats':
        return renderChats();
      case 'reviews':
        return renderReviews();
      default:
        return <EmptyState>Выберите раздел в меню</EmptyState>;
    }
  };

  return (
    <DashboardContainer>
      <Header>
        <Title>Панель администратора</Title>
      </Header>
      
      <MenuContainer>
        <MenuButton 
          active={activeMenu === 'stats'} 
          onClick={() => setActiveMenu('stats')}
        >
          📊 Статистика
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'users'} 
          onClick={() => setActiveMenu('users')}
        >
          👥 Пользователи
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'products'} 
          onClick={() => setActiveMenu('products')}
        >
          🛍️ Товары
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'chats'} 
          onClick={() => setActiveMenu('chats')}
        >
          💬 Чаты
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'reviews'} 
          onClick={() => setActiveMenu('reviews')}
        >
          ⭐ Отзывы
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'categories'} 
          onClick={handleOpenCategoryModal}
        >
          📂 Категории
        </MenuButton>
      </MenuContainer>
      
      <ContentArea>
        {renderContent()}
      </ContentArea>

      {/* Модальное окно модерации */}
      <ProductModerationModal
        product={moderationModal.product}
        isOpen={moderationModal.isOpen}
        onClose={handleCloseModerationModal}
        onModerate={handleModerateProduct}
        loading={moderationModal.loading}
      />

      {/* Модальное окно редактирования пользователя */}
      <UserEditModal
        user={userEditModal.user}
        isOpen={userEditModal.isOpen}
        onClose={handleCloseUserEditModal}
        onSave={handleSaveUser}
      />

      {/* Модальное окно редактирования товара */}
      <ProductEditModal
        product={productEditModal.product}
        isOpen={productEditModal.isOpen}
        onClose={handleCloseProductEditModal}
        onSave={handleSaveProduct}
      />

      {/* Модальное окно управления категориями */}
      <CategoryManagementModal
        isOpen={categoryModal.isOpen}
        onClose={handleCloseCategoryModal}
        onCategoryChange={handleCategoryChange}
      />

      {/* Модальное окно редактирования отзыва */}
      <ReviewEditModal
        review={reviewEditModal.review}
        isOpen={reviewEditModal.isOpen}
        onClose={handleCloseReviewEditModal}
        onSave={handleSaveReview}
      />
    </DashboardContainer>
  );
};

export default AdminDashboard; 