import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { adminAPI, messagesAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { getProductImageUrl } from '../utils/imageUtils';
import ProductModerationModal from '../components/ProductModerationModal';
import ChatLogs from '../components/ChatLogs';
import UserEditModal from '../components/UserEditModal';
import ProductEditModal from '../components/ProductEditModal';
import AdminChatWindow from '../components/AdminChatWindow';
import CategoryManagementModal from '../components/CategoryManagementModal';
import ReviewEditModal from '../components/ReviewEditModal';
import VerificationManager from '../components/admin/VerificationManager';
import AdvertisementManager from '../components/admin/AdvertisementManager';
import ContractTemplateManager from '../components/admin/ContractTemplateManager';
import NotificationTemplateManager from '../components/admin/NotificationTemplateManager';

const DashboardContainer = styled.div`
  min-height: 100vh;
  background: var(--bg-primary);
  padding: 2rem 1rem;
  font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  max-width: 1400px;
  margin: 0 auto;

  @media (max-width: 768px) {
    padding: 1rem 0.5rem;
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
  padding: 2rem;
  background: var(--bg-card);
  border-radius: 20px;
  border: 1px solid var(--border-primary);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(20px);

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem;
    margin-bottom: 2rem;
  }
`;

const Title = styled.h1`
  color: var(--text-primary);
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const MenuContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 3rem;
  padding: 1.5rem;
  background: var(--bg-card);
  border-radius: 16px;
  border: 1px solid var(--border-primary);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    gap: 0.75rem;
    padding: 1rem;
    margin-bottom: 2rem;
  }
`;

const MenuButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: ${props => props.active 
    ? 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)' 
    : 'var(--bg-secondary)'};
  color: ${props => props.active ? 'white' : 'var(--text-primary)'};
  border: 2px solid ${props => props.active ? '#2c3e50' : 'var(--border-primary)'};
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: ${props => props.active 
    ? '0 4px 12px rgba(44, 62, 80, 0.2)' 
    : '0 2px 4px rgba(0, 0, 0, 0.1)'};

  &:hover {
    background: ${props => props.active 
      ? 'linear-gradient(135deg, #34495e 0%, #2c3e50 100%)' 
      : '#2c3e50'};
    color: white;
    border-color: #2c3e50;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(44, 62, 80, 0.3);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }
`;

const ContentArea = styled.div`
  background: var(--bg-card);
  border-radius: 20px;
  padding: 2.5rem;
  border: 1px solid var(--border-primary);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(20px);
  min-height: 500px;

  @media (max-width: 768px) {
    padding: 1.5rem;
    border-radius: 16px;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
    margin-bottom: 2rem;
  }
`;

const StatCard = styled.div`
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  color: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(44, 62, 80, 0.2);
  transition: all 0.3s ease;
  border: 1px solid rgba(255, 255, 255, 0.1);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(44, 62, 80, 0.3);
  }

  @media (max-width: 768px) {
    padding: 1.5rem;
  }
`;

const StatNumber = styled.div`
  font-size: 3rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const StatLabel = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  opacity: 0.95;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);

  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 2rem;
  background: var(--bg-secondary);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const Th = styled.th`
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  padding: 1.25rem 1rem;
  text-align: left;
  font-weight: 700;
  color: white;
  font-size: 1rem;

  @media (max-width: 768px) {
    padding: 1rem 0.75rem;
    font-size: 0.9rem;
  }
`;

const Td = styled.td`
  padding: 1.25rem 1rem;
  border-bottom: 1px solid var(--border-primary);
  color: var(--text-primary);
  font-weight: 500;
  background: var(--bg-card);

  @media (max-width: 768px) {
    padding: 1rem 0.75rem;
    font-size: 0.9rem;
  }
`;

const ActionButton = styled.button`
  padding: 0.5rem 1rem;
  margin: 0 0.25rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  
  &.edit {
    background: #3498db;
    color: white;
    
    &:hover {
      background: #2980b9;
      transform: translateY(-1px);
      box-shadow: 0 3px 8px rgba(52, 152, 219, 0.3);
    }
  }
  
  &.delete {
    background: #e74c3c;
    color: white;
    
    &:hover {
      background: #c0392b;
      transform: translateY(-1px);
      box-shadow: 0 3px 8px rgba(231, 76, 60, 0.3);
    }
  }

  &.moderate {
    background: #17a2b8;
    color: white;
    
    &:hover {
      background: #138496;
      transform: translateY(-1px);
      box-shadow: 0 3px 8px rgba(23, 162, 184, 0.3);
    }
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
  }

  @media (max-width: 768px) {
    padding: 0.375rem 0.75rem;
    font-size: 0.8rem;
    margin: 0 0.125rem;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: var(--text-secondary);
  background: var(--bg-secondary);
  border-radius: 16px;
  border: 1px solid var(--border-primary);

  h3 {
    color: var(--text-primary);
    margin-bottom: 1rem;
    font-size: 1.5rem;
    font-weight: 700;
  }

  p {
    font-size: 1.1rem;
    font-weight: 500;
  }
`;

const FiltersContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  align-items: center;
  flex-wrap: wrap;
  padding: 1.5rem;
  background: var(--bg-secondary);
  border-radius: 12px;
  border: 1px solid var(--border-primary);

  @media (max-width: 768px) {
    gap: 0.75rem;
    padding: 1rem;
  }
`;

const FilterSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid var(--border-primary);
  border-radius: 6px;
  background: var(--bg-card);
  color: var(--text-primary);
  font-size: 1rem;
  min-width: 150px;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: #2c3e50;
    box-shadow: 0 0 0 3px rgba(44, 62, 80, 0.1);
  }
`;

