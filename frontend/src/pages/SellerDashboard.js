import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sellerAPI, bookingsAPI, clientAPI, reviewsAPI, sellersAPI, promotionsAPI } from '../utils/api';
import { apiUtils } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { getProductImageUrl } from '../utils/imageUtils';
import AddProductModal from '../components/AddProductModal';
import EditProductModal from '../components/EditProductModal';
import ModerationNotification from '../components/ModerationNotification';
import ContractModal from '../components/ContractModal';
import RequiredReviewsSection from '../components/RequiredReviewsSection';
import ReviewModal from '../components/ReviewModal';
import ReviewNotification from '../components/ReviewNotification';
import StoreViewsStats from '../components/StoreViewsStats';
import ProductViewsCell from '../components/ProductViewsCell';
import BookingDetailsModal from '../components/BookingDetailsModal';
import ProductImageManagerModal from '../components/ProductImageManagerModal';
import SellerSettingsContent from '../components/SellerSettingsContent';
import ProfileCompletionWidget from '../components/ProfileCompletionWidget';
import SellerProfile from '../components/SellerProfile';
import StatisticsChart from '../components/StatisticsChart';
import BookingUpdatesBadge from '../components/BookingUpdatesBadge';
import RequiredReviewsBadge from '../components/RequiredReviewsBadge';
import { generateContractPDF } from '../utils/pdfGenerator';
import { useNavigate } from 'react-router-dom';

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
  width: 100%;
  overflow-x: auto;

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
  font-size: 1rem;
  opacity: 0.9;
`;

const Table = styled.table`
  width: 100%;
  min-width: ${props => props.expanded ? '1200px' : '800px'};
  border-collapse: collapse;
  margin-top: 20px;
  table-layout: fixed;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
`;

const Th = styled.th`
  background: #2c3e50;
  padding: 1.25rem 1rem;
  text-align: left;
  font-weight: 700;
  color: white;
  font-size: 1rem;

  @media (max-width: 768px) {
    padding: 1rem 0.75rem;
    font-size: 0.9rem;
  }
  
  &.actions {
    width: 180px;
    text-align: center;
  }
  
  &.title {
    width: ${props => props.expanded ? '250px' : '350px'};
  }
  
  &.category {
    width: 120px;
  }
  
  &.photos {
    width: 100px;
    text-align: center;
  }
  
  &.price {
    width: ${props => props.expanded ? '120px' : '150px'};
  }
  
  &.status {
    width: ${props => props.expanded ? '120px' : '140px'};
  }
  
  &.store {
    width: ${props => props.expanded ? '100px' : '120px'};
    text-align: center;
  }
  
  &.views {
    width: 100px;
    text-align: center;
  }
  
  &.bookings {
    width: 100px;
    text-align: center;
  }
`;

const Td = styled.td`
  padding: 15px;
  border-bottom: 1px solid #f1f3f4;
  border-right: 1px solid #f1f3f4;
  color: #6c757d;
  word-wrap: break-word;
  
  &:last-child {
    border-right: none;
  }
  
  tr:hover & {
    background-color: var(--bg-secondary);
  }
  
  &.actions {
    width: 180px;
    padding: 10px;
    text-align: center;
  }
  
  &.title {
    width: ${props => props.expanded ? '250px' : '350px'};
  }
  
  &.category {
    width: 120px;
  }
  
  &.photos {
    width: 100px;
    text-align: center;
  }
  
  &.price {
    width: ${props => props.expanded ? '120px' : '150px'};
  }
  
  &.status {
    width: ${props => props.expanded ? '120px' : '140px'};
  }
  
  &.store {
    width: ${props => props.expanded ? '100px' : '120px'};
    text-align: center;
  }
  
  &.views {
    width: 100px;
    text-align: center;
  }
  
  &.bookings {
    width: 100px;
    text-align: center;
  }
`;

const SubTabsContainer = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  border-bottom: 1px solid #dee2e6;
  padding-bottom: 10px;
`;

const SubTabButton = styled.button`
  padding: 8px 16px;
  background: ${props => props.active ? '#007bff' : 'transparent'};
  color: ${props => props.active ? 'white' : '#495057'};
  border: 1px solid ${props => props.active ? '#007bff' : '#dee2e6'};
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: ${props => props.active ? '600' : '500'};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.active ? '#0056b3' : 'var(--bg-secondary)'};
    border-color: ${props => props.active ? '#0056b3' : '#adb5bd'};
  }
`;

const ActionButton = styled.button`
  padding: 0.5rem 0.75rem;
  margin: 0;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 500;
  transition: all 0.2s ease;
  white-space: nowrap;
  min-height: 32px;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  }
  
  &.edit {
    background: #3498db;
    color: white;
  }
  
  &.delete {
    background: #e74c3c;
    color: white;
  }
  
  &.add {
    background: #27ae60;
    color: white;
  }

  @media (max-width: 768px) {
    font-size: 0.7rem;
    padding: 0.375rem 0.5rem;
  }
`;

