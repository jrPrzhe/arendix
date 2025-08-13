import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { clientAPI, bookingsAPI, reviewsAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import BookingLifecycle from '../components/BookingLifecycle';
import ContractModal from '../components/ContractModal';
import RequiredReviewsSection from '../components/RequiredReviewsSection';
import ReviewModal from '../components/ReviewModal';
import ReviewNotification from '../components/ReviewNotification';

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
  background: ${props => props.active ? '#e74c3c' : '#f8f9fa'};
  color: ${props => props.active ? 'white' : '#495057'};
  border: 2px solid ${props => props.active ? '#e74c3c' : '#dee2e6'};
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${props => props.active ? '#c0392b' : '#e9ecef'};
    border-color: ${props => props.active ? '#c0392b' : '#adb5bd'};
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
  background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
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

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6c757d;
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e9ecef;
`;

const ModalTitle = styled.h2`
  color: #2c3e50;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #6c757d;
  
  &:hover {
    color: #343a40;
  }
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f8f9fa;
  
  &:last-child {
    border-bottom: none;
  }
`;

const DetailLabel = styled.span`
  font-weight: 600;
  color: #495057;
`;

const DetailValue = styled.span`
  color: #6c757d;
  text-align: right;
`;

const ClientDashboard = () => {
  const { user } = useAuth();
  const [activeMenu, setActiveMenu] = useState('stats');
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [showContractModal, setShowContractModal] = useState(false);
  const [contractToView, setContractToView] = useState(null);
  const [contractModalMode, setContractModalMode] = useState('client');

  // Состояния для системы отзывов
  const [reviewModal, setReviewModal] = useState({
    isOpen: false,
    booking: null
  });

  // Загрузка статистики
  const loadStats = async () => {
    try {
      setLoading(true);
      const response = await clientAPI.getStats();
      if (response.data.success) {
        setStats(response.data.stats);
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
      console.log('🔄 Загрузка бронирований...');
      console.log('👤 Текущий пользователь:', user);
      
      // Дополнительная проверка пользователя
      if (!user) {
        console.error('❌ Пользователь не авторизован');
        setLoading(false);
        return;
      }
      
      setLoading(true);
      
      let response;
      
      // Если пользователь администратор, загружаем все бронирования
      if (user && user.role === 'admin') {
        console.log('👑 Загрузка всех бронирований (админ)...');
        response = await clientAPI.getBookings();
      } else if (user && user.role === 'client') {
        console.log('👤 Загрузка бронирований клиента...');
        response = await clientAPI.getBookings();
      } else {
        console.log('👤 Загрузка бронирований пользователя...');
        response = await bookingsAPI.getUserBookings();
      }
      
      console.log('📋 Ответ API бронирований:', response.data);
      
      if (response.data.success) {
        setBookings(response.data.bookings);
        console.log('✅ Бронирования загружены:', response.data.bookings.length);
        
        // Отладочная информация о каждом бронировании
        response.data.bookings.forEach((booking, index) => {
          console.log(`📋 Бронирование ${index + 1}:`, {
            id: booking.id,
            status: booking.status,
            client_id: booking.client_id,
            seller_id: booking.seller_id,
            client_email: booking.client_email,
            seller_email: booking.seller_email,
            product_title: booking.product_title,
            client_agreement_accepted: booking.client_agreement_accepted,
            client_agreement_accepted_at: booking.client_agreement_accepted_at,
            seller_agreement_accepted: booking.seller_agreement_accepted,
            seller_agreement_accepted_at: booking.seller_agreement_accepted_at
          });
        });
      } else {
        console.error('❌ Ошибка в ответе API:', response.data.error);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки бронирований:', error);
      console.error('Детали ошибки:', error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка избранных
  const loadFavorites = async () => {
    try {
      setLoading(true);
      const response = await clientAPI.getFavorites();
      if (response.data.success) {
        setFavorites(response.data.favorites);
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Функция для получения цвета статуса
  const getStatusColor = (status) => {
    const statusColors = {
      'draft': '#6c757d',
      'pending': '#ffc107',
      'confirmed': '#28a745',
      'paid': '#17a2b8',
      'ready': '#fd7e14',
      'in_progress': '#007bff',
      'completed': '#6f42c1',
      'cancelled': '#dc3545',
      'rejected': '#dc3545',
      'chat_only': '#6c757d'
    };
    return statusColors[status] || '#6c757d';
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

  // Функция для перехода в чат
  const handleChatClick = (sellerId, productId, bookingId) => {
    // Переход в чат с продавцом
    window.open(`/chat?seller=${sellerId}&product=${productId}&booking=${bookingId}`, '_blank');
  };

  // Функция для открытия модального окна договора
  const openContractModal = (booking, mode = 'client') => {
    setContractToView(booking);
    setContractModalMode(mode);
    setShowContractModal(true);
  };

  // Функция для закрытия модального окна договора
  const closeContractModal = () => {
    setShowContractModal(false);
    setContractToView(null);
    setContractModalMode('client');
  };

  // Функция для обработки согласия с договором
  const handleContractAgreement = async (contractData) => {
    try {
      console.log('🔐 Начинаем процесс подписания договора...');
      console.log('📋 Данные договора:', contractData);
      console.log('📋 ID бронирования:', contractToView.id);
      
      setLoading(true);
      
      // Сохраняем договор через API
      console.log('💾 Сохраняем договор через API...');
      const response = await clientAPI.saveContract(contractToView.id, { contractData });
      
      console.log('📡 Ответ API сохранения договора:', response.data);
      
      if (response.data.success) {
        console.log('✅ Договор успешно сохранен, обновляем статус...');
        
        // После успешного подписания договора обновляем статус на "pending"
        const statusResponse = await clientAPI.updateBookingStatus(contractToView.id, { 
          status: 'pending' 
        });
        
        console.log('📡 Ответ API обновления статуса:', statusResponse.data);
        
        if (statusResponse.data.success) {
          console.log('✅ Статус успешно обновлен, обновляем список бронирований...');
          
          // Обновляем список бронирований
          await loadBookings();
          
          // Проверяем, что данные обновились
          console.log('🔄 Проверяем обновленные данные...');
          const updatedBookings = await clientAPI.getBookings();
          console.log('📋 Обновленные бронирования:', updatedBookings.data);
          
          // Находим обновленное бронирование
          const updatedBooking = updatedBookings.data.bookings?.find(b => b.id === contractToView.id);
          if (updatedBooking) {
            console.log('✅ Обновленное бронирование найдено:', {
              id: updatedBooking.id,
              status: updatedBooking.status,
              client_agreement_accepted: updatedBooking.client_agreement_accepted,
              client_agreement_accepted_at: updatedBooking.client_agreement_accepted_at
            });
          } else {
            console.warn('⚠️ Обновленное бронирование не найдено');
          }
          
          setError('');
          alert('Договор успешно подписан! Статус изменен на "Ожидает подтверждения".');
          closeContractModal();
        } else {
          console.error('❌ Ошибка обновления статуса:', statusResponse.data.error);
          setError('Договор подписан, но не удалось изменить статус: ' + statusResponse.data.error);
        }
      } else {
        console.error('❌ Ошибка сохранения договора:', response.data.error);
        setError(response.data.error || 'Ошибка сохранения договора');
      }
    } catch (error) {
      console.error('❌ Исключение при работе с договором:', error);
      setError('Ошибка сохранения договора');
      console.error('Ошибка сохранения договора:', error);
    } finally {
      setLoading(false);
    }
  };

  // Функция для скачивания PDF договора
  const handleDownloadContract = async (bookingId) => {
    try {
      setLoading(true);
      
      // Получаем данные договора для PDF
      const response = await clientAPI.downloadContractPDF(bookingId);
      
      if (response.data.success) {
        // Генерируем PDF на фронтенде
        const { generateContractPDF } = require('../utils/pdfGenerator');
        const contractData = response.data.contractData;
        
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
        
        // Создаем и скачиваем PDF
        await generateContractPDF(contractData.contractData, htmlTemplate, `Договор_аренды_${bookingId}.pdf`);
        
        setError('');
        alert('PDF договора успешно скачан!');
      } else {
        setError(response.data.error || 'Ошибка подготовки PDF');
      }
    } catch (error) {
      setError('Ошибка скачивания договора');
      console.error('Ошибка скачивания договора:', error);
    } finally {
      setLoading(false);
    }
  };

  // Функция для просмотра деталей бронирования
  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  // Функция для закрытия модального окна
  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedBooking(null);
  };

  // Функция для изменения статуса бронирования
  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      setLoading(true);
      
      // Если статус "cancelled", показываем модальное окно для ввода причины
      if (newStatus === 'cancelled') {
        setBookingToCancel({ id: bookingId, status: newStatus });
        setShowCancelModal(true);
        return;
      }

      // Если переходим в статус "pending", показываем договор для подписания
      if (newStatus === 'pending') {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
          openContractModal(booking, 'client');
          setLoading(false);
          return;
        }
      }
      
      // Для других статусов выполняем обычное обновление
      const response = await clientAPI.updateBookingStatus(bookingId, { status: newStatus });
      if (response.data.success) {
        // Обновляем список бронирований
        await loadBookings();
        setError('');
        // Показываем уведомление об успехе
        alert(`Статус бронирования успешно изменен на "${getStatusText(newStatus)}"`);
      } else {
        setError(response.data.error || 'Ошибка обновления статуса');
      }
    } catch (error) {
      setError('Ошибка обновления статуса');
      console.error('Ошибка обновления статуса:', error);
    } finally {
      setLoading(false);
    }
  };

  // Получение разрешенных статусов для клиента
  const getAllowedStatuses = (currentStatus) => {
    const allowedTransitions = {
      'draft': ['pending', 'cancelled'],
      'pending': ['cancelled'],
      'confirmed': ['cancelled'],
      'paid': ['cancelled'],
      'ready': ['cancelled'],
      'in_progress': ['completed'],
      'completed': [],
      'cancelled': [],
      'rejected': ['cancelled'],
      'chat_only': ['cancelled']
    };
    
    return allowedTransitions[currentStatus] || [];
  };

  // Функция для подтверждения отмены бронирования
  const handleConfirmCancel = async () => {
    if (!cancelReason.trim()) {
      alert('Пожалуйста, укажите причину отмены');
      return;
    }

    try {
      setLoading(true);
      const response = await clientAPI.updateBookingStatus(bookingToCancel.id, { 
        status: 'cancelled',
        cancel_reason: cancelReason.trim()
      });
      
      if (response.data.success) {
        await loadBookings();
        setError('');
        alert('Бронирование успешно отменено');
        setShowCancelModal(false);
        setCancelReason('');
        setBookingToCancel(null);
      } else {
        setError(response.data.error || 'Ошибка отмены бронирования');
      }
    } catch (error) {
      setError('Ошибка отмены бронирования');
      console.error('Ошибка отмены бронирования:', error);
    } finally {
      setLoading(false);
    }
  };

  // Функция для закрытия модального окна отмены
  const closeCancelModal = () => {
    setShowCancelModal(false);
    setCancelReason('');
    setBookingToCancel(null);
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
      setLoading(true);
      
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
      setLoading(false);
    }
  };

  const scrollToReviews = () => {
    const reviewsSection = document.querySelector('[data-section="reviews"]');
    if (reviewsSection) {
      reviewsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Загрузка данных при изменении активного меню
  useEffect(() => {
    if (!user) return; // Не загружаем данные, если пользователь не авторизован
    
    setError('');
    switch (activeMenu) {
      case 'stats':
        loadStats();
        break;
      case 'bookings':
        loadBookings();
        break;
      case 'favorites':
        loadFavorites();
        break;
      default:
        break;
    }
  }, [activeMenu, user]);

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
            <StatNumber>{stats.total_bookings || 0}</StatNumber>
            <StatLabel>Всего бронирований</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.active_bookings || 0}</StatNumber>
            <StatLabel>Активные брони</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>₽{stats.total_spent || 0}</StatNumber>
            <StatLabel>Потрачено</StatLabel>
          </StatCard>
          <StatCard>
            <StatNumber>{stats.total_favorites || 0}</StatNumber>
            <StatLabel>Избранных товаров</StatLabel>
          </StatCard>
        </StatsGrid>
      )}
    </div>
  );

  const renderBookings = () => (
    <div>
      {/* Секция необходимых отзывов */}
      <RequiredReviewsSection userRole="client" data-section="reviews" />
      
      <h2>Мои бронирования</h2>
      {loading ? (
        <div>Загрузка бронирований...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Товар</Th>
              <Th>Магазин</Th>
              <Th>Дата аренды</Th>
              <Th>Статус</Th>
              <Th>Сумма</Th>
              <Th>Изменить статус</Th>
              <Th>Договор</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <Td colSpan="8" style={{ textAlign: 'center' }}>Бронирования не найдены</Td>
              </tr>
            ) : (
              bookings.map(booking => (
                <tr key={booking.id}>
                  <Td>
                    <strong>{booking.product_name}</strong>
                  </Td>
                  <Td>
                    <div>
                      <div style={{ marginBottom: '5px' }}>
                        <a 
                          href={`/seller/${booking.seller_id}`} 
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#e74c3c', textDecoration: 'none' }}
                        >
                          {booking.seller_name}
                        </a>
                      </div>
                                              <button 
                          onClick={() => handleChatClick(booking.seller_id, booking.product_id, booking.id)}
                          style={{
                            background: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            padding: '5px 10px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          💬 Чат с продавцом
                        </button>
                    </div>
                  </Td>
                  <Td>
                    {new Date(booking.start_date).toLocaleDateString('ru-RU', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })} — {new Date(booking.end_date).toLocaleDateString('ru-RU', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </Td>
                  <Td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      background: getStatusColor(booking.status),
                      color: 'white'
                    }}>
                      {getStatusText(booking.status)}
                    </span>
                  </Td>
                  <Td>
                    <strong>₽{booking.total_amount}</strong>
                  </Td>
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
                      disabled={loading}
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
                      {/* Кнопка просмотра договора */}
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
                      
                      {/* Кнопка скачивания PDF (если оба подписали) */}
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
                      
                      {/* Статус согласий */}
                      <div style={{ fontSize: '10px', textAlign: 'center', marginTop: '4px' }}>
                        {booking.client_agreement_accepted ? (
                          <span style={{ color: '#28a745' }}>✅ Клиент подписал</span>
                        ) : (
                          <span style={{ color: '#ffc107' }}>⏳ Ожидает подписи</span>
                        )}
                      </div>
                      
                      {booking.seller_agreement_accepted && (
                        <div style={{ fontSize: '10px', textAlign: 'center', color: '#28a745' }}>
                          ✅ Продавец подписал
                        </div>
                      )}
                    </div>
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
                          disabled={loading}
                        >
                          ❌ Отменить
                        </button>
                      )}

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
                          disabled={loading}
                        >
                          💬 Оставить отзыв
                        </button>
                      )}
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
    </div>
  );

  const renderFavorites = () => (
    <div>
      <h2>Избранные товары</h2>
      {loading ? (
        <div>Загрузка избранных...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Товар</Th>
              <Th>Цена</Th>
              <Th>Статус</Th>
              <Th>Продавец</Th>
            </tr>
          </thead>
          <tbody>
            {favorites.length === 0 ? (
              <tr>
                <Td colSpan="4" style={{ textAlign: 'center' }}>Избранных товаров нет</Td>
              </tr>
            ) : (
              favorites.map(favorite => (
                <tr key={favorite.favorite_id}>
                  <Td>{favorite.name}</Td>
                  <Td>₽{favorite.price}</Td>
                  <Td>{favorite.status}</Td>
                  <Td>{favorite.seller_name}</Td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      )}
    </div>
  );

  const renderDetailsModal = () => {
    if (!showDetailsModal || !selectedBooking) return null;

    return (
      <ModalOverlay onClick={closeDetailsModal}>
        <ModalContent onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <ModalTitle>Детали бронирования</ModalTitle>
            <CloseButton onClick={closeDetailsModal}>&times;</CloseButton>
          </ModalHeader>
          
          <div>
            <DetailRow>
              <DetailLabel>Номер бронирования:</DetailLabel>
              <DetailValue>#{selectedBooking.id}</DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Товар:</DetailLabel>
              <DetailValue>{selectedBooking.product_name}</DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Продавец:</DetailLabel>
              <DetailValue>{selectedBooking.seller_name}</DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Дата начала:</DetailLabel>
              <DetailValue>
                {new Date(selectedBooking.start_date).toLocaleDateString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })}
              </DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Дата окончания:</DetailLabel>
              <DetailValue>
                {new Date(selectedBooking.end_date).toLocaleDateString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric'
                })}
              </DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Количество дней:</DetailLabel>
              <DetailValue>{selectedBooking.total_days} дней</DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Статус:</DetailLabel>
              <DetailValue>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  background: getStatusColor(selectedBooking.status),
                  color: 'white'
                }}>
                  {getStatusText(selectedBooking.status)}
                </span>
              </DetailValue>
            </DetailRow>
            
            {/* Информация о соглашениях */}
            <DetailRow>
              <DetailLabel>Договор аренды:</DetailLabel>
              <DetailValue>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>Клиент:</span>
                    {selectedBooking.client_agreement_accepted ? (
                      <span style={{ color: '#28a745', fontWeight: 'bold' }}>
                        ✅ Подписан {selectedBooking.client_agreement_accepted_at && 
                          new Date(selectedBooking.client_agreement_accepted_at).toLocaleDateString('ru-RU')
                        }
                      </span>
                    ) : (
                      <span style={{ color: '#ffc107' }}>⏳ Ожидает подписи</span>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>Продавец:</span>
                    {selectedBooking.seller_agreement_accepted ? (
                      <span style={{ color: '#28a745', fontWeight: 'bold' }}>
                        ✅ Подписан {selectedBooking.seller_agreement_accepted_at && 
                          new Date(selectedBooking.seller_agreement_accepted_at).toLocaleDateString('ru-RU')
                        }
                      </span>
                    ) : (
                      <span style={{ color: '#6c757d' }}>⏳ Ожидает подписи клиента</span>
                    )}
                  </div>
                  
                  {/* Кнопки для работы с договором */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <button
                      onClick={() => openContractModal(selectedBooking, 'view')}
                      style={{
                        background: '#17a2b8',
                        color: 'white',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      📋 Просмотреть договор
                    </button>
                    
                    {selectedBooking.client_agreement_accepted && selectedBooking.seller_agreement_accepted && (
                      <button
                        onClick={() => handleDownloadContract(selectedBooking.id)}
                        style={{
                          background: '#28a745',
                          color: 'white',
                          border: 'none',
                          padding: '6px 12px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        📄 Скачать PDF
                      </button>
                    )}
                  </div>
                </div>
              </DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Сумма за день:</DetailLabel>
              <DetailValue>₽{selectedBooking.price_per_day}</DetailValue>
            </DetailRow>
            
            <DetailRow>
              <DetailLabel>Общая сумма:</DetailLabel>
              <DetailValue>
                <strong style={{ fontSize: '18px', color: '#e74c3c' }}>
                  ₽{selectedBooking.total_amount}
                </strong>
              </DetailValue>
            </DetailRow>
            
            {selectedBooking.deposit_amount && (
              <DetailRow>
                <DetailLabel>Депозит:</DetailLabel>
                <DetailValue>₽{selectedBooking.deposit_amount}</DetailValue>
              </DetailRow>
            )}
            
            {selectedBooking.pickup_notes && (
              <DetailRow>
                <DetailLabel>Примечания к получению:</DetailLabel>
                <DetailValue>{selectedBooking.pickup_notes}</DetailValue>
              </DetailRow>
            )}
            
            <DetailRow>
              <DetailLabel>Дата создания:</DetailLabel>
              <DetailValue>
                {new Date(selectedBooking.created_at).toLocaleDateString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </DetailValue>
            </DetailRow>
            
            {selectedBooking.confirmed_at && (
              <DetailRow>
                <DetailLabel>Дата подтверждения:</DetailLabel>
                <DetailValue>
                  {new Date(selectedBooking.confirmed_at).toLocaleDateString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </DetailValue>
              </DetailRow>
            )}
            
            {selectedBooking.cancelled_at && (
              <DetailRow>
                <DetailLabel>Дата отмены:</DetailLabel>
                <DetailValue>
                  {new Date(selectedBooking.cancelled_at).toLocaleDateString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </DetailValue>
              </DetailRow>
            )}
            
            {selectedBooking.cancel_reason && (
              <DetailRow>
                <DetailLabel>Причина отмены:</DetailLabel>
                <DetailValue style={{ color: '#dc3545' }}>{selectedBooking.cancel_reason}</DetailValue>
              </DetailRow>
            )}
          </div>
          
          {/* Жизненный цикл заказа */}
          <BookingLifecycle booking={selectedBooking} userRole="client" />
        </ModalContent>
      </ModalOverlay>
    );
  };

  const renderContent = () => {
    // Проверка аутентификации
    if (!user) {
      return (
        <ContentArea>
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <h2>Доступ запрещен</h2>
            <p>Необходимо войти в систему для доступа к личному кабинету.</p>
            <button
              onClick={() => window.location.href = '/login'}
              style={{
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '6px',
                cursor: 'pointer',
                marginTop: '1rem'
              }}
            >
              Войти в систему
            </button>
          </div>
        </ContentArea>
      );
    }

    switch (activeMenu) {
      case 'stats':
        return renderStats();
      case 'bookings':
        return renderBookings();
      case 'favorites':
        return renderFavorites();
      default:
        return <EmptyState>Выберите раздел в меню</EmptyState>;
    }
  };

  return (
    <DashboardContainer>
      <Header>
        <Title>Личный кабинет клиента</Title>
      </Header>
      
      <MenuContainer>
        <MenuButton 
          active={activeMenu === 'stats'} 
          onClick={() => setActiveMenu('stats')}
        >
          📊 Статистика
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'bookings'} 
          onClick={() => setActiveMenu('bookings')}
        >
          📋 Мои бронирования
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'favorites'} 
          onClick={() => setActiveMenu('favorites')}
        >
          ❤️ Избранное
        </MenuButton>
      </MenuContainer>
      
      <ContentArea>
        {renderContent()}
      </ContentArea>
      
      {renderDetailsModal()}
      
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
        userRole="client"
        loading={loading}
      />

      {/* Уведомление о необходимости оставить отзыв */}
      <ReviewNotification onShowReviews={scrollToReviews} />
    </DashboardContainer>
  );
};

export default ClientDashboard; 