import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sellerAPI, bookingsAPI, clientAPI, reviewsAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import AddProductModal from '../components/AddProductModal';
import EditProductModal from '../components/EditProductModal';
import ModerationNotification from '../components/ModerationNotification';
import ContractModal from '../components/ContractModal';
import RequiredReviewsSection from '../components/RequiredReviewsSection';
import ReviewModal from '../components/ReviewModal';
import ReviewNotification from '../components/ReviewNotification';
import StoreViewsStats from '../components/StoreViewsStats';
import ProductViewsCell from '../components/ProductViewsCell';
import { generateContractPDF } from '../utils/pdfGenerator';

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
  background: ${props => props.active ? '#27ae60' : '#f8f9fa'};
  color: ${props => props.active ? 'white' : '#495057'};
  border: 2px solid ${props => props.active ? '#27ae60' : '#dee2e6'};
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.active ? '#229954' : '#e9ecef'};
    border-color: ${props => props.active ? '#229954' : '#adb5bd'};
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
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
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
  
  &.edit {
    background: #ffc107;
    color: #212529;
  }
  
  &.delete {
    background: #dc3545;
    color: white;
  }
  
  &.add {
    background: #28a745;
    color: white;
  }
`;

const VisibilityToggle = styled.button`
  padding: 6px 12px;
  border: 2px solid ${props => props.isVisible ? '#27ae60' : '#e74c3c'};
  border-radius: 6px;
  background: ${props => props.isVisible ? '#27ae60' : 'transparent'};
  color: ${props => props.isVisible ? 'white' : '#e74c3c'};
  font-size: 0.8rem;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  opacity: ${props => props.disabled ? 0.5 : 1};
  transition: all 0.3s ease;

  &:hover {
    ${props => !props.disabled && `
      background: ${props.isVisible ? '#229954' : '#e74c3c'};
      color: white;
    `}
  }
`;

const ProductImages = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
`;

const ProductImage = styled.img`
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.3s ease;

  &:hover {
    border-color: #007bff;
    transform: scale(1.05);
  }
`;

const PrimaryMark = styled.span`
  display: inline-block;
  margin-left: 6px;
  padding: 2px 6px;
  background: #2563eb;
  color: white;
  border-radius: 10px;
  font-size: 10px;
`;

const ImageModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 24px;
`;

const ModalImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #111827;
`;

const ImageSlider = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 800px;
  height: 600px;
  max-width: 95vw;
  max-height: 95vh;
  background: #111827;
  border-radius: 12px;
  overflow: hidden;
`;

const SliderButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255, 255, 255, 0.8);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  z-index: 10;

  &:hover {
    background: rgba(255, 255, 255, 1);
  }

  &.prev {
    left: 20px;
  }

  &.next {
    right: 20px;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.9);
  color: #111827;
  cursor: pointer;
  font-size: 18px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.2);
  transition: background 0.2s ease;

  &:hover { background: #ffffff; }
`;
const ImageCounter = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  
  &.active {
    background: #d4edda;
    color: #155724;
  }
  
  &.pending {
    background: #fff3cd;
    color: #856404;
  }
  
  &.completed {
    background: #d1ecf1;
    color: #0c5460;
  }
`;

const Form = styled.form`
  display: grid;
  gap: 20px;
  max-width: 600px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 500;
  color: #495057;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #27ae60;
  }
`;

const TextArea = styled.textarea`
  padding: 12px;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #27ae60;
  }