const StatusBadge = styled.span`
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;

  &.moderation {
    background: #fff3cd;
    color: #856404;
    border: 1px solid #ffeaa7;
  }

  &.active {
    background: #d4edda;
    color: #155724;
    border: 1px solid #c3e6cb;
  }

  &.inactive {
    background: #f8d7da;
    color: #721c24;
    border: 1px solid #f5c6cb;
  }

  &.draft {
    background: #e2e3e5;
    color: #383d41;
  }
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  border: 1px solid #c3e6cb;
  font-weight: 500;
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  border: 1px solid #f5c6cb;
  font-weight: 500;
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
  
  // Состояния для пагинации пользователей
  const [userPagination, setUserPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  
  // Состояния для пагинации товаров
  const [productPagination, setProductPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });
  
  // Фильтры для пользователей
  const [userFilters, setUserFilters] = useState({
    search: '',
    role: '',
    status: ''
  });
  
  // Состояние загрузки для фильтров пользователей
  const [usersFilterLoading, setUsersFilterLoading] = useState(false);
  
  // Состояние загрузки для фильтров товаров
  const [productsFilterLoading, setProductsFilterLoading] = useState(false);
  
  // Состояние загрузки для фильтров отзывов
  const [reviewsFilterLoading, setReviewsFilterLoading] = useState(false);
  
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
  // Акции
  const [promotions, setPromotions] = useState([]);
  const [promotionsLoading, setPromotionsLoading] = useState(false);
  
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
      setError('');
      console.log('🔄 Загрузка статистики администратора...');
      
      const response = await adminAPI.getStats();
      console.log('📡 Ответ API статистики:', response.data);
      
      if (response.data.success) {
        setStats(response.data.stats);
        console.log('✅ Статистика успешно загружена:', response.data.stats);
      } else {
        setError(response.data.error || 'Неизвестная ошибка получения статистики');
        console.log('❌ Ошибка API статистики:', response.data.error);
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
      console.log('❌ Ошибка загрузки статистики:', error);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка акций
  const loadPromotions = async () => {
    try {
      setPromotionsLoading(true);
      const response = await adminAPI.getPromotions();
      if (response.data.success) {
        setPromotions(response.data.promotions || []);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setPromotionsLoading(false);
    }
  };

  // Загрузка пользователей
  const loadUsers = async () => {
    try {
      setLoading(true);
      setUsersFilterLoading(true);
      const params = {
        page: userPagination.page,
        limit: userPagination.limit
      };
      if (userFilters.search) params.search = userFilters.search;
      if (userFilters.role) params.role = userFilters.role;
      if (userFilters.status) params.status = userFilters.status;
      
      const response = await adminAPI.getUsers(params);
      if (response.data.success) {
        setUsers(response.data.users);
        setUserPagination(response.data.pagination);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
      setUsersFilterLoading(false);
    }
  };

  // Функции для управления пагинацией пользователей
  const handleUserPageChange = (newPage) => {
    setUserPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleUserLimitChange = (newLimit) => {
    setUserPagination(prev => ({ ...prev, page: 1, limit: newLimit }));
  };

  const handleUserFilterChange = (filterName, value) => {
    setUserFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    setUserPagination(prev => ({ ...prev, page: 1 }));
  };

  const resetUserFilters = () => {
    setUserFilters({
      search: '',
      role: '',
      status: ''
    });
    setUserPagination(prev => ({ ...prev, page: 1 }));
    // Загружаем пользователей с сброшенными фильтрами
    setTimeout(() => loadUsers(), 100);
  };

  // Функции для управления пагинацией товаров
  const handleProductPageChange = (newPage) => {
    setProductPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleProductLimitChange = (newLimit) => {
    setProductPagination(prev => ({ ...prev, page: 1, limit: newLimit }));
  };

  const handleProductFilterChange = (filterName, value) => {
    setProductFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    setProductPagination(prev => ({ ...prev, page: 1 }));
  };

  const resetProductFilters = () => {
    setProductFilters({
      status: '',
      category_id: '',
      search: ''
    });
    setProductPagination(prev => ({ ...prev, page: 1 }));
    // Загружаем товары с сброшенными фильтрами
    setTimeout(() => loadProducts(), 100);
  };

  // Функции для управления пагинацией отзывов
  const handleReviewPageChange = (newPage) => {
    setReviewPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleReviewLimitChange = (newLimit) => {
    setReviewPagination(prev => ({ ...prev, page: 1, limit: newLimit }));
  };

  const handleReviewFilterChange = (filterName, value) => {
    setReviewFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    setReviewPagination(prev => ({ ...prev, page: 1 }));
  };

  const resetReviewFilters = () => {
    setReviewFilters({
      search: '',
      status: '',
      rating: ''
    });
    setReviewPagination(prev => ({ ...prev, page: 1 }));
    // Загружаем отзывы с сброшенными фильтрами
    setTimeout(() => loadReviews(), 100);
  };

  // Загрузка товаров
  const loadProducts = async () => {
    try {
      setLoading(true);
      setProductsFilterLoading(true);
      const params = {
        page: productPagination.page,
        limit: productPagination.limit
      };
      if (productFilters.status) params.status = productFilters.status;
      if (productFilters.category_id) params.category_id = productFilters.category_id;
      if (productFilters.search) params.search = productFilters.search;
      
      const response = await adminAPI.getProducts(params);
      if (response.data.success) {
        setProducts(response.data.products);
        if (response.data.pagination) {
          setProductPagination(response.data.pagination);
        }
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
      setProductsFilterLoading(false);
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
      setReviewsFilterLoading(true);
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
        if (response.data.pagination) {
          setReviewPagination(response.data.pagination);
        }
      } else {
        setError('Ошибка загрузки отзывов');
      }
    } catch (error) {
      const errorMessage = apiUtils.handleError(error).message;
      setError(errorMessage);
    } finally {
      setReviewsLoading(false);
      setReviewsFilterLoading(false);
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

  // Загрузка данных при изменении активного меню
  useEffect(() => {
    if (activeMenu === 'stats') {
      loadStats();
    } else if (activeMenu === 'users') {
      loadUsers();
    } else if (activeMenu === 'products') {
      loadProducts();
    } else if (activeMenu === 'chats') {
      loadChats();
    } else if (activeMenu === 'reviews') {
      loadReviews();
    } else if (activeMenu === 'promotions') {
      (async () => {
        try {
          setPromotionsLoading(true);
          const res = await adminAPI.getPromotions();
          if (res.data.success) setPromotions(res.data.promotions || []);
        } catch (e) {
          setError(apiUtils.handleError(e).message);
        } finally {
          setPromotionsLoading(false);
        }
      })();
    }
  }, [activeMenu]);

  // Перезагрузка товаров при изменении фильтров
  useEffect(() => {
    if (activeMenu === 'products') {
      loadProducts();
    }
  }, [productFilters]);

  // Загрузка товаров при изменении пагинации или фильтров
  useEffect(() => {
    if (activeMenu === 'products') {
      loadProducts();
    }
  }, [productPagination.page, productPagination.limit, productFilters.status, productFilters.category_id]);

  // Debounced search для товаров
  useEffect(() => {
    if (activeMenu === 'products') {
      const timeoutId = setTimeout(() => {
        if (productFilters.search !== undefined) {
          setProductPagination(prev => ({ ...prev, page: 1 }));
          loadProducts();
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [productFilters.search]);

  // Перезагрузка отзывов при изменении фильтров
  useEffect(() => {
    if (activeMenu === 'reviews') {
      loadReviews();
    }
  }, [reviewFilters, reviewPagination.page]);

  // Загрузка отзывов при изменении пагинации или фильтров
  useEffect(() => {
    if (activeMenu === 'reviews') {
      loadReviews();
    }
  }, [reviewPagination.page, reviewPagination.limit, reviewFilters.status, reviewFilters.rating]);

  // Debounced search для отзывов
  useEffect(() => {
    if (activeMenu === 'reviews') {
      const timeoutId = setTimeout(() => {
        if (reviewFilters.search !== undefined) {
          setReviewPagination(prev => ({ ...prev, page: 1 }));
          loadReviews();
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [reviewFilters.search]);

  // Загрузка пользователей при изменении пагинации или фильтров
  useEffect(() => {
    if (activeMenu === 'users') {
      loadUsers();
    }
  }, [userPagination.page, userPagination.limit, userFilters.role, userFilters.status]);

  // Debounced search для пользователей
  useEffect(() => {
    if (activeMenu === 'users') {
      const timeoutId = setTimeout(() => {
        if (userFilters.search !== undefined) {
          setUserPagination(prev => ({ ...prev, page: 1 }));
          loadUsers();
        }
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [userFilters.search]);

  const renderStats = () => (
    <div>
      <h2>Общая статистика платформы</h2>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          <div>🔄 Загрузка статистики...</div>
        </div>
      ) : error ? (
        <ErrorMessage>
          ❌ Ошибка загрузки статистики: {error}
          <br />
          <button 
            onClick={loadStats} 
            style={{ 
              marginTop: '10px', 
              padding: '8px 16px', 
              background: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            Попробовать снова
          </button>
        </ErrorMessage>
      ) : (
        <>
          <StatsGrid>
            <StatCard>
              <StatNumber>{stats.total_users || 0}</StatNumber>
              <StatLabel>Всего пользователей</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.total_products || 0}</StatNumber>
              <StatLabel>Всего товаров</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>{stats.total_bookings || 0}</StatNumber>
              <StatLabel>Всего бронирований</StatLabel>
            </StatCard>
            <StatCard>
              <StatNumber>₽{stats.total_revenue || 0}</StatNumber>
              <StatLabel>Общий доход</StatLabel>
            </StatCard>
          </StatsGrid>
          
          <StatsGrid style={{ marginTop: '20px' }}>
            <StatCard style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)' }}>
              <StatNumber>{stats.total_clients || 0}</StatNumber>
              <StatLabel>Клиентов</StatLabel>
            </StatCard>
            <StatCard style={{ background: 'linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%)' }}>
              <StatNumber>{stats.total_sellers || 0}</StatNumber>
              <StatLabel>Продавцов</StatLabel>
            </StatCard>
            <StatCard style={{ background: 'linear-gradient(135deg, #45b7d1 0%, #96c93d 100%)' }}>
              <StatNumber>{stats.pending_products || 0}</StatNumber>
              <StatLabel>Товаров на модерации</StatLabel>
            </StatCard>
            <StatCard style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
              <StatNumber>{stats.total_categories || 0}</StatNumber>
              <StatLabel>Категорий</StatLabel>
            </StatCard>
          </StatsGrid>
          
          {/* Детальная статистика товаров */}
          <StatsGrid style={{ marginTop: '20px' }}>
            <StatCard style={{ background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' }}>
              <StatNumber>{stats.total_products || 0}</StatNumber>
              <StatLabel>Всего товаров</StatLabel>
            </StatCard>
            <StatCard style={{ background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' }}>
              <StatNumber>{stats.active_products || 0}</StatNumber>
              <StatLabel>Активных товаров</StatLabel>
            </StatCard>
            <StatCard style={{ background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' }}>
              <StatNumber>{stats.inactive_products || 0}</StatNumber>
              <StatLabel>Неактивных товаров</StatLabel>
            </StatCard>
            <StatCard style={{ background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)' }}>
              <StatNumber>{stats.rejected_products || 0}</StatNumber>
              <StatLabel>Отклоненных товаров</StatLabel>
            </StatCard>
          </StatsGrid>
          
          {stats.total_reviews > 0 && (
            <StatsGrid style={{ marginTop: '20px' }}>
              <StatCard style={{ background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)' }}>
                <StatNumber>{stats.total_reviews || 0}</StatNumber>
                <StatLabel>Отзывов</StatLabel>
              </StatCard>
            </StatsGrid>
          )}
        </>
      )}
    </div>
  );

  const renderUsers = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>Управление пользователями</h2>
          {(userPagination.total > 0 || usersFilterLoading) && (
            <p style={{ margin: '5px 0 0 0', color: '#6c757d', fontSize: '14px' }}>
              Всего пользователей: {usersFilterLoading ? '🔄 Загрузка...' : userPagination.total}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={loadUsers}
            disabled={loading || usersFilterLoading}
            style={{
              padding: '10px 20px',
              background: (loading || usersFilterLoading) ? '#adb5bd' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: (loading || usersFilterLoading) ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: (loading || usersFilterLoading) ? 0.6 : 1
            }}
          >
            {(loading || usersFilterLoading) ? '🔄 Загрузка...' : '🔄 Обновить'}
          </button>
          <button
            onClick={() => setUserEditModal({ isOpen: true, user: null })}
            disabled={usersFilterLoading}
            style={{
              padding: '10px 20px',
              background: usersFilterLoading ? '#adb5bd' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: usersFilterLoading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: usersFilterLoading ? 0.6 : 1
            }}
          >
            {usersFilterLoading ? '🔄 Загрузка...' : '➕ Добавить пользователя'}
          </button>
        </div>
      </div>
      
      {/* Фильтры */}
      <FiltersContainer>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Поиск по имени, фамилии или email..."
            value={userFilters.search}
            onChange={(e) => handleUserFilterChange('search', e.target.value)}
            disabled={usersFilterLoading}
            style={{
              padding: '8px 12px',
              border: '2px solid #dee2e6',
              borderRadius: '6px',
              minWidth: '250px',
              paddingRight: usersFilterLoading ? '40px' : '12px',
              opacity: usersFilterLoading ? 0.6 : 1
            }}
          />
          {usersFilterLoading && (
            <div style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#6c757d'
            }}>
              🔄
            </div>
          )}
        </div>
        <FilterSelect
          value={userFilters.role}
          onChange={(e) => handleUserFilterChange('role', e.target.value)}
          disabled={usersFilterLoading}
        >
          <option value="">{usersFilterLoading ? 'Загрузка...' : 'Все роли'}</option>
          <option value="admin">{usersFilterLoading ? '🔄 Загрузка...' : 'Администратор'}</option>
          <option value="seller">{usersFilterLoading ? '🔄 Загрузка...' : 'Продавец'}</option>
          <option value="client">{usersFilterLoading ? '🔄 Загрузка...' : 'Клиент'}</option>
        </FilterSelect>
        <FilterSelect
          value={userFilters.status}
          onChange={(e) => handleUserFilterChange('status', e.target.value)}
          disabled={usersFilterLoading}
        >
          <option value="">{usersFilterLoading ? 'Загрузка...' : 'Все статусы'}</option>
          <option value="active">{usersFilterLoading ? '🔄 Загрузка...' : 'Активный'}</option>
          <option value="inactive">{usersFilterLoading ? '🔄 Загрузка...' : 'Неактивный'}</option>
          <option value="blocked">{usersFilterLoading ? '🔄 Загрузка...' : 'Заблокирован'}</option>
        </FilterSelect>
        <button
          onClick={resetUserFilters}
          disabled={usersFilterLoading}
          style={{
            padding: '8px 16px',
            background: usersFilterLoading ? '#adb5bd' : '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: usersFilterLoading ? 'not-allowed' : 'pointer',
            opacity: usersFilterLoading ? 0.6 : 1
          }}
        >
          {usersFilterLoading ? '🔄 Загрузка...' : '🔄 Сбросить'}
        </button>
      </FiltersContainer>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          <div>🔄 Загрузка пользователей...</div>
        </div>
      ) : error ? (
        <div style={{ color: 'red', textAlign: 'center', padding: '20px' }}>
          ❌ Ошибка: {error}
          <br />
          <button 
            onClick={loadUsers} 
            style={{ 
              marginTop: '10px', 
              padding: '8px 16px', 
              background: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: 'pointer' 
            }}
          >
            Попробовать снова
          </button>
        </div>
      ) : (
        <>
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
                  <Td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    {usersFilterLoading ? '🔄 Поиск пользователей...' : 
                     (userFilters.search || userFilters.role || userFilters.status 
                       ? 'Пользователи не найдены по заданным критериям' 
                       : 'Пользователи не найдены'
                     )
                    }
                  </Td>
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

          {/* Пагинация */}
          {userPagination.pages > 1 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginTop: '20px',
              padding: '15px',
              background: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <div>
                <span>Показано {usersFilterLoading ? '🔄 Загрузка...' : ((userPagination.page - 1) * userPagination.limit) + 1} - {usersFilterLoading ? '🔄 Загрузка...' : Math.min(userPagination.page * userPagination.limit, userPagination.total)} из {usersFilterLoading ? '🔄 Загрузка...' : userPagination.total} пользователей</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span>Страница:</span>
                <select
                  value={userPagination.page}
                  onChange={(e) => handleUserPageChange(parseInt(e.target.value))}
                  disabled={usersFilterLoading}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #dee2e6',
                    borderRadius: '4px',
                    opacity: usersFilterLoading ? 0.6 : 1
                  }}
                >
                  {Array.from({ length: userPagination.pages }, (_, i) => i + 1).map(pageNum => (
                    <option key={pageNum} value={pageNum}>
                      {usersFilterLoading ? '🔄 Загрузка...' : pageNum}
                    </option>
                  ))}
                </select>
                <span>из {usersFilterLoading ? '🔄 Загрузка...' : userPagination.pages}</span>
                <button
                  onClick={() => handleUserPageChange(userPagination.page - 1)}
                  disabled={userPagination.page <= 1 || usersFilterLoading}
                  style={{
                    padding: '6px 12px',
                    background: userPagination.page <= 1 || usersFilterLoading ? '#e9ecef' : '#007bff',
                    color: userPagination.page <= 1 || usersFilterLoading ? '#6c757d' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: userPagination.page <= 1 || usersFilterLoading ? 'not-allowed' : 'pointer',
                    opacity: usersFilterLoading ? 0.6 : 1
                  }}
                >
                  ←
                </button>
                <button
                  onClick={() => handleUserPageChange(userPagination.page + 1)}
                  disabled={userPagination.page >= userPagination.pages || usersFilterLoading}
                  style={{
                    padding: '6px 12px',
                    background: userPagination.page >= userPagination.pages || usersFilterLoading ? '#e9ecef' : '#007bff',
                    color: userPagination.page >= userPagination.pages || usersFilterLoading ? '#6c757d' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: userPagination.page >= userPagination.pages || usersFilterLoading ? 'not-allowed' : 'pointer',
                    opacity: usersFilterLoading ? 0.6 : 1
                  }}
                >
                  →
                </button>
              </div>
              <div>
                <span>Показывать по:</span>
                <select
                  value={userPagination.limit}
                  onChange={(e) => handleUserLimitChange(parseInt(e.target.value))}
                  disabled={usersFilterLoading}
                  style={{
                    marginLeft: '8px',
                    padding: '6px 10px',
                    border: '1px solid #dee2e6',
                    borderRadius: '4px',
                    opacity: usersFilterLoading ? 0.6 : 1
                  }}
                >
                  <option value={10}>{usersFilterLoading ? '🔄 Загрузка...' : '10'}</option>
                  <option value={20}>{usersFilterLoading ? '🔄 Загрузка...' : '20'}</option>
                  <option value={50}>{usersFilterLoading ? '🔄 Загрузка...' : '50'}</option>
                  <option value={100}>{usersFilterLoading ? '🔄 Загрузка...' : '100'}</option>
                </select>
              </div>
            </div>
          )}
        </>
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
                      {chat.user1_store_name || `${chat.user1_first_name} ${chat.user1_last_name}`} ↔ {chat.user2_store_name || `${chat.user2_first_name} ${chat.user2_last_name}`}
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>Управление отзывами</h2>
          {(reviewPagination.total > 0 || reviewsFilterLoading) && (
            <p style={{ margin: '5px 0 0 0', color: '#6c757d', fontSize: '14px' }}>
              Всего отзывов: {reviewsFilterLoading ? '🔄 Загрузка...' : reviewPagination.total}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={loadReviews}
            disabled={reviewsLoading || reviewsFilterLoading}
            style={{
              padding: '10px 20px',
              background: (reviewsLoading || reviewsFilterLoading) ? '#adb5bd' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: (reviewsLoading || reviewsFilterLoading) ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: (reviewsLoading || reviewsFilterLoading) ? 0.6 : 1
            }}
          >
            {(reviewsLoading || reviewsFilterLoading) ? '🔄 Загрузка...' : '🔄 Обновить'}
          </button>
          <button
            onClick={() => setReviewEditModal({ isOpen: true, review: null })}
            disabled={reviewsFilterLoading}
            style={{
              padding: '10px 20px',
              background: reviewsFilterLoading ? '#adb5bd' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: reviewsFilterLoading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: reviewsFilterLoading ? 0.6 : 1
            }}
          >
            {reviewsFilterLoading ? '🔄 Загрузка...' : '➕ Добавить отзыв'}
          </button>
        </div>
      </div>
      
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

      {/* Фильтры */}
      <FiltersContainer>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Поиск по товару, пользователям..."
            value={reviewFilters.search}
            onChange={(e) => handleReviewFilterChange('search', e.target.value)}
            disabled={reviewsFilterLoading}
            style={{
              padding: '8px 12px',
              border: '2px solid #dee2e6',
              borderRadius: '6px',
              minWidth: '250px',
              paddingRight: reviewsFilterLoading ? '40px' : '12px',
              opacity: reviewsFilterLoading ? 0.6 : 1
            }}
          />
          {reviewsFilterLoading && (
            <div style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#6c757d'
            }}>
              🔄
            </div>
          )}
        </div>
        <FilterSelect
          value={reviewFilters.status}
          onChange={(e) => handleReviewFilterChange('status', e.target.value)}
          disabled={reviewsFilterLoading}
        >
          <option value="">{reviewsFilterLoading ? 'Загрузка...' : 'Все статусы'}</option>
          <option value="active">{reviewsFilterLoading ? '🔄 Загрузка...' : 'Активные'}</option>
          <option value="pending">{reviewsFilterLoading ? '🔄 Загрузка...' : 'На модерации'}</option>
          <option value="rejected">{reviewsFilterLoading ? '🔄 Загрузка...' : 'Отклоненные'}</option>
          <option value="hidden">{reviewsFilterLoading ? '🔄 Загрузка...' : 'Скрытые'}</option>
        </FilterSelect>
        <FilterSelect
          value={reviewFilters.rating}
          onChange={(e) => handleReviewFilterChange('rating', e.target.value)}
          disabled={reviewsFilterLoading}
        >
          <option value="">{reviewsFilterLoading ? 'Загрузка...' : 'Все оценки'}</option>
          <option value="5">{reviewsFilterLoading ? '🔄 Загрузка...' : '5 звезд'}</option>
          <option value="4">{reviewsFilterLoading ? '🔄 Загрузка...' : '4 звезды'}</option>
          <option value="3">{reviewsFilterLoading ? '🔄 Загрузка...' : '3 звезды'}</option>
          <option value="2">{reviewsFilterLoading ? '🔄 Загрузка...' : '2 звезды'}</option>
          <option value="1">{reviewsFilterLoading ? '🔄 Загрузка...' : '1 звезда'}</option>
        </FilterSelect>
        
        <button
          onClick={resetReviewFilters}
          disabled={reviewsFilterLoading}
          style={{
            padding: '8px 16px',
            background: reviewsFilterLoading ? '#adb5bd' : '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: reviewsFilterLoading ? 'not-allowed' : 'pointer',
            opacity: reviewsFilterLoading ? 0.6 : 1
          }}
        >
          {reviewsFilterLoading ? '🔄 Загрузка...' : '🔄 Сбросить'}
        </button>
      </FiltersContainer>

      {reviewsLoading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          <div>🔄 Загрузка отзывов...</div>
        </div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          {reviewsFilterLoading ? '🔄 Поиск отзывов...' : 
           (reviewFilters.search || reviewFilters.status || reviewFilters.rating 
             ? 'Отзывы не найдены по заданным критериям' 
             : 'Отзывы не найдены'
           )
          }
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
                      {review.reviewer_store_name || `${review.reviewer_first_name} ${review.reviewer_last_name}`}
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
                      {review.reviewed_store_name || `${review.reviewed_first_name} ${review.reviewed_last_name}`}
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
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginTop: '20px',
              padding: '15px',
              background: '#f8f9fa',
              borderRadius: '8px'
            }}>
              <div>
                <span>Показано {reviewsFilterLoading ? '🔄 Загрузка...' : ((reviewPagination.page - 1) * reviewPagination.limit) + 1} - {reviewsFilterLoading ? '🔄 Загрузка...' : Math.min(reviewPagination.page * reviewPagination.limit, reviewPagination.total)} из {reviewsFilterLoading ? '🔄 Загрузка...' : reviewPagination.total} отзывов</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <span>Страница:</span>
                <select
                  value={reviewPagination.page}
                  onChange={(e) => handleReviewPageChange(parseInt(e.target.value))}
                  disabled={reviewsFilterLoading}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #dee2e6',
                    borderRadius: '4px',
                    opacity: reviewsFilterLoading ? 0.6 : 1
                  }}
                >
                  {Array.from({ length: reviewPagination.pages }, (_, i) => i + 1).map(pageNum => (
                    <option key={pageNum} value={pageNum}>
                      {reviewsFilterLoading ? '🔄 Загрузка...' : pageNum}
                    </option>
                  ))}
                </select>
                <span>из {reviewsFilterLoading ? '🔄 Загрузка...' : reviewPagination.pages}</span>
                <button
                  onClick={() => handleReviewPageChange(reviewPagination.page - 1)}
                  disabled={reviewPagination.page <= 1 || reviewsFilterLoading}
                  style={{
                    padding: '6px 12px',
                    background: reviewPagination.page <= 1 || reviewsFilterLoading ? '#e9ecef' : '#007bff',
                    color: reviewPagination.page <= 1 || reviewsFilterLoading ? '#6c757d' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: reviewPagination.page <= 1 || reviewsFilterLoading ? 'not-allowed' : 'pointer',
                    opacity: reviewsFilterLoading ? 0.6 : 1
                  }}
                >
                  ←
                </button>
                <button
                  onClick={() => handleReviewPageChange(reviewPagination.page + 1)}
                  disabled={reviewPagination.page >= reviewPagination.pages || reviewsFilterLoading}
                  style={{
                    padding: '6px 12px',
                    background: reviewPagination.page >= reviewPagination.pages || reviewsFilterLoading ? '#e9ecef' : '#007bff',
                    color: reviewPagination.page >= reviewPagination.pages || reviewsFilterLoading ? '#6c757d' : 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: reviewPagination.page >= reviewPagination.pages || reviewsFilterLoading ? 'not-allowed' : 'pointer',
                    opacity: reviewsFilterLoading ? 0.6 : 1
                  }}
                >
                  →
                </button>
              </div>
              <div>
                <span>Показывать по:</span>
                <select
                  value={reviewPagination.limit}
                  onChange={(e) => handleReviewLimitChange(parseInt(e.target.value))}
                  disabled={reviewsFilterLoading}
                  style={{
                    marginLeft: '8px',
                    padding: '6px 10px',
                    border: '1px solid #dee2e6',
                    borderRadius: '4px',
                    opacity: reviewsFilterLoading ? 0.6 : 1
                  }}
                >
                  <option value={10}>{reviewsFilterLoading ? '🔄 Загрузка...' : '10'}</option>
                  <option value={20}>{reviewsFilterLoading ? '🔄 Загрузка...' : '20'}</option>
                  <option value={50}>{reviewsFilterLoading ? '🔄 Загрузка...' : '50'}</option>
                  <option value={100}>{reviewsFilterLoading ? '🔄 Загрузка...' : '100'}</option>
                </select>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  const renderProducts = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2>Управление товарами</h2>
          {(productPagination.total > 0 || productsFilterLoading) && (
            <p style={{ margin: '5px 0 0 0', color: '#6c757d', fontSize: '14px' }}>
              Всего товаров: {productsFilterLoading ? '🔄 Загрузка...' : productPagination.total}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={loadProducts}
            disabled={loading || productsFilterLoading}
            style={{
              padding: '10px 20px',
              background: (loading || productsFilterLoading) ? '#adb5bd' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: (loading || productsFilterLoading) ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: (loading || productsFilterLoading) ? 0.6 : 1
            }}
          >
            {(loading || productsFilterLoading) ? '🔄 Загрузка...' : '🔄 Обновить'}
          </button>
          <button
            onClick={() => setProductEditModal({ isOpen: true, product: null })}
            disabled={productsFilterLoading}
            style={{
              padding: '10px 20px',
              background: productsFilterLoading ? '#adb5bd' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: productsFilterLoading ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              opacity: productsFilterLoading ? 0.6 : 1
            }}
          >
            {productsFilterLoading ? '🔄 Загрузка...' : '➕ Добавить товар'}
          </button>
        </div>
      </div>
      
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

      {/* Фильтры */}
      <FiltersContainer>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Поиск по названию товара..."
            value={productFilters.search}
            onChange={(e) => handleProductFilterChange('search', e.target.value)}
            disabled={productsFilterLoading}
            style={{
              padding: '8px 12px',
              border: '2px solid #dee2e6',
              borderRadius: '6px',
              minWidth: '250px',
              paddingRight: productsFilterLoading ? '40px' : '12px',
              opacity: productsFilterLoading ? 0.6 : 1
            }}
          />
          {productsFilterLoading && (
            <div style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#6c757d'
            }}>
              🔄
            </div>
          )}
        </div>
        <FilterSelect
          value={productFilters.status}
          onChange={(e) => handleProductFilterChange('status', e.target.value)}
          disabled={productsFilterLoading}
        >
          <option value="">{productsFilterLoading ? 'Загрузка...' : 'Все статусы'}</option>
          <option value="moderation">{productsFilterLoading ? '🔄 Загрузка...' : 'На модерации'}</option>
          <option value="active">{productsFilterLoading ? '🔄 Загрузка...' : 'Активные'}</option>
          <option value="inactive">{productsFilterLoading ? '🔄 Загрузка...' : 'Отклоненные'}</option>
          <option value="draft">{productsFilterLoading ? '🔄 Загрузка...' : 'Черновики'}</option>
        </FilterSelect>
        
        <FilterSelect
          value={productFilters.category_id}
          onChange={(e) => handleProductFilterChange('category_id', e.target.value)}
          disabled={productsFilterLoading}
        >
          <option value="">{productsFilterLoading ? 'Загрузка...' : 'Все категории'}</option>
          {/* Здесь можно добавить список категорий */}
        </FilterSelect>
        
        <button
          onClick={resetProductFilters}
          disabled={productsFilterLoading}
          style={{
            padding: '8px 16px',
            background: productsFilterLoading ? '#adb5bd' : '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: productsFilterLoading ? 'not-allowed' : 'pointer',
            opacity: productsFilterLoading ? 0.6 : 1
          }}
        >
          {productsFilterLoading ? '🔄 Загрузка...' : '🔄 Сбросить'}
        </button>
      </FiltersContainer>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
          <div>🔄 Загрузка товаров...</div>
        </div>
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
                <Td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                  {productsFilterLoading ? '🔄 Поиск товаров...' : 
                   (productFilters.search || productFilters.status || productFilters.category_id 
                     ? 'Товары не найдены по заданным критериям' 
                     : 'Товары не найдены'
                   )
                  }
                </Td>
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

      {/* Пагинация */}
      {productPagination.pages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginTop: '20px',
          padding: '15px',
          background: '#f8f9fa',
          borderRadius: '8px'
        }}>
          <div>
            <span>Показано {productsFilterLoading ? '🔄 Загрузка...' : ((productPagination.page - 1) * productPagination.limit) + 1} - {productsFilterLoading ? '🔄 Загрузка...' : Math.min(productPagination.page * productPagination.limit, productPagination.total)} из {productsFilterLoading ? '🔄 Загрузка...' : productPagination.total} товаров</span>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span>Страница:</span>
            <select
              value={productPagination.page}
              onChange={(e) => handleProductPageChange(parseInt(e.target.value))}
              disabled={productsFilterLoading}
              style={{
                padding: '6px 10px',
                border: '1px solid #dee2e6',
                borderRadius: '4px',
                opacity: productsFilterLoading ? 0.6 : 1
              }}
            >
              {Array.from({ length: productPagination.pages }, (_, i) => i + 1).map(pageNum => (
                <option key={pageNum} value={pageNum}>
                  {productsFilterLoading ? '🔄 Загрузка...' : pageNum}
                </option>
              ))}
            </select>
            <span>из {productsFilterLoading ? '🔄 Загрузка...' : productPagination.pages}</span>
            <button
              onClick={() => handleProductPageChange(productPagination.page - 1)}
              disabled={productPagination.page <= 1 || productsFilterLoading}
              style={{
                padding: '6px 12px',
                background: productPagination.page <= 1 || productsFilterLoading ? '#e9ecef' : '#007bff',
                color: productPagination.page <= 1 || productsFilterLoading ? '#6c757d' : 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: productPagination.page <= 1 || productsFilterLoading ? 'not-allowed' : 'pointer',
                opacity: productsFilterLoading ? 0.6 : 1
              }}
            >
              ←
            </button>
            <button
              onClick={() => handleProductPageChange(productPagination.page + 1)}
              disabled={productPagination.page >= productPagination.pages || productsFilterLoading}
              style={{
                padding: '6px 12px',
                background: productPagination.page >= productPagination.pages || productsFilterLoading ? '#e9ecef' : '#007bff',
                color: productPagination.page >= productPagination.pages || productsFilterLoading ? '#6c757d' : 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: productPagination.page >= productPagination.pages || productsFilterLoading ? 'not-allowed' : 'pointer',
                opacity: productsFilterLoading ? 0.6 : 1
              }}
            >
              →
            </button>
          </div>
          <div>
            <span>Показывать по:</span>
            <select
              value={productPagination.limit}
              onChange={(e) => handleProductLimitChange(parseInt(e.target.value))}
              disabled={productsFilterLoading}
              style={{
                marginLeft: '8px',
                padding: '6px 10px',
                border: '1px solid #dee2e6',
                borderRadius: '4px',
                opacity: productsFilterLoading ? 0.6 : 1
              }}
            >
              <option value={10}>{productsFilterLoading ? '🔄 Загрузка...' : '10'}</option>
              <option value={20}>{productsFilterLoading ? '🔄 Загрузка...' : '20'}</option>
              <option value={50}>{productsFilterLoading ? '🔄 Загрузка...' : '50'}</option>
              <option value={100}>{productsFilterLoading ? '🔄 Загрузка...' : '100'}</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );

  const renderMailing = () => (
    <div>
      <h2>📧 Управление рассылками</h2>
      <p>Унифицированное управление шаблонами уведомлений для всех каналов связи.</p>
      
      <NotificationTemplateManager />
      
      <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h3>📧 Email кампании</h3>
        <p>Создавайте и управляйте email кампаниями для клиентов и продавцов.</p>
        
        <a 
          href="/admin/email-campaigns" 
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            padding: '12px 24px',
            background: '#3498db',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '8px',
            fontWeight: '500',
            transition: 'background 0.3s ease',
            marginRight: '15px'
          }}
          onMouseEnter={(e) => e.target.style.background = '#2980b9'}
          onMouseLeave={(e) => e.target.style.background = '#3498db'}
        >
          🚀 Открыть Email Рассылки
        </a>
        
        <a 
          href="/admin/telegram-campaigns" 
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            padding: '12px 24px',
            background: '#0088cc',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '8px',
            fontWeight: '500',
            transition: 'background 0.3s ease'
          }}
          onMouseEnter={(e) => e.target.style.background = '#006699'}
          onMouseLeave={(e) => e.target.style.background = '#0088cc'}
        >
          📱 Открыть Telegram Рассылки
        </a>
      </div>
    </div>
  );

  const renderVerification = () => (
    <VerificationManager />
  );

  const renderAdvertisement = () => (
    <AdvertisementManager />
  );

  const renderContracts = () => (
    <ContractTemplateManager />
  );

  const renderPromotions = () => (
    <div>
      <h2>Акции</h2>
      {promotionsLoading ? (
        <div>Загрузка…</div>
      ) : promotions.length === 0 ? (
        <EmptyState>Акции не найдены</EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Обложка</Th>
              <Th>Название</Th>
              <Th>Продавец</Th>
              <Th>Цена</Th>
              <Th>Статус</Th>
              <Th>Период</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {promotions.map(p => (
              <tr key={p.id}>
                <Td>
                  {p.cover_image_url ? (
                                            <img src={getProductImageUrl(p.cover_image_url)} alt="cover" style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 6 }} />
                  ) : (
                    <span style={{ color: '#999' }}>нет</span>
                  )}
                </Td>
                <Td>{p.title}</Td>
                <Td>{p.store_name || p.email}</Td>
                <Td>{p.price} ₽</Td>
                <Td>{p.status}</Td>
                <Td>{p.starts_at ? new Date(p.starts_at).toLocaleDateString('ru-RU') : '—'}{p.ends_at ? ` — ${new Date(p.ends_at).toLocaleDateString('ru-RU')}` : ''}</Td>
                <Td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={async () => { await adminAPI.updatePromotionStatus(p.id, { status: p.status === 'published' ? 'hidden' : 'published' }); loadPromotions(); }} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #ddd', cursor: 'pointer' }}>
                      {p.status === 'published' ? 'Скрыть' : 'Опубликовать'}
                    </button>
                    <button onClick={async () => { await adminAPI.updatePromotionStatus(p.id, { featured: !p.featured }); loadPromotions(); }} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #ddd', cursor: 'pointer' }}>
                      {p.featured ? 'Убрать из рекоменд.' : 'В рекоменд.'}
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );

  const renderNews = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Управление новостями</h2>
        <button 
          onClick={() => window.open('/admin/news', '_blank')}
          style={{ 
            padding: '10px 20px', 
            background: '#28a745', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          ➕ Управление новостями
        </button>
      </div>
      
      <div style={{ 
        background: '#f8f9fa', 
        padding: '20px', 
        borderRadius: '8px', 
        marginBottom: '20px',
        border: '1px solid #dee2e6'
      }}>
        <h3 style={{ marginTop: 0, color: '#495057' }}>📰 Система новостей</h3>
        <p style={{ margin: '10px 0', color: '#6c757d' }}>
          Здесь вы можете управлять новостями и статьями для вашего сайта. 
          Новости автоматически публикуются в Telegram группу и доступны пользователям.
        </p>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ 
            background: 'white', 
            padding: '15px', 
            borderRadius: '6px', 
            border: '1px solid #dee2e6',
            flex: '1',
            minWidth: '200px'
          }}>
            <strong>📝 Создание</strong>
            <p style={{ margin: '5px 0', fontSize: '14px', color: '#6c757d' }}>
              Создавайте новые статьи с богатым текстом, изображениями и SEO-оптимизацией
            </p>
          </div>
          <div style={{ 
            background: 'white', 
            padding: '15px', 
            borderRadius: '6px', 
            border: '1px solid #dee2e6',
            flex: '1',
            minWidth: '200px'
          }}>
            <strong>📱 Telegram</strong>
            <p style={{ margin: '5px 0', fontSize: '14px', color: '#6c757d' }}>
              Автоматическая публикация в группу @arendix_decor с красивым оформлением
            </p>
          </div>
          <div style={{ 
            background: 'white', 
            padding: '15px', 
            borderRadius: '6px', 
            border: '1px solid #dee2e6',
            flex: '1',
            minWidth: '200px'
          }}>
            <strong>🔍 SEO</strong>
            <p style={{ margin: '5px 0', fontSize: '14px', color: '#6c757d' }}>
              Оптимизация для поисковых систем с мета-тегами и структурированными данными
            </p>
          </div>
        </div>
      </div>

      <div style={{ 
        background: '#e7f3ff', 
        padding: '15px', 
        borderRadius: '6px', 
        border: '1px solid #b3d9ff',
        marginBottom: '20px'
      }}>
        <h4 style={{ marginTop: 0, color: '#0056b3' }}>🚀 Быстрый старт</h4>
        <ol style={{ margin: '10px 0', paddingLeft: '20px', color: '#0056b3' }}>
          <li>Нажмите "Добавить новость"</li>
          <li>Заполните заголовок и содержание</li>
          <li>Выберите категорию и теги</li>
          <li>Установите статус "Опубликовано"</li>
          <li>Новость автоматически появится на сайте и в Telegram</li>
        </ol>
      </div>

      <div style={{ 
        background: '#fff3cd', 
        padding: '15px', 
        borderRadius: '6px', 
        border: '1px solid #ffeaa7',
        marginBottom: '20px'
      }}>
        <h4 style={{ marginTop: 0, color: '#856404' }}>💡 Советы</h4>
        <ul style={{ margin: '10px 0', paddingLeft: '20px', color: '#856404' }}>
          <li>Используйте заголовки H1-H6 для структурирования</li>
          <li>Добавляйте релевантные теги для лучшего поиска</li>
          <li>Создавайте краткое описание для превью в ленте</li>
          <li>Отмечайте важные новости как "Избранные"</li>
        </ul>
      </div>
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
      case 'mailing':
        return renderMailing();
      case 'verification':
        return renderVerification();
      case 'advertisements':
        return renderAdvertisement();
      case 'contracts':
        return renderContracts();
      case 'promotions':
        return renderPromotions();
      case 'news':
        return renderNews();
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
        <MenuButton 
          active={activeMenu === 'mailing'} 
          onClick={() => setActiveMenu('mailing')}
        >
          📧 Рассылка
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'verification'} 
          onClick={() => setActiveMenu('verification')}
        >
          ✅ Верификация
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'advertisements'} 
          onClick={() => setActiveMenu('advertisements')}
        >
          📢 Рекламы
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'contracts'} 
          onClick={() => setActiveMenu('contracts')}
        >
          📄 Шаблоны договоров
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'promotions'} 
          onClick={() => setActiveMenu('promotions')}
        >
          🎉 Акции
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'news'} 
          onClick={() => setActiveMenu('news')}
        >
          📰 Новости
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