const ProductTitleLink = styled.div`
  font-weight: bold;
  margin-bottom: 8px;
  color: #2563eb;
  cursor: pointer;
  transition: all 0.2s ease;
  text-decoration: none;
  
  &:hover {
    color: #1d4ed8;
    text-decoration: underline;
  }
  
  &:active {
    color: #1e40af;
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
  gap: 4px;
  margin-bottom: 8px;
  flex-wrap: wrap;
  justify-content: center;
`;

const ProductImage = styled.img`
  width: 32px;
  height: 32px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s ease;

  &:hover {
    border-color: #007bff;
    transform: scale(1.1);
    box-shadow: 0 2px 8px rgba(0, 123, 255, 0.3);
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
  margin-bottom: 5px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled.label`
  display: block;
  margin-bottom: 10px;
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Input = styled.input`
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #dee2e6;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: var(--bg-secondary);
  
  &:focus {
    outline: none;
    border-color: #27ae60;
    background: white;
    box-shadow: 0 0 0 3px rgba(39, 174, 96, 0.1);
  }
  
  &:hover {
    border-color: #adb5bd;
    background: white;
  }
  
  &::placeholder {
    color: #adb5bd;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 14px 16px;
  border: 2px solid #dee2e6;
  border-radius: 10px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: all 0.3s ease;
  background: var(--bg-secondary);
  
  &:focus {
    outline: none;
    border-color: #27ae60;
    background: white;
    box-shadow: 0 0 0 3px rgba(39, 174, 96, 0.1);
  }
  
  &:hover {
    border-color: #adb5bd;
    background: white;
  }
  
  &::placeholder {
    color: #adb5bd;
  }
`;

const SubmitButton = styled.button`
  padding: 16px 32px;
  background: #2c3e50;
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(44, 62, 80, 0.2);
  
  &:hover {
    background: #34495e;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(44, 62, 80, 0.3);
  }
  
  &:disabled {
    background: #95a5a6;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 60px 20px;
  color: #6c757d;
`;

const SectionTitle = styled.h3`
  color: #2c3e50;
  font-size: 1.4rem;
  font-weight: 600;
  margin: 40px 0 25px 0;
  padding: 15px 20px;
  background: #2c3e50;
  border-radius: 8px;
  border-left: 4px solid #27ae60;
  
  &:first-of-type {
    margin-top: 0;
  }
`;

const ProfileSection = styled.div`
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 25px;
  margin-bottom: 30px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: box-shadow 0.3s ease;
  }
`;

const ProfileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
`;

const ProfileHeader = styled.div`
  text-align: center;
  margin-bottom: 40px;
  padding: 30px;
  background: #2c3e50;
  color: white;
  border-radius: 12px;
  
  h2 {
    margin: 0;
    font-size: 2.2rem;
    font-weight: 700;
    margin-bottom: 10px;
  }
  
  p {
    margin: 0;
    font-size: 1.1rem;
    opacity: 0.9;
  }
`;

const SaveButtonContainer = styled.div`
  text-align: center;
  margin-top: 40px;
  padding: 20px;
  background: var(--bg-secondary);
  border-radius: 12px;
  border: 2px dashed #dee2e6;
`;

const SellerDashboard = () => {
  const { user } = useAuth();
  const bookingBadgeRef = React.useRef();
  const reviewBadgeRef = React.useRef();
  const [activeMenu, setActiveMenu] = useState('stats');
  const [activeBookingTab, setActiveBookingTab] = useState('active');
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [promoLoading, setPromoLoading] = useState(false);
  const [isCreatePromoOpen, setIsCreatePromoOpen] = useState(false);
  const [promoForm, setPromoForm] = useState({ title: '', description: '', price: '', starts_at: '', ends_at: '', product_ids: [], cover: null });
  const [profile, setProfile] = useState({});
  const [chartData, setChartData] = useState({
    monthlyStats: [],
    dailyViewsStats: [],
    storeViewsStats: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    store_name: '',
    bio: '',
    city: '',
    address: '',
    company_inn: '',
    company_name: '',
    company_address: '',
    company_phone: '',
    company_email: '',
    company_website: '',
    company_description: '',
    company_registration_date: '',
    company_legal_form: '',
    company_ogrn: '',
    company_kpp: '',
    company_bank_name: '',
    company_bank_account: '',
    company_bank_bik: '',
    company_bank_correspondent_account: ''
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
  
  // Состояния для управления изображениями
  const [imageManagerModal, setImageManagerModal] = useState({
    isOpen: false,
    productId: null,
    productTitle: ''
  });

  // Состояние для расширенных столбцов
  const [showExpandedColumns, setShowExpandedColumns] = useState(false);
  const [contractModalMode, setContractModalMode] = useState('seller');
  
  // Состояние для модального окна изображений
  const [imageModal, setImageModal] = useState({ show: false, images: [], currentIndex: 0, productId: null });
  
  // Состояния для системы отзывов
  const [reviewModal, setReviewModal] = useState({
    isOpen: false,
    booking: null
  });

  // Состояния для модального окна деталей бронирования
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Данные заполнения профиля
  const [profileCompletion, setProfileCompletion] = useState({
    totalProgress: 0,
    sections: [],
    isComplete: false,
    nextSteps: []
  });
  const [profileData, setProfileData] = useState({});
  const [initialSettingsTab, setInitialSettingsTab] = useState(null);
  
  const navigate = useNavigate();

  // Функция для перехода на страницу товара
  const handleProductClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  // Загрузка данных профиля при первой загрузке
  useEffect(() => {
    loadProfileCompletion();
  }, []);
  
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
        
        // Обрабатываем данные для графиков
        console.log('📊 Полный ответ API:', response.data);
        console.log('📊 Структура ответа API:', Object.keys(response.data));
        
        const monthlyStats = response.data.monthlyStats || [];
        const dailyViewsStats = response.data.dailyViewsStats || [];
        const storeViewsStats = response.data.storeViewsStats || [];
        
        console.log('📈 Monthly stats (length:', monthlyStats.length, '):', monthlyStats);
        console.log('👁️ Daily views (length:', dailyViewsStats.length, '):', dailyViewsStats);
        console.log('🏪 Store views (length:', storeViewsStats.length, '):', storeViewsStats);
        
        setChartData({
          monthlyStats,
          dailyViewsStats,
          storeViewsStats
        });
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
      console.log('🔄 Загружаем товары продавца в dashboard...');
      console.log('👤 ID продавца:', user?.id);
      console.log('🔑 Токен присутствует:', !!localStorage.getItem('token'));
      
      // Загружаем все товары без пагинации
      const response = await sellerAPI.getProducts({ limit: 1000 });
      console.log('📡 Ответ API товаров в dashboard:', response.data);
      
      if (response.data.success) {
        setProducts(response.data.products);
        console.log('✅ Установлено товаров в dashboard:', response.data.products.length);
        
        // Дополнительная диагностика
        if (response.data.products.length === 0) {
          console.log('⚠️ Товары не найдены. Проверяем возможные причины:');
          console.log('   - Статус пользователя:', user?.status);
          console.log('   - Роль пользователя:', user?.role);
          console.log('   - Email пользователя:', user?.email);
        }
      } else {
        console.error('❌ API вернул ошибку в dashboard:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки товаров в dashboard:', error);
      console.error('❌ Детали ошибки:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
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
          phone: response.data.profile.phone || '',
          store_name: response.data.profile.store_name || '',
          bio: response.data.profile.bio || '',
          city: response.data.profile.city || '',
          address: response.data.profile.address || '',
          company_inn: response.data.profile.company_inn || '',
          company_name: response.data.profile.company_name || '',
          company_address: response.data.profile.company_address || '',
          company_phone: response.data.profile.company_phone || '',
          company_email: response.data.profile.company_email || '',
          company_website: response.data.profile.company_website || '',
          company_description: response.data.profile.company_description || '',
          company_registration_date: response.data.profile.company_registration_date || '',
          company_legal_form: response.data.profile.company_legal_form || '',
          company_ogrn: response.data.profile.company_ogrn || '',
          company_kpp: response.data.profile.company_kpp || '',
          company_bank_name: response.data.profile.company_bank_name || '',
          company_bank_account: response.data.profile.company_bank_account || '',
          company_bank_bik: response.data.profile.company_bank_bik || '',
          company_bank_correspondent_account: response.data.profile.company_bank_correspondent_account || ''
        });
      }
    } catch (error) {
      setError(apiUtils.handleError(error).message);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка данных заполнения профиля
  const loadProfileCompletion = async () => {
    try {
      const profileCompletionRes = await sellersAPI.getProfileCompletion();
      if (profileCompletionRes.data?.success) {
        setProfileCompletion(profileCompletionRes.data.completion);
        setProfileData(profileCompletionRes.data.profileData);
      }
    } catch (error) {
      console.error('Ошибка загрузки данных профиля:', error);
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
      case 'promotions':
        if (products.length === 0) loadProducts();
        (async () => {
          try {
            setPromoLoading(true);
            const res = await promotionsAPI.getSellerPromotions();
            if (res.data.success) setPromotions(res.data.promotions || []);
          } catch (e) {
            setError(apiUtils.handleError(e).message);
          } finally {
            setPromoLoading(false);
          }
        })();
        break;
      case 'profile':
        loadProfile();
        break;
      case 'bookings':
        loadBookings();
        // Помечаем уведомления о бронированиях как прочитанные
        if (bookingBadgeRef.current?.markAsRead) {
          bookingBadgeRef.current.markAsRead();
        }
        break;
      case 'reviews':
        // Помечаем уведомления об отзывах как просмотренные
        if (reviewBadgeRef.current?.markAsViewed) {
          reviewBadgeRef.current.markAsViewed();
        }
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
    // Находим актуальную версию товара из списка
    const currentProduct = products.find(p => p.id === product.id) || product;
    console.log('🔄 Открытие редактирования товара:', {
      originalProduct: product,
      currentProduct: currentProduct,
      isUpdated: currentProduct !== product
    });
    setSelectedProduct(currentProduct);
    setIsEditProductModalOpen(true);
  };

  const handleCloseEditProductModal = () => {
    setIsEditProductModalOpen(false);
    setSelectedProduct(null);
  };

  const handleProductUpdated = (updatedProduct) => {
    console.log('✅ Обновление товара в списке:', updatedProduct);
    
    // Обновляем товар в списке
    setProducts(prev => prev.map(p => 
      p.id === updatedProduct.id ? updatedProduct : p
    ));
    
    // Обновляем selectedProduct, если он соответствует обновленному товару
    if (selectedProduct && selectedProduct.id === updatedProduct.id) {
      console.log('🔄 Обновление selectedProduct актуальными данными');
      setSelectedProduct(updatedProduct);
    }
    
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

  // Функции для управления изображениями товаров
  const openImageManagerModal = (product) => {
    setImageManagerModal({
      isOpen: true,
      productId: product.id,
      productTitle: product.title
    });
  };

  const closeImageManagerModal = () => {
    setImageManagerModal({
      isOpen: false,
      productId: null,
      productTitle: ''
    });
  };

  const handleImagesUpdated = () => {
    // Перезагружаем список товаров при изменении изображений
    loadProducts();
  };

  // Функция для переключения расширенных столбцов
  const toggleExpandedColumns = () => {
    setShowExpandedColumns(!showExpandedColumns);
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
  const handleStatusChange = async (bookingId, newStatus, additionalData = {}) => {
    try {
      console.log('🔄 Изменяем статус бронирования:', { 
        bookingId, 
        newStatus, 
        additionalData,
        hasRejectionReason: additionalData.rejection_reason,
        rejectionReasonValue: additionalData.rejection_reason
      });
      
      // Если выбран статус "cancelled", используем специальный API для отмены
      if (newStatus === 'cancelled') {
        console.log('🚫 Статус "cancelled" выбран, отменяем бронирование...');
        
        const reason = prompt('Укажите причину отмены:');
        if (!reason) return;
        
        const response = await sellerAPI.cancelBooking(bookingId, reason);
        
        if (response.data.success) {
          await loadBookings();
          setError('');
          alert('Бронирование успешно отменено');
        } else {
          setError(response.data.error || 'Ошибка отмены бронирования');
        }
        return;
      }
      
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
      
      // Если выбран статус "rejected", проверяем наличие причины отклонения
      if (newStatus === 'rejected') {
        console.log('🚫 Статус "rejected" выбран, проверяем данные отклонения...');
        
        if (!additionalData.rejection_reason) {
          console.error('❌ Причина отклонения не указана в additionalData');
          setError('Причина отклонения не указана');
          return;
        }
        
        console.log('✅ Причина отклонения найдена:', additionalData.rejection_reason);
      }
      
      // Для других статусов выполняем обычное обновление
      setBookingsLoading(true);
      
      console.log('🚀 Обновляем статус бронирования...');
      
      // Формируем данные для отправки
      const updateData = { 
        status: newStatus,
        ...additionalData
      };
      
      console.log('📤 Данные для отправки в API:', updateData);
      console.log('📤 Структура additionalData:', additionalData);
      
      const statusResponse = await sellerAPI.updateBookingStatus(bookingId, updateData);
      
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
      'payment_pending': 'Ожидает подтверждения оплаты',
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
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedBooking(null);
  };

  // Функция фильтрации бронирований
  const filterBookingsByTab = (bookings) => {
    switch (activeBookingTab) {
      case 'active':
        return bookings.filter(booking => 
          ['pending', 'confirmed', 'in_progress'].includes(booking.status)
        );
      case 'completed':
        return bookings.filter(booking => 
          ['completed', 'cancelled'].includes(booking.status)
        );
      default:
        return bookings;
    }
  };

  const renderStats = () => (
    <div>
      <h2>Моя статистика</h2>
      {loading ? (
        <div>Загрузка статистики...</div>
      ) : error ? (
        <div style={{ color: 'red' }}>Ошибка: {error}</div>
      ) : (
        <>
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
          
          {/* Графики статистики */}
          <div style={{ marginTop: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
              <StatisticsChart
                title="Просмотры товаров"
                data={chartData.dailyViewsStats}
                dataKey="total_views"
                dateKey="date"
                color="#667eea"
              />
              <StatisticsChart
                title="Количество заказов"
                data={chartData.monthlyStats}
                dataKey="orders"
                dateKey="month"
                color="#f093fb"
              />
              <StatisticsChart
                title="Доход"
                data={chartData.monthlyStats}
                dataKey="revenue"
                dateKey="month"
                color="#4facfe"
              />
              <StatisticsChart
                title="Просмотры магазина"
                data={chartData.storeViewsStats}
                dataKey="total_views"
                dateKey="date"
                color="#43e97b"
              />
            </div>
          </div>
        </>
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
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <ActionButton 
            onClick={toggleExpandedColumns}
            style={{
              background: showExpandedColumns 
                ? '#17a2b8' 
                : '#6c757d',
              color: 'white',
              fontSize: '0.85rem',
              padding: '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {showExpandedColumns ? '📊 Скрыть столбцы' : '📈 Показать все столбцы'}
          </ActionButton>
          <ActionButton className="add" onClick={handleAddProduct}>+ Добавить товар</ActionButton>
        </div>
      </div>
              <Table expanded={showExpandedColumns}>
          <thead>
            <tr>
              <Th className="title" expanded={showExpandedColumns}>Название</Th>
              {showExpandedColumns && <Th className="category" expanded={showExpandedColumns}>Категория</Th>}
              {showExpandedColumns && <Th className="photos" expanded={showExpandedColumns}>Фотографии</Th>}
              <Th className="price" expanded={showExpandedColumns}>Цена</Th>
              <Th className="status" expanded={showExpandedColumns}>Статус</Th>
              <Th className="store" expanded={showExpandedColumns}>В магазине</Th>
              {showExpandedColumns && <Th className="views">Просмотры</Th>}
              {showExpandedColumns && <Th className="bookings">Бронирования</Th>}
              <Th className="actions">Действия</Th>
            </tr>
          </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <Td colSpan={showExpandedColumns ? "9" : "5"} style={{ textAlign: 'center', padding: '40px' }}>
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
                <Td className="title" expanded={showExpandedColumns}>
                  <div>
                    <ProductTitleLink onClick={() => handleProductClick(product.id)}>
                      {product.title}
                    </ProductTitleLink>
                    {!showExpandedColumns && product.images && product.images.length > 0 && (
                      <ProductImages>
                         {product.images.slice(0, 3).map((image, index) => (
                          <ProductImage
                            key={image.id}
                             src={getProductImageUrl(image.image_url)}
                            alt={`Фото ${index + 1}`}
                            onClick={() => openImageModal(product.images, product.id)}
                          />
                        ))}
                        {product.images.length > 3 && (
                          <div style={{
                            width: '40px',
                            height: '40px',
                            background: '#8f9fa',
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
                {showExpandedColumns && <Td className="category" expanded={showExpandedColumns}>{product.category_name || 'Не указана'}</Td>}
                {showExpandedColumns && (
                  <Td className="photos" expanded={showExpandedColumns}>
                    {product.images && product.images.length > 0 ? (
                      <ProductImages>
                         {product.images.slice(0, 3).map((image, index) => (
                          <ProductImage
                            key={image.id}
                             src={getProductImageUrl(image.image_url)}
                            alt={`Фото ${index + 1}`}
                            onClick={() => openImageModal(product.images, product.id)}
                          />
                        ))}
                        {product.images.length > 3 && (
                          <div style={{
                            width: '32px',
                            height: '32px',
                            background: '#f8f9fa',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '10px',
                            color: '#6c757d',
                            cursor: 'pointer',
                            border: '1px solid #e9ecef'
                          }} onClick={() => openImageModal(product.images)}>
                            +{product.images.length - 3}
                          </div>
                        )}
                      </ProductImages>
                    ) : (
                      <div style={{ color: '#adb5bd', fontSize: '0.85rem', textAlign: 'center' }}>
                        Нет фото
                      </div>
                    )}
                  </Td>
                )}
                <Td className="price" expanded={showExpandedColumns}>{product.price_per_day ? `${product.price_per_day} ₽/день` : 'Не указана'}</Td>
                <Td className="status" expanded={showExpandedColumns}>
                                     <StatusBadge className={product.status}>
                     {product.status === 'active' ? 'Активен' : 
                      product.status === 'moderation' ? 'На модерации' : 
                      product.status === 'draft' ? 'Черновик' : 
                      product.status === 'inactive' ? 'Неактивен' : 'Неизвестно'}
                   </StatusBadge>
                </Td>
                <Td className="store" expanded={showExpandedColumns}>
                  <VisibilityToggle
                    isVisible={product.show_in_store !== false}
                    onClick={() => handleToggleStoreVisibility(product.id, product.show_in_store !== false)}
                    disabled={product.status !== 'active'}
                  >
                    {product.show_in_store !== false ? 'Виден' : 'Скрыт'}
                  </VisibilityToggle>
                </Td>
                {showExpandedColumns && (
                  <Td className="views">
                    <ProductViewsCell 
                      productId={product.id} 
                      initialViews={product.views_count || 0} 
                    />
                  </Td>
                )}
                {showExpandedColumns && <Td className="bookings">{product.total_bookings || 0}/{product.active_bookings || 0}</Td>}
                                 <Td className="actions">
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                     <ActionButton 
                       className="edit" 
                       onClick={() => handleEditProduct(product)}
                       style={{ 
                         fontSize: '0.8rem', 
                         padding: '6px 8px',
                         borderRadius: '6px',
                         display: 'flex',
                         alignItems: 'center',
                         justifyContent: 'center',
                         gap: '4px'
                       }}
                     >
                       ✏️ Редактировать
                     </ActionButton>
                     
                     <ActionButton 
                       onClick={() => openImageManagerModal(product)}
                       style={{ 
                         fontSize: '0.8rem', 
                         padding: '6px 8px',
                         borderRadius: '6px',
                         background: '#3498db',
                         color: 'white',
                         border: 'none',
                         display: 'flex',
                         alignItems: 'center',
                         justifyContent: 'center',
                         gap: '4px'
                       }}
                     >
                       📷 Фото
                     </ActionButton>
                     
                     {product.status === 'inactive' ? (
                       <ActionButton 
                         className="add" 
                         onClick={() => handleRestoreProduct(product.id)}
                         style={{ 
                           fontSize: '0.8rem', 
                           padding: '6px 8px',
                           borderRadius: '6px',
                           display: 'flex',
                           alignItems: 'center',
                           justifyContent: 'center',
                           gap: '4px'
                         }}
                       >
                         🔄 Восстановить
                       </ActionButton>
                     ) : (
                       <ActionButton 
                         className="delete" 
                         onClick={() => handleArchiveProduct(product.id)}
                         style={{ 
                           fontSize: '0.8rem', 
                           padding: '6px 8px',
                           borderRadius: '6px',
                           display: 'flex',
                           alignItems: 'center',
                           justifyContent: 'center',
                           gap: '4px'
                         }}
                       >
                         🗂️ Архивировать
                       </ActionButton>
                     )}
                   </div>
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
                <ActionButton className="edit">Статус</ActionButton>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );

  const renderBookings = () => {
    const filteredBookings = filterBookingsByTab(bookings);
    
    return (
      <div>
        <h2>Бронирования</h2>
        
        {/* Подвкладки */}
        <SubTabsContainer>
          <SubTabButton 
            active={activeBookingTab === 'active'} 
            onClick={() => setActiveBookingTab('active')}
          >
            📅 Активные
          </SubTabButton>
          <SubTabButton 
            active={activeBookingTab === 'completed'} 
            onClick={() => setActiveBookingTab('completed')}
          >
            ✅ Завершенные
          </SubTabButton>
        </SubTabsContainer>

        {bookingsLoading ? (
          <div>Загрузка бронирований...</div>
        ) : filteredBookings.length === 0 ? (
          <EmptyState>
            <div>
              {activeBookingTab === 'active' 
                ? 'У вас пока нет активных бронирований' 
                : 'У вас пока нет завершенных бронирований'
              }
            </div>
            <div style={{ marginTop: '10px', fontSize: '0.9rem', color: '#6c757d' }}>
              {activeBookingTab === 'active'
                ? 'Активные бронирования будут отображаться здесь'
                : 'Завершенные и отмененные бронирования будут отображаться здесь'
              }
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
              <Th>Статус</Th>
              <Th>Договор</Th>
              <Th>Действия</Th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map(booking => (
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
                      onClick={() => handleViewDetails(booking)}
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
                      👁️ Детали заказа
                    </button>
                    
                    {/* Статус согласий */}
                    <div style={{ fontSize: '10px', color: '#6c757d' }}>
                      {(() => {
                        // Проверяем все источники данных о подписи клиента
                        const clientSigned = booking.client_agreement_accepted === true || 
                                             booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                             booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
                        
                        return clientSigned ? (
                          <span style={{ color: '#28a745' }}>✅ Клиент подписал</span>
                        ) : (
                          <span style={{ color: '#ffc107' }}>⏳ Ожидает подписи клиента</span>
                        );
                      })()}
                    </div>
                    
                    <div style={{ fontSize: '10px', color: '#6c757d' }}>
                      {(() => {
                        // Проверяем все источники данных о подписи продавца
                        const sellerSigned = booking.seller_agreement_accepted === true || 
                                             booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                             booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
                        
                        return sellerSigned ? (
                          <span style={{ color: '#28a745' }}>✅ Вы подписали</span>
                        ) : (
                          <span style={{ color: '#ffc107' }}>⏳ Ожидает вашей подписи</span>
                        );
                      })()}
                    </div>
                    
                    {/* Кнопка скачивания PDF */}
                    {(() => {
                      // Проверяем все источники данных о подписи (как в статусах выше)
                      const clientSigned = booking.client_agreement_accepted === true || 
                                         booking.client_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН' ||
                                         booking.seller_contract_data?.['Согласие_клиента'] === 'СОГЛАСЕН';
                      
                      const sellerSigned = booking.seller_agreement_accepted === true || 
                                         booking.seller_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН' ||
                                         booking.client_contract_data?.['Согласие_продавца'] === 'СОГЛАСЕН';
                      
                      return clientSigned && sellerSigned && (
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
                      );
                    })()}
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
  };

  const renderReviews = () => (
    <div>
      <h2>Необходимые отзывы</h2>
      <RequiredReviewsSection userRole="seller" data-section="reviews" />
    </div>
  );

  const renderProfile = () => <SellerProfile />;

  const renderSettings = () => {
    return (
      <SellerSettingsContent 
        initialTab={initialSettingsTab}
        onTabChange={() => setInitialSettingsTab(null)} // Сброс после первого использования
      />
    );
  };

  const renderContent = () => {
    switch (activeMenu) {
      case 'stats':
        return renderStats();
      case 'products':
        return renderProducts();
      case 'orders':
        return renderOrders();
      case 'promotions':
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>Акции</h2>
              <ActionButton className="add" onClick={() => setIsCreatePromoOpen(true)}>+ Создать акцию</ActionButton>
            </div>
            {promoLoading ? (
              <div>Загрузка…</div>
            ) : promotions.length === 0 ? (
              <EmptyState>У вас пока нет акций</EmptyState>
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>Обложка</Th>
                    <Th>Название</Th>
                    <Th>Цена</Th>
                    <Th>Статус</Th>
                    <Th>Период</Th>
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
                      <Td>{p.price} ₽</Td>
                      <Td>{p.status}</Td>
                      <Td>{p.starts_at ? new Date(p.starts_at).toLocaleDateString('ru-RU') : '—'}{p.ends_at ? ` — ${new Date(p.ends_at).toLocaleDateString('ru-RU')}` : ''}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        );
      case 'bookings':
        return renderBookings();
      case 'reviews':
        return renderReviews();
      case 'profile':
        return renderProfile();
      case 'settings':
        return renderSettings();
      default:
        return <EmptyState>Выберите раздел в меню</EmptyState>;
    }
  };

  return (
    <DashboardContainer>
      <Header>
        <Title>Панель продавца</Title>
      </Header>

      {/* Виджет заполнения профиля */}
      <ProfileCompletionWidget
        onTabChange={(tabId) => {
          if (tabId === 'general') {
            // Для "Основная информация" переходим на вкладку "Профиль"
            setActiveMenu('profile');
          } else {
            // Для остальных секций переходим в настройки
            setInitialSettingsTab(tabId);
            setActiveMenu('settings');
          }
        }}
        profileData={profileData}
        activeTab={activeMenu === 'settings' ? 'general' : null}
      />
      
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
        <BookingUpdatesBadge ref={bookingBadgeRef} userRole="seller">
          <MenuButton 
            active={activeMenu === 'bookings'} 
            onClick={() => setActiveMenu('bookings')}
          >
            📅 Бронирования
          </MenuButton>
        </BookingUpdatesBadge>
        <MenuButton 
          active={activeMenu === 'orders'} 
          onClick={() => setActiveMenu('orders')}
        >
          📋 Заказы
        </MenuButton>
        <RequiredReviewsBadge ref={reviewBadgeRef} userRole="seller">
          <MenuButton 
            active={activeMenu === 'reviews'} 
            onClick={() => setActiveMenu('reviews')}
          >
            📝 Необходимые отзывы
          </MenuButton>
        </RequiredReviewsBadge>
        <MenuButton 
          active={activeMenu === 'profile'} 
          onClick={() => setActiveMenu('profile')}
        >
          👤 Профиль
        </MenuButton>
        <MenuButton 
          onClick={() => navigate(`/seller/${user?.id}`)}
        >
          🏪 Мой магазин
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'settings'} 
          onClick={() => setActiveMenu('settings')}
        >
          ⚙️ Редактор магазина
        </MenuButton>
        <MenuButton 
          active={activeMenu === 'promotions'} 
          onClick={() => setActiveMenu('promotions')}
        >
          🎉 Акции
        </MenuButton>
      </MenuContainer>
      
      <ContentArea>
        {loading && <div>Загрузка...</div>}
        {error && <div style={{ color: 'red', marginBottom: '20px' }}>{error}</div>}
        {renderContent()}
      </ContentArea>

      {/* Модалка создания акции */}
      {isCreatePromoOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setIsCreatePromoOpen(false)}>
          <div style={{ background: 'white', padding: 24, borderRadius: 12, width: '95%', maxWidth: 700 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Создать акцию</h3>
            <Form onSubmit={async (e) => {
              e.preventDefault();
              try {
                const fd = new FormData();
                fd.append('title', promoForm.title);
                if (promoForm.description) fd.append('description', promoForm.description);
                fd.append('price', promoForm.price);
                if (promoForm.starts_at) fd.append('starts_at', promoForm.starts_at);
                if (promoForm.ends_at) fd.append('ends_at', promoForm.ends_at);
                fd.append('product_ids', JSON.stringify(promoForm.product_ids));
                if (promoForm.cover) fd.append('cover', promoForm.cover);
                const res = await promotionsAPI.createPromotion(fd);
                if (res.data.success) {
                  setPromotions(prev => [res.data.promotion, ...prev]);
                  setIsCreatePromoOpen(false);
                }
              } catch (e) {
                alert(apiUtils.handleError(e).message || 'Ошибка создания акции');
              }
            }}>
              <FormGroup>
                <Label>Название *</Label>
                <Input name="title" value={promoForm.title} onChange={(e) => setPromoForm(prev => ({ ...prev, title: e.target.value }))} required placeholder="Например, Свадебный пакет" />
              </FormGroup>
              <FormGroup>
                <Label>Описание</Label>
                <TextArea name="description" value={promoForm.description} onChange={(e) => setPromoForm(prev => ({ ...prev, description: e.target.value }))} placeholder="Краткое описание" />
              </FormGroup>
              <FormGroup>
                <Label>Обложка</Label>
                <Input type="file" accept="image/*" onChange={(e) => setPromoForm(prev => ({ ...prev, cover: e.target.files?.[0] || null }))} />
              </FormGroup>
              <FormGroup>
                <Label>Товары (минимум 2) *</Label>
                <select multiple value={promoForm.product_ids} onChange={(e) => setPromoForm(prev => ({ ...prev, product_ids: Array.from(e.target.selectedOptions).map(o => o.value) }))} style={{ minHeight: 120, border: '2px solid #dee2e6', borderRadius: 10, padding: 8 }} required>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.title} — {p.price_per_day ? `${p.price_per_day} ₽/день` : 'без цены'}</option>
                  ))}
                </select>
              </FormGroup>
              <FormGroup>
                <Label>Цена акции (≤ суммы товаров) *</Label>
                <Input name="price" type="number" min="0" step="0.01" value={promoForm.price} onChange={(e) => setPromoForm(prev => ({ ...prev, price: e.target.value }))} required placeholder="0.00" />
              </FormGroup>
              <FormGroup>
                <Label>Срок действия (опционально)</Label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <Input type="date" name="starts_at" value={promoForm.starts_at} onChange={(e) => setPromoForm(prev => ({ ...prev, starts_at: e.target.value }))} />
                  <Input type="date" name="ends_at" value={promoForm.ends_at} onChange={(e) => setPromoForm(prev => ({ ...prev, ends_at: e.target.value }))} />
                </div>
              </FormGroup>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setIsCreatePromoOpen(false)} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid #ddd', background: '#f8f9fa', cursor: 'pointer' }}>Отмена</button>
                <SubmitButton type="submit">Сохранить</SubmitButton>
              </div>
            </Form>
          </div>
        </div>
      )}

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
              src={getProductImageUrl(imageModal.images[imageModal.currentIndex].image_url)}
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

      {/* Модальное окно управления изображениями */}
      <ProductImageManagerModal
        isOpen={imageManagerModal.isOpen}
        onClose={closeImageManagerModal}
        productId={imageManagerModal.productId}
        productTitle={imageManagerModal.productTitle}
        onImagesUpdated={handleImagesUpdated}
      />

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

      {/* Модальное окно деталей бронирования */}
      {showDetailsModal && selectedBooking && (
        <BookingDetailsModal
          isOpen={showDetailsModal}
          onClose={closeDetailsModal}
          booking={selectedBooking}
          onViewContract={(booking) => openContractModal(booking, 'view')}
          onDownloadContract={handleDownloadContract}
          onStatusChange={handleStatusChange}
          userRole="seller"
        />
      )}
    </DashboardContainer>
  );
};

export default SellerDashboard;