`;

const SubmitButton = styled.button`
  padding: 12px 24px;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s ease;
  
  &:hover {
    background: #229954;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6c757d;
`;

const SellerDashboard = () => {
  const { user } = useAuth();
  const [activeMenu, setActiveMenu] = useState('stats');
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    phone: ''
  });
  const [profileLoading, setProfileLoading] = useState(false);
  
  // Состояния для уведомлений о модерации
  const [moderationNotifications, setModerationNotifications] = useState([]);
  
  // Состояния для бронирований
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  
  // Состояния для работы с договорами
  const [showContractModal, setShowContractModal] = useState(false);
  const [contractToView, setContractToView] = useState(null);
  const [contractModalMode, setContractModalMode] = useState('seller');
  
  // Состояние для модального окна изображений
  const [imageModal, setImageModal] = useState({ show: false, images: [], currentIndex: 0, productId: null });
  
  // Состояния для системы отзывов
  const [reviewModal, setReviewModal] = useState({
    isOpen: false,
    booking: null
  });
  
  // Закрытие по Esc
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeImageModal();
      }
      if (imageModal.show && imageModal.images.length > 1) {
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
      }
    };
    if (imageModal.show) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [imageModal.show, imageModal.images.length]);

  // Загрузка статистики
  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await sellerAPI.getStats();
      if (response.data.success) {
        setStats(response.data.stats);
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
      console.log('Загружаем товары продавца в dashboard...');
      // Загружаем все товары без пагинации
      const response = await sellerAPI.getProducts({ limit: 1000 });
      console.log('Ответ API товаров в dashboard:', response.data);
      
      if (response.data.success) {
        setProducts(response.data.products);
        console.log('Установлено товаров в dashboard:', response.data.products.length);
      } else {
        console.error('API вернул ошибку в dashboard:', response.data);
      }
    } catch (error) {
      console.error('Ошибка загрузки товаров в dashboard:', error);
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка заказов
  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await sellerAPI.getOrders();
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка профиля
  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await sellerAPI.getProfile();
      if (response.data.success) {
        setProfile(response.data.profile);
        // Заполняем форму профиля
        setProfileForm({
          first_name: response.data.profile.first_name || '',
          last_name: response.data.profile.last_name || '',
          phone: response.data.profile.phone || ''
        });
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка бронирований
  const loadBookings = async () => {
    try {
      console.log('🔄 Загружаем бронирования для продавца...');
      setBookingsLoading(true);
      
      const response = await bookingsAPI.getUserBookings({ role: 'seller' });
      console.log('📡 Ответ API загрузки бронирований:', response.data);
      
      if (response.data.success) {
        const loadedBookings = response.data.bookings || [];
        console.log('📋 Загруженные бронирования:', loadedBookings);
        
        // Проверяем каждое бронирование на предмет статуса
        loadedBookings.forEach(booking => {
          console.log(`📊 Бронирование ${booking.id}:`, {
            status: booking.status,
            client_agreement_accepted: booking.client_agreement_accepted,
            seller_agreement_accepted: booking.seller_agreement_accepted,
            client_agreement_accepted_at: booking.client_agreement_accepted_at,
            seller_agreement_accepted_at: booking.seller_agreement_accepted_at
          });
        });
        
        setBookings(loadedBookings);
        console.log('✅ Список бронирований обновлен в состоянии');
      } else {
        console.error('❌ Ошибка загрузки бронирований:', response.data.error);
        setError(response.data.error || 'Ошибка загрузки бронирований');
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки бронирований:', error);
      setError('Ошибка загрузки бронирований');
    } finally {
      setBookingsLoading(false);
    }
  };

  // Загрузка данных при изменении активного меню
  useEffect(() => {
    setError('');
    switch (activeMenu) {
      case 'stats':
        loadStats();
        break;
      case 'products':
        loadProducts();
        break;
      case 'orders':
        loadOrders();
        break;
      case 'profile':
        loadProfile();
        break;
      case 'bookings':
        loadBookings();
        break;
    }
  }, [activeMenu]);

  // Обработчики для модального окна добавления продукта
  const handleAddProduct = () => {
    setIsAddProductModalOpen(true);
  };

  const handleCloseAddProductModal = () => {
    setIsAddProductModalOpen(false);
  };

  const handleProductAdded = (newProduct) => {
    // Добавляем новый продукт в список
    setProducts(prev => [newProduct, ...prev]);
    // Перезагружаем статистику
    if (activeMenu === 'stats') {
      loadStats();
    }
  };

  // Обработчик изменения полей профиля
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Обработчик сохранения профиля
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setError('');

    try {
      const response = await sellerAPI.updateProfile(profileForm);
      if (response.data.success) {
        // Обновляем локальное состояние профиля
        setProfile(response.data.profile);
        // Показываем сообщение об успехе
        alert('Профиль успешно обновлен!');
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    } finally {
      setProfileLoading(false);
    }
  };

  // Обработчики для редактирования товаров
  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setIsEditProductModalOpen(true);
  };

  const handleCloseEditProductModal = () => {
    setIsEditProductModalOpen(false);
    setSelectedProduct(null);
  };

  const handleProductUpdated = (updatedProduct) => {
    // Обновляем товар в списке
    setProducts(prev => prev.map(p => 
      p.id === updatedProduct.id ? updatedProduct : p
    ));
    // Перезагружаем статистику
    if (activeMenu === 'stats') {
      loadStats();
    }
  };

  // Обработчик архивирования товара
  const handleArchiveProduct = async (productId) => {
    if (!window.confirm('Вы уверены, что хотите архивировать этот товар?')) {
      return;
    }

    try {
      const response = await sellerAPI.archiveProduct(productId);
      if (response.data.success) {
        // Обновляем статус товара в списке
        setProducts(prev => prev.map(p => 
          p.id === productId ? { ...p, status: 'inactive' } : p
        ));
        // Перезагружаем статистику
        if (activeMenu === 'stats') {
          loadStats();
        }
        alert('Товар успешно архивирован!');
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    }
  };

  const handleRestoreProduct = async (productId) => {
    if (!window.confirm('Вы уверены, что хотите восстановить этот товар?')) {
      return;
    }

    try {
      const response = await sellerAPI.restoreProduct(productId);
      if (response.data.success) {
        // Обновляем статус товара в списке
        setProducts(prev => prev.map(p => 
          p.id === productId ? { ...p, status: 'active' } : p
        ));
        // Перезагружаем статистику
        if (activeMenu === 'stats') {
          loadStats();
        }
        alert('Товар успешно восстановлен!');
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    }
  };

  const handleToggleStoreVisibility = async (productId, currentVisibility) => {
    const action = currentVisibility ? 'скрыть' : 'показать';
    if (!window.confirm(`Вы уверены, что хотите ${action} этот товар в магазине?`)) {
      return;
    }

    try {
      const response = await sellerAPI.toggleProductVisibility(productId, !currentVisibility);
      if (response.data.success) {
        // Обновляем видимость товара в списке
        setProducts(prev => prev.map(p => 
          p.id === productId ? { ...p, show_in_store: !currentVisibility } : p
        ));
        alert(`Товар успешно ${action === 'скрыть' ? 'скрыт' : 'показан'} в магазине!`);
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    }
  };

  // Обработчики для бронирований
  const handleConfirmBooking = async (bookingId) => {
    try {
      // Находим бронирование для показа договора
      const booking = bookings.find(b => b.id === bookingId);
      if (booking) {
        // Открываем модальное окно договора для подписания
        openContractModal(booking, 'seller');
        return;
      }
      
      // Если бронирование не найдено, выполняем обычное подтверждение
      const response = await sellerAPI.updateBookingStatus(bookingId, { status: 'confirmed' });
      if (response.data.success) {
        await loadBookings();
        alert('Бронирование подтверждено!');
      }
    } catch (error) {
      setError(apiUtils.handleError(error));
    }
  };

  const handleRejectBooking = async (bookingId) => {
    const reason = prompt('Укажите причину отклонения:');
    if (reason) {
      try {
        const response = await sellerAPI.updateBookingStatus(bookingId, { status: 'rejected', cancel_reason: reason });
        if (response.data.success) {
          await loadBookings();
          alert('Бронирование отклонено!');
        }
      } catch (error) {
        setError(apiUtils.handleError(error));
      }
    }
  };

  // Функции для работы с договорами
  const openContractModal = (booking, mode = 'seller') => {
    setContractToView(booking);
    setContractModalMode(mode);
    setShowContractModal(true);
  };

  const closeContractModal = () => {
    setShowContractModal(false);
    setContractToView(null);
    setContractModalMode('seller');
  };

  const handleContractAgreement = async (contractData) => {
    try {
      console.log('🔐 Продавец подписывает договор...');
      console.log('📋 Данные договора:', contractData);
      console.log('📋 ID бронирования:', contractToView?.id);
      console.log('📋 Объект contractToView:', contractToView);
      
      if (!contractToView || !contractToView.id) {
        setError('Ошибка: не найдено бронирование для подписания');
        return;
      }
      
      setBookingsLoading(true);
      
      // Сохраняем договор через API
      console.log('💾 Сохраняем договор через API...');
      const response = await clientAPI.saveContract(contractToView.id, { contractData });
      
      console.log('📡 Ответ API сохранения договора:', response.data);
      
      if (response.data.success) {
        console.log('✅ Договор успешно сохранен, обновляем статус...');
        
        // После успешного подписания договора обновляем статус на "confirmed"
        // Используем sellerAPI.updateBookingStatus для обновления статуса
        console.log('🚀 Обновляем статус бронирования...');
        
        const statusResponse = await sellerAPI.updateBookingStatus(contractToView.id, { status: 'confirmed' });
        
        console.log('📡 Ответ API обновления статуса:', statusResponse);
        console.log('📡 Данные ответа:', statusResponse.data);
        
        if (statusResponse.data.success) {
          console.log('✅ Статус успешно обновлен, обновляем список...');
          
          // Обновляем список бронирований
          await loadBookings();
          
          // Принудительно обновляем состояние для конкретного бронирования
          setBookings(prevBookings => 
            prevBookings.map(booking => 
              booking.id === contractToView.id 
                ? { ...booking, status: 'confirmed', seller_agreement_accepted: true, seller_agreement_accepted_at: new Date().toISOString() }
                : booking
            )
          );
          
          // Проверяем, что данные обновились
          console.log('🔄 Проверяем обновленные данные...');
          const updatedBookings = await bookingsAPI.getUserBookings({ role: 'seller' });
          console.log('📋 Обновленные бронирования:', updatedBookings.data);
          
          // Находим обновленное бронирование
          const updatedBooking = updatedBookings.data.bookings?.find(b => b.id === contractToView.id);
          if (updatedBooking) {
            console.log('✅ Обновленное бронирование найдено:', {
              id: updatedBooking.id,
              status: updatedBooking.status,
              seller_agreement_accepted: updatedBooking.seller_agreement_accepted,
              seller_agreement_accepted_at: updatedBooking.seller_agreement_accepted_at
            });
          } else {
            console.warn('⚠️ Обновленное бронирование не найдено');
          }
          
          setError('');
          alert('Договор успешно подписан! Бронирование подтверждено.');
          closeContractModal();
        } else {
          console.error('❌ Ошибка обновления статуса:', statusResponse.data);
          setError('Договор подписан, но не удалось обновить статус: ' + (statusResponse.data.error || 'Неизвестная ошибка'));
        }
      } else {
        console.log('❌ Договор не сохранен, прерываем процесс');
        setError(response.data.error || 'Ошибка сохранения договора');
      }
    } catch (error) {
      console.error('❌ Ошибка сохранения договора:', error);
      console.error('❌ Детали ошибки:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      setError('Ошибка сохранения договора: ' + error.message);
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleDownloadContract = async (bookingId) => {
    try {
      setBookingsLoading(true);
      console.log('📄 Скачиваем PDF договора для бронирования:', bookingId);
      const response = await bookingsAPI.downloadContractPDF(bookingId);
      console.log('📡 Ответ API скачивания PDF:', response.data);
      if (response.data.success) {
        const contractData = response.data.contractData;
        console.log('📋 Данные договора для PDF:', contractData);
        
        // HTML шаблон для договора
        const htmlTemplate = `
          <!DOCTYPE html>
          <html lang="ru">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Договор аренды</title>
            <style>
              body {
                font-family: 'Segoe UI', Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 800px;
                margin: 40px auto;
                padding: 20px;
                background: #fff;
              }
              .header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 2px solid #0056b3;
                padding-bottom: 15px;
              }
              .header h1 {
                font-size: 22px;
                color: #0056b3;
                margin: 0;
              }
              .section {
                margin-bottom: 25px;
              }
              .section h2 {
                font-size: 18px;
                color: #0056b3;
                border-bottom: 1px solid #ddd;
                padding-bottom: 5px;
                margin-bottom: 15px;
              }
              .table {
                width: 100%;
                border-collapse: collapse;
                margin: 15px 0;
              }
              .table th, .table td {
                border: 1px solid #ccc;
                padding: 10px;
                text-align: left;
                vertical-align: top;
              }
              .table th {
                background-color: #f5f8ff;
                width: 30%;
              }
              .signature-block {
                display: flex;
                justify-content: space-between;
                margin-top: 40px;
                gap: 20px;
              }
              .signature-col {
                flex: 1;
                border-top: 1px solid #000;
                padding-top: 5px;
                font-size: 14px;
              }
              .agreement {
                background: #f0fdf4;
                border: 2px solid #10b981;
                padding: 10px;
                margin: 10px 0;
                border-radius: 5px;
                font-weight: bold;
                color: #065f46;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>ДОГОВОР АРЕНДЫ ДЕКОРА № {Номер_договора}</h1>
              <p>от «{Дата_подписания_ДД_ММ_ГГГГ}»</p>
              <p>г. {Город_подписания}</p>
            </div>

            <p>
              <strong>{ФИО_Арендодателя_или_НаименованиеЮЛ}</strong>, именуемое в дальнейшем <strong>«Арендодатель»</strong>,
              в лице {ФИО_представителя_если_ЮЛ}, действующего на основании {Устав_Доверенность},
              с одной стороны, и
            </p>

            <p>
              <strong>{ФИО_Арендатора}</strong>, паспорт: {Серия_паспорта} № {Номер_паспорта}, выдан {Кем_выдан_паспорт},
              {Дата_выдачи_паспорта}, зарегистрирован(а) по адресу: {Адрес_регистрации},
              именуемый(ая) в дальнейшем <strong>«Арендатор»</strong>, с другой стороны,
            </p>

            <p>вместе именуемые <strong>«Стороны»</strong>, заключили настоящий договор о нижеследующем:</p>

            <div class="section">
              <h2>1. Предмет договора</h2>
              <p><strong>1.1.</strong> Арендодатель предоставляет Арендатору во временное пользование следующее имущество (далее — <strong>«Декор»</strong>):</p>
              <table class="table">
                <tr>
                  <th>Наименование</th>
                  <td>{Название_декора}</td>
                </tr>
                <tr>
                  <th>Количество</th>
                  <td>{Количество}</td>
                </tr>
                <tr>
                  <th>Состояние</th>
                  <td>{Описание_состояния}</td>
                </tr>
                <tr>
                  <th>Артикул / ID</th>
                  <td>{Артикул_или_ID}</td>
                </tr>
              </table>
            </div>

            <div class="section">
              <h2>2. Срок аренды</h2>
              <p><strong>2.1.</strong> Срок аренды составляет <strong>{Количество_суток} суток</strong> с «{Дата_начала_ДД_ММ_ГГГГ}» по «{Дата_окончания_ДД_ММ_ГГГГ}» включительно.</p>
            </div>

            <div class="section">
              <h2>3. Стоимость аренды</h2>
              <p><strong>3.1.</strong> Стоимость аренды: <strong>{Сумма_аренды} ₽</strong> ({Сумма_аренды_прописью}).</p>
              <p><strong>3.2.</strong> Залог: <strong>{Сумма_залога} ₽</strong></p>
            </div>

            <div class="section">
              <h2>4. Реквизиты и подписи сторон</h2>
              <div class="signature-block">
                <div class="signature-col">
                  <p><strong>Арендодатель</strong></p>
                  <p>{ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
                  <p>ИНН: {ИНН_Арендодателя}</p>
                  <p>Адрес: {Адрес_Арендодателя}</p>
                  <p>Тел.: {Телефон_Арендодателя}</p>
                  <p>Email: {Email_Арендодателя}</p>
                  <br>
                  <p>Подпись: ___________ /{ФИО_подписанта}/</p>
                  <p>«{Дата_подписания}»</p>
                  <div class="agreement">СОГЛАСЕН: {Согласие_продавца} {Дата_согласия_продавца}</div>
                </div>
                <div class="signature-col">
                  <p><strong>Арендатор</strong></p>
                  <p>{ФИО_Арендатора}</p>
                  <p>Паспорт: {Серия_паспорта} № {Номер_паспорта}</p>
                  <p>Выдан: {Кем_выдан_паспорт}, {Дата_выдачи_паспорта}</p>
                  <p>Адрес: {Адрес_регистрации}</p>
                  <p>Тел.: {Телефон_Арендатора}</p>
                  <p>Email: {Email_Арендатора}</p>
                  <br>
                  <p>Подпись: ___________ /{ФИО_Арендатора}/</p>
                  <p>«{Дата_подписания}»</p>
                  <div class="agreement">СОГЛАСЕН: {Согласие_клиента} {Дата_согласия_клиента}</div>
                </div>
              </div>
            </div>
          </body>
          </html>
        `;
        
        await generateContractPDF(contractData.contractData, htmlTemplate, `Договор_аренды_${bookingId}.pdf`);
        setError('');
        alert('PDF договора успешно скачан!');
      } else {
        setError(response.data.error || 'Ошибка подготовки PDF');
      }
    } catch (error) {
      console.error('❌ Ошибка скачивания договора:', error);
      setError('Ошибка скачивания договора');
    } finally {
      setBookingsLoading(false);
    }
  };

  // Функции для работы с уведомлениями о модерации
  const addModerationNotification = (product, status, reason) => {
    const notification = {
      id: Date.now(),
      product,
      status,
      reason,
      timestamp: new Date()
    };
    setModerationNotifications(prev => [notification, ...prev]);
  };

  const removeModerationNotification = (notificationId) => {
    setModerationNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  // Функции для работы с изображениями
  const openImageModal = async (images, productId) => {
    try {
      // Если передано мало превью, подгружаем полный список для товара
      if (productId) {
        const res = await sellerAPI.getProductImages(productId);
        if (res.data.success) {
          setImageModal({ show: true, images: res.data.images, currentIndex: 0, productId });
          return;
        }
      }
    } catch (e) {
      console.log('Ошибка загрузки всех изображений товара:', e);
    }
    setImageModal({ show: true, images, currentIndex: 0, productId: productId || null });
  };

  const closeImageModal = () => {
    setImageModal({ show: false, images: [], currentIndex: 0, productId: null });
  };

  const nextImage = () => {
    setImageModal(prev => ({
      ...prev,
      currentIndex: (prev.currentIndex + 1) % prev.images.length
    }));
  };

  const prevImage = () => {
    setImageModal(prev => ({
      ...prev,
      currentIndex: prev.currentIndex === 0 ? prev.images.length - 1 : prev.currentIndex - 1
    }));
  };

  // Действия над текущим изображением
  const refreshModalImages = async () => {
    if (!imageModal.productId) return;
    try {
      const res = await sellerAPI.getProductImages(imageModal.productId);
      if (res.data.success) {
        setImageModal(prev => ({ ...prev, images: res.data.images, currentIndex: Math.min(prev.currentIndex, Math.max(res.data.images.length - 1, 0)) }));
      }
    } catch (e) {
      console.log('Ошибка обновления изображений модалки:', e);
    }
  };

  const handleSetPrimary = async () => {
    const current = imageModal.images[imageModal.currentIndex];
    if (!current || !imageModal.productId) return;
    try {
      await sellerAPI.setPrimaryImage(imageModal.productId, current.id);
      await refreshModalImages();
      // Обновляем таблицу товаров
      await loadProducts();
    } catch (e) {
      alert('Не удалось установить главное изображение');
    }
  };

  const handleDeleteImage = async () => {
    const current = imageModal.images[imageModal.currentIndex];
    if (!current || !imageModal.productId) return;
    if (!window.confirm('Удалить это изображение?')) return;
    try {
      await sellerAPI.deleteProductImage(imageModal.productId, current.id);
      await refreshModalImages();
      await loadProducts();
      // Закрываем модалку если больше нет изображений
      setImageModal(prev => {
        if ((prev.images?.length || 0) <= 1) return { show: false, images: [], currentIndex: 0, productId: null };
        return prev;
      });
    } catch (e) {
      alert('Не удалось удалить изображение');
    }
  };

  // Функции для системы отзывов
  const openReviewModal = (booking) => {
    setReviewModal({ isOpen: true, booking });
  };

  const closeReviewModal = () => {
    setReviewModal({ isOpen: false, booking: null });
  };

  const handleReviewSubmit = async (reviewData) => {
    if (!reviewModal.booking) return;
    
    try {
      setBookingsLoading(true);
      
      const response = await reviewsAPI.createReviewForBooking(
        reviewModal.booking.id,
        reviewData
      );
      
      if (response.data.success) {
        closeReviewModal();
        loadBookings(); // Перезагружаем бронирования для обновления данных
        alert('Отзыв успешно отправлен!');
      } else {
        throw new Error(response.data.error || 'Ошибка отправки отзыва');
      }
    } catch (error) {
      console.error('Ошибка при отправке отзыва:', error);
      alert('Ошибка при отправке отзыва: ' + error.message);
    } finally {
      setBookingsLoading(false);
    }
  };

  const scrollToReviews = () => {
    const reviewsSection = document.querySelector('[data-section="reviews"]');
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Получение разрешенных статусов для продавца
  const getAllowedStatuses = (currentStatus) => {
    const allowedTransitions = {
      'draft': [], // Продавец не может изменять черновики
      'pending': ['rejected'], // Может только отклонить, подтверждение через договор
      'confirmed': ['ready'], // Может подготовить к передаче
      'paid': ['ready'], // Может подготовить к передаче
      'ready': ['in_progress'], // Может начать аренду
      'in_progress': ['completed'], // Может завершить аренду
      'completed': [], // Завершено
      'cancelled': [], // Отменено
      'rejected': [], // Отклонено
      'chat_only': ['rejected'] // Может только отклонить
    };
    
    return allowedTransitions[currentStatus] || [];
  };

  // Функция для изменения статуса бронирования
  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      console.log('🔄 Изменяем статус бронирования:', { bookingId, newStatus });
      
      // Если выбран статус "confirmed", сначала нужно подписать договор
      if (newStatus === 'confirmed') {
        console.log('📋 Статус "confirmed" выбран, открываем договор для подписания...');
        
        // Находим бронирование
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
          // Открываем модальное окно договора для подписания
          openContractModal(booking, 'seller');
          return; // Прерываем выполнение, так как нужно подписать договор
        } else {
          setError('Бронирование не найдено');
          return;
        }
      }
      
      // Для других статусов выполняем обычное обновление
      setBookingsLoading(true);
      
      console.log('🚀 Обновляем статус бронирования...');
      
      const statusResponse = await sellerAPI.updateBookingStatus(bookingId, { status: newStatus });
      
      console.log('📡 Ответ API обновления статуса:', statusResponse);
      console.log('📡 Данные ответа:', statusResponse.data);
      
      if (statusResponse.data.success) {
        console.log('✅ Статус успешно обновлен, обновляем список...');
        
        // Обновляем список бронирований
        await loadBookings();
        
        setError('');
        alert(`Статус бронирования успешно изменен на "${getStatusText(newStatus)}"`);
              } else {
          console.error('❌ Ошибка обновления статуса:', statusResponse.data);
          setError('Не удалось обновить статус: ' + (statusResponse.data.error || 'Неизвестная ошибка'));
        }
    } catch (error) {
      console.error('❌ Ошибка изменения статуса:', error);
      setError('Ошибка изменения статуса: ' + error.message);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Функция для получения текста статуса
  const getStatusText = (status) => {
    const statusTexts = {
      'draft': 'Черновик',
      'pending': 'Ожидает подтверждения',
      'confirmed': 'Подтверждено',
      'paid': 'Оплачено',
      'ready': 'Готово к передаче',
      'in_progress': 'В аренде',
      'completed': 'Завершено',
      'cancelled': 'Отменено',
      'rejected': 'Отклонено',
      'chat_only': 'Только для чата'
    };
    
    return statusTexts[status] || status;
  };

  const handleViewDetails = (booking) => {
    // Здесь можно открыть модальное окно с деталями бронирования
    // Например, отобразить информацию о клиенте, датах, сумме и т.д.
    alert(`Детали бронирования ${booking.id}: ${booking.start_date} - ${booking.end_date}, сумма: ${booking.total_amount} ₽`);
  };

  const renderStats = () => (
    <div>
      <h2>Моя статистика</h2>
      {loading ? (
        <div>Загрузка статистики...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
        <StatsGrid>
          <StatCard>
            <StatNumber>{stats.total_products || 0}</StatNumber>
            <StatLabel>Мои товары</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.total_orders || 0}</StatNumber>
            <StatLabel>Заказов</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>₽{stats.total_revenue || 0}</StatNumber>
            <StatLabel>Доход</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.active_bookings || 0}</StatNumber>
            <StatLabel>Активные брони</StatLabel>
          </StatCard>
          <StoreViewsStats sellerId={user?.id} />
        </StatsGrid>
      )}
    </div>
  );

  const renderProducts = () => (
    <div>
      {/* Уведомления о модерации */}
      {moderationNotifications.map(notification => (
        <ModerationNotification
          key={notification.id}
          product={notification.product}
          status={notification.status}
          reason={notification.reason}
          onClose={() => removeModerationNotification(notification.id)}
          type={notification.status === 'in_progress' ? 'success' : 'error'}
        />
      ))}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Мои товары</h2>
        <ActionButton className="add" onClick={handleAddProduct}>+ Добавить товар</ActionButton>
      </div>
              <Table>
          <thead>
            <tr>
              <Th>Название</Th>
              <Th>Категория</Th>
              <Th>Фотографии</Th>
              <Th>Цена</Th>
              <Th>Статус</Th>
              <Th>В магазине</Th>
              <Th>Просмотры</Th>
              <Th>Бронирований</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <Td colSpan="9" style={{ textAlign: 'center', padding: '40px' }}>
                <EmptyState>
                  <div>У вас пока нет товаров</div>
                  <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#6c757d' }}>
                    Добавьте свой первый товар для аренды
                  </div>
                </EmptyState>
              </Td>
            </tr>
          ) : (
            products.map(product => (
              <tr key={product.id}>
                <Td>
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>{product.title}</div>
                    {product.images && product.images.length > 0 && (
                      <ProductImages>
                         {product.images.slice(0, 3).map((image, index) => (
                          <ProductImage
                            key={image.id}
                             src={`${(process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api','') : window.location.origin.replace(':3000', ':3001'))}${image.image_url?.startsWith('/') ? '' : '/'}${image.image_url}`}
                            alt={`Фото ${index + 1}`}
                            onClick={() => openImageModal(product.images, product.id)}
                          />
                        ))}
                        {product.images.length > 3 && (
                          <div style={{
                            width: '40px',
                            height: '40px',
                            background: '#f8f9fa',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            color: '#6c757d',
                            cursor: 'pointer',
                            border: '2px solid transparent'
                          }} onClick={() => openImageModal(product.images)}>
                            +{product.images.length - 3}
                          </div>
                        )}
                      </ProductImages>
                    )}
                  </div>
                </Td>
                <Td>{product.category_name || 'Не указана'}</Td>
                <Td>{product.images_count ?? (product.images ? product.images.length : 0)}</Td>
                <Td>{product.price_per_day ? `${product.price_per_day} ₽/день` : 'Не указана'}</Td>
                <Td>
                                     <StatusBadge className={product.status}>
                     {product.status === 'active' ? 'Активен' : 
                      product.status === 'moderation' ? 'На модерации' : 
                      product.status === 'draft' ? 'Черновик' : 
                      product.status === 'inactive' ? 'Неактивен' : 'Неизвестно'}
                   </StatusBadge>
                </Td>
                <Td>
                  <VisibilityToggle
                    isVisible={product.show_in_store !== false}
                    onClick={() => handleToggleStoreVisibility(product.id, product.show_in_store !== false)}
                    disabled={product.status !== 'active'}
                  >
                    {product.show_in_store !== false ? 'Виден' : 'Скрыт'}
                  </VisibilityToggle>
                </Td>
                <Td>
                  <ProductViewsCell 
                    productId={product.id} 
                    initialViews={product.views_count || 0} 
                  />
                </Td>
                <Td>{product.bookings_count || 0}</Td>
                                 <Td>
                   <ActionButton 
                     className="edit" 
                     onClick={() => handleEditProduct(product)}
                   >
                     Редактировать
                   </ActionButton>
                   {product.status === 'inactive' ? (
                     <ActionButton 
                       className="add" 
                       onClick={() => handleRestoreProduct(product.id)}
                     >
                       Восстановить
                     </ActionButton>
                   ) : (
                     <ActionButton 
                       className="delete" 
                       onClick={() => handleArchiveProduct(product.id)}
                     >
                       Архивировать
                     </ActionButton>
                   )}
                 </Td>
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );

  const renderOrders = () => (
    <div>
      <h2>Мои заказы</h2>
      <Table>
        <thead>
          <tr>
            <Th>Товар</Th>
            <Th>Клиент</Th>
            <Th>Дата</Th>
            <Th>Статус</Th>
            <Th>Сумма</Th>
            <Th>Действия</Th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id}>
              <Td>{order.product}</Td>
              <Td>{order.client}</Td>
              <Td>{order.date}</Td>
              <Td>
                <StatusBadge className={order.status}>
                  {order.status === 'pending' ? 'Ожидает' : 
                   order.status === 'in_progress' ? 'Активен' : 'Завершен'}
                </StatusBadge>
              </Td>
              <Td>{order.amount}</Td>
              <Td>
                <ActionButton className="edit">Изменить статус</ActionButton>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );

  const renderBookings = () => (
    <div>
      {/* Секция необходимых отзывов */}
      <RequiredReviewsSection userRole="seller" data-section="reviews" />
      
      <h2>Бронирования</h2>
      {bookingsLoading ? (
        <div>Загрузка бронирований...</div>
      ) : bookings.length === 0 ? (
        <EmptyState>
          <div>У вас пока нет бронирований</div>
          <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#6c757d' }}>
            Когда клиенты будут бронировать ваши товары, они появятся здесь
          </div>
        </EmptyState>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Товар</Th>
              <Th>Клиент</Th>
              <Th>Даты</Th>
              <Th>Статус</Th>
              <Th>Сумма</Th>
              <Th>Изменить статус</Th>
              <Th>Договор</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(booking => (
              <tr key={booking.id}>
                <Td>{booking.product_title}</Td>
                <Td>{booking.client_first_name} {booking.client_last_name}</Td>
                <Td>
                  {new Date(booking.start_date).toLocaleDateString('ru-RU')} - 
                  {new Date(booking.end_date).toLocaleDateString('ru-RU')}
                </Td>
                <Td>
                  <StatusBadge className={booking.status}>
                    {booking.status === 'pending' ? 'Ожидает подтверждения' : 
                     booking.status === 'confirmed' ? 'Подтверждено' : 
                     booking.status === 'rejected' ? 'Отклонено' : 
                     booking.status === 'cancelled' ? 'Отменено' : 
                     booking.status === 'draft' ? 'Черновик' : booking.status}
                  </StatusBadge>
                </Td>
                <Td>{new Intl.NumberFormat('ru-RU').format(booking.total_amount)} ₽</Td>
                <Td>
                  <select
                    value={booking.status}
                    onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                      fontSize: '12px',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    disabled={bookingsLoading}
                  >
                    <option value={booking.status}>{getStatusText(booking.status)}</option>
                    {getAllowedStatuses(booking.status).map(status => (
                      <option key={status} value={status}>
                        {getStatusText(status)}
                      </option>
                    ))}
                  </select>
                </Td>
                <Td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <button 
                      onClick={() => handleViewDetails(booking)}
                      style={{
                        background: '#3498db',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      👁️ Посмотреть
                    </button>
                    
                    {/* Кнопка подтверждения для бронирований в статусе "pending" */}
                    {booking.status === 'pending' && (
                      <button 
                        onClick={() => openContractModal(booking, 'seller')}
                        style={{
                          background: '#27ae60',
                          color: 'white',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✅ Подтвердить
                      </button>
                    )}
                    
                    {/* Показываем кнопку отмены только если это разрешено */}
                    {getAllowedStatuses(booking.status).includes('cancelled') && (
                      <button 
                        onClick={() => handleStatusChange(booking.id, 'cancelled')}
                        style={{
                          background: '#e74c3c',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '11px'
                        }}
                        disabled={bookingsLoading}
                      >
                        ❌ Отменить
                      </button>
                    )}
                  </div>
                </Td>
                <Td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <button
                      onClick={() => openContractModal(booking, 'view')}
                      style={{
                        background: '#17a2b8',
                        color: 'white',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '11px'
                      }}
                    >
                      📋 Просмотреть
                    </button>
                    
                    {/* Статус согласий */}
                    <div style={{ fontSize: '10px', color: '#6c757d' }}>
                      {booking.client_agreement_accepted ? (
                        <span style={{ color: '#28a745' }}>✅ Клиент подписал</span>
                      ) : (
                        <span style={{ color: '#ffc107' }}>⏳ Ожидает подписи клиента</span>
                      )}
                    </div>
                    
                    <div style={{ fontSize: '10px', color: '#6c757d' }}>
                      {booking.seller_agreement_accepted ? (
                        <span style={{ color: '#28a745' }}>✅ Вы подписали</span>
                      ) : (
                        <span style={{ color: '#ffc107' }}>⏳ Ожидает вашей подписи</span>
                      )}
                    </div>
                    
                    {/* Кнопка скачивания PDF */}
                    {booking.client_agreement_accepted && booking.seller_agreement_accepted && (
                      <button
                        onClick={() => handleDownloadContract(booking.id)}
                        style={{
                          background: '#28a745',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '11px'
                        }}
                      >
                        📄 Скачать PDF
                      </button>
                    )}
                  </div>
                </Td>
                <Td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    {/* Кнопка "Оставить отзыв" (для завершенных бронирований) */}
                    {booking.status === 'completed' && (
                      <button
                        onClick={() => openReviewModal(booking)}
                        style={{
                          background: '#9c27b0',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '11px'
                        }}
                        disabled={bookingsLoading}
                      >
                        💬 Оставить отзыв
                      </button>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );

  const renderProfile = () => (
    <div>
      <h2>Мой профиль</h2>
      <Form onSubmit={handleProfileSubmit}>
        <FormGroup>
          <Label>Имя</Label>
          <Input 
            type="text" 
            name="first_name"
            value={profileForm.first_name}
            onChange={handleProfileChange}
            placeholder="Введите имя"
          />
        </FormGroup>
        <FormGroup>
          <Label>Фамилия</Label>
          <Input 
            type="text" 
            name="last_name"
            value={profileForm.last_name}
            onChange={handleProfileChange}
            placeholder="Введите фамилию"
          />
        </FormGroup>
        <FormGroup>
          <Label>Email (неизменяемый)</Label>
          <Input 
            type="email" 
            value={profile.email || ''} 
            disabled 
            style={{ backgroundColor: '#f8f9fa', color: '#6c757d' }}
          />
        </FormGroup>
        <FormGroup>
          <Label>Телефон</Label>
          <Input 
            type="tel" 
            name="phone"
            value={profileForm.phone}
            onChange={handleProfileChange}
            placeholder="Введите номер телефона"
          />
        </FormGroup>
        <SubmitButton type="submit" disabled={profileLoading}>
          {profileLoading ? 'Сохранение...' : 'Сохранить изменения'}
        </SubmitButton>
      </Form>
    </div>
  );

  const renderContent = () => {
    switch (activeMenu) {
      case 'stats':
        return renderStats();
      case 'products':
        return renderProducts();
      case 'orders':
        return renderOrders();
      case 'bookings':
        return renderBookings();
      case 'profile':
        return renderProfile();
      default:
        return <EmptyState>Выберите раздел в меню</EmptyState>;
    }
  };

  return (
    <DashboardContainer>
      <Header>
        <Title>Панель продавца</Title>
      </Header>
      
      <MenuContainer>
        <MenuButton 
          active={activeMenu === 'stats'} 
          onClick={() => setActiveMenu('stats')}
        >
          📊 Статистика
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'products'} 
          onClick={() => setActiveMenu('products')}
        >
          🛍️ Мои товары
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'bookings'} 
          onClick={() => setActiveMenu('bookings')}
        >
          📅 Бронирования
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'orders'} 
          onClick={() => setActiveMenu('orders')}
        >
          📋 Заказы
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'profile'} 
          onClick={() => setActiveMenu('profile')}
        >
          👤 Профиль
        </MenuButton>
        <MenuButton 
          onClick={() => window.open(`/seller/${user?.id}`, '_blank')}
        >
          🏪 Мой магазин
        </MenuButton>
        <MenuButton 
          onClick={() => window.open('/seller/settings', '_blank')}
        >
          ⚙️ Редактор магазина
        </MenuButton>
      </MenuContainer>
      
      <ContentArea>
        {loading && <div>Загрузка...</div>}
        {error && <div style={{ color: 'red', marginBottom: '20px' }}>{error}</div>}
        {renderContent()}
      </ContentArea>

      {/* Модальное окно добавления продукта */}
      <AddProductModal
        isOpen={isAddProductModalOpen}
        onClose={handleCloseAddProductModal}
        onProductAdded={handleProductAdded}
      />

      {/* Модальное окно редактирования продукта */}
      <EditProductModal
        isOpen={isEditProductModalOpen}
        onClose={handleCloseEditProductModal}
        product={selectedProduct}
        onProductUpdated={handleProductUpdated}
      />

      {/* Модальное окно просмотра изображений */}
      {imageModal.show && (
        <ImageModal onClick={closeImageModal}>
          <ImageSlider onClick={(e) => e.stopPropagation()}>
            {imageModal.images.length > 1 && (
              <SliderButton className="prev" onClick={prevImage}>
                ‹
              </SliderButton>
            )}
            <ModalImage
              src={`${(process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api','') : window.location.origin.replace(':3000', ':3001'))}${imageModal.images[imageModal.currentIndex].image_url?.startsWith('/') ? '' : '/'}${imageModal.images[imageModal.currentIndex].image_url}`}
              alt={`Фото ${imageModal.currentIndex + 1}`}
            />
            {imageModal.images.length > 1 && (
              <SliderButton className="next" onClick={nextImage}>
                ›
              </SliderButton>
            )}
            <ImageCounter>
              {imageModal.currentIndex + 1} / {imageModal.images.length}
            </ImageCounter>
            <div style={{ position: 'absolute', bottom: 20, right: 20, display: 'flex', gap: 8 }}>
              <button onClick={handleSetPrimary} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #e5e7eb', background: '#f8fafc', cursor: 'pointer' }}>Сделать главным</button>
              <button onClick={handleDeleteImage} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ef4444', background: '#fee2e2', color: '#991b1b', cursor: 'pointer' }}>Удалить</button>
            </div>
            <CloseButton aria-label="Закрыть" onClick={closeImageModal}>✕</CloseButton>
          </ImageSlider>
        </ImageModal>
      )}

      {/* Модальное окно договора */}
      {showContractModal && contractToView && (
        <ContractModal
          isOpen={showContractModal}
          onClose={closeContractModal}
          booking={contractToView}
          mode={contractModalMode}
          onAgree={handleContractAgreement}
        />
      )}

      {/* Модальное окно отзыва */}
      <ReviewModal
        isOpen={reviewModal.isOpen}
        onClose={closeReviewModal}
        onSubmit={handleReviewSubmit}
        booking={reviewModal.booking}
        userRole="seller"
        loading={bookingsLoading}
      />

      {/* Уведомление о необходимости оставить отзыв */}
      <ReviewNotification onShowReviews={scrollToReviews} />
    </DashboardContainer>
  );
};

export default SellerDashboard;