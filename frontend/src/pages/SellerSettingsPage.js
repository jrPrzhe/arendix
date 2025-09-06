import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FaSave, FaUpload, FaEye, FaEyeSlash, FaClock, FaImage, FaGripVertical, FaMapMarkerAlt, FaPlus, FaCog, FaList, FaCalendarAlt, FaStore, FaMapPin, FaHome } from 'react-icons/fa';
import { sellersAPI, citiesAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';
import { getBannerUrl } from '../utils/imageUtils';
import ProfileCompletionWidget from '../components/ProfileCompletionWidget';

const SettingsContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const SettingsHeader = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const SettingsTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const SettingsSubtitle = styled.p`
  font-size: 1.1rem;
  color: #6b7280;
`;

// Новые стили для вкладок
const TabContainer = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
`;

const TabNavigation = styled.div`
  display: flex;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
`;

const TabButton = styled.button`
  flex: 1;
  padding: 1rem 1.5rem;
  background: ${props => props.active ? 'white' : 'transparent'};
  border: none;
  border-bottom: 3px solid ${props => props.active ? '#3b82f6' : 'transparent'};
  color: ${props => props.active ? '#3b82f6' : '#64748b'};
  font-weight: ${props => props.active ? '600' : '500'};
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;

  &:hover {
    background: ${props => props.active ? 'white' : '#f1f5f9'};
    color: ${props => props.active ? '#3b82f6' : '#475569'};
  }

  @media (max-width: 768px) {
    flex-direction: column;
    padding: 0.75rem 0.5rem;
    font-size: 0.8rem;
  }
`;

const TabContent = styled.div`
  padding: 2rem;
  display: ${props => props.active ? 'block' : 'none'};
`;

const SettingsSection = styled.div`
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CategoryItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: #f9fafb;
  cursor: grab;
  transition: all 0.2s ease;
  user-select: none;
  
  &:active {
    cursor: grabbing;
  }
  
  &.dragging {
    opacity: 0.5;
    transform: rotate(5deg);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  }
  
  &.drag-over {
    border-color: #3b82f6;
    background: #eff6ff;
  }
`;

const DragHandle = styled.div`
  cursor: grab;
  color: #9ca3af;
  margin-right: 0.75rem;
  display: flex;
  align-items: center;
  
  &:active {
    cursor: grabbing;
  }
  
  &:hover {
    color: #6b7280;
  }
`;

const CategoryInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const CategoryName = styled.span`
  font-weight: 500;
  color: #1f2937;
`;

const CategoryCount = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
  background: #f3f4f6;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
`;

const CategoryActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  background: ${props => props.className === 'visibility' ? (props.isVisible ? '#10b981' : '#6b7280') : '#3b82f6'};
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: ${props => props.className === 'visibility' ? (props.isVisible ? '#059669' : '#4b5563') : '#2563eb'};
    transform: translateY(-1px);
  }
`;

const ScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const ScheduleDay = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  background: #f9fafb;
`;

const DayHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const DayName = styled.h3`
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const WorkingToggle = styled.label`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
  cursor: pointer;
  
  input[type="checkbox"] {
    margin: 0;
  }
`;

const TimeInput = styled.input`
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const BannerSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 2rem;
  align-items: start;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const BannerPreview = styled.div`
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  background: #f9fafb;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &.has-image {
    border: none;
    padding: 0;
    background: transparent;
  }
`;

const BannerImage = styled.img`
  width: 100%;
  height: auto;
  border-radius: 8px;
  object-fit: cover;
`;

const BannerForm = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const UploadButton = styled.label`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  justify-content: center;
  
  &:hover {
    background: #2563eb;
  }
  
  input[type="file"] {
    display: none;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const TextArea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  min-height: 100px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const SaveButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  margin-top: 1rem;
  
  &:hover:not(:disabled) {
    background: #2563eb;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const Message = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-weight: 500;
  
  &.success {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  
  &.error {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fca5a5;
  }
`;

const LocationSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const LocationDisplay = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #f9fafb;
`;

const LocationInfo = styled.div`
  flex: 1;
`;

const LocationAddress = styled.div`
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const LocationCoords = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
`;

const LocationButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  
  &:hover {
    background: #2563eb;
  }
`;

const AddressItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: #f9fafb;
`;

const AddressInfo = styled.div`
  flex: 1;
`;

const AddressName = styled.div`
  font-weight: 500;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const AddressText = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
`;

const AddressActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const AddAddressButton = styled.button`
  background: #10b981;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  margin-top: 1rem;
  
  &:hover:not(:disabled) {
    background: #059669;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

const AddressModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const AddressModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const AddressForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const AddressFormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const AddressLabel = styled.label`
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
`;

const AddressInput = styled.input`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const AddressTextarea = styled.textarea`
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.875rem;
  min-height: 80px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const AddressFormActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
`;

const MapModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const MapContainer = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  max-width: 800px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
`;

const MapTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const MapActions = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
`;

// Новые стили для вкладки "Общие"
const GeneralSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const InfoCard = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
`;

const InfoTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const InfoText = styled.p`
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 0.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

const StatCard = styled.div`
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #3b82f6;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
`;

function SellerSettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  
  // Данные для разных секций
  const [categories, setCategories] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [banner, setBanner] = useState({});
  const [location, setLocation] = useState(null);
  const [addresses, setAddresses] = useState([]);
  
  // Данные для городов
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCities, setFilteredCities] = useState([]);
  
  // Для работы с картой
  const mapRef = useRef(null);
  const yandexMapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState(null);
  
  // Состояния для drag & drop
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverItem, setDragOverItem] = useState(null);
  
  // Состояния для модальных окон
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [newAddress, setNewAddress] = useState({
    name: '',
    address: '',
    lat: '',
    lng: ''
  });

  // Статистика магазина
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    totalOrders: 0,
    totalRevenue: 0
  });

  // Данные заполнения профиля
  const [profileCompletion, setProfileCompletion] = useState({
    totalProgress: 0,
    sections: [],
    isComplete: false,
    nextSteps: []
  });
  const [profileData, setProfileData] = useState({});

  useEffect(() => {
    // Проверяем аутентификацию и роль
    if (authLoading) return; // Ждем завершения проверки аутентификации
    
    if (!user) {
      // Пользователь не аутентифицирован, перенаправляем на страницу входа
      navigate('/login');
      return;
    }
    
    if (user.role !== 'seller') {
      // Пользователь не является продавцом, показываем ошибку
      setMessage({ type: 'error', text: 'Доступ к настройкам продавца разрешен только продавцам' });
      setLoading(false);
      return;
    }
    
    // Пользователь аутентифицирован и является продавцом, загружаем настройки
    loadSettings();
  }, [user, authLoading, navigate]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Загружаем все настройки параллельно
      const [categoriesRes, scheduleRes, bannerRes, locationRes, addressesRes, statsRes, citiesRes, storeCityRes, profileCompletionRes] = await Promise.all([
        sellersAPI.getCategorySettings(),
        sellersAPI.getSchedule(),
        sellersAPI.getBanner(),
        sellersAPI.getLocation(),
        sellersAPI.getAddresses(),
        sellersAPI.getStats(),
        citiesAPI.getCities(),
        sellersAPI.getStoreCity(),
        sellersAPI.getProfileCompletion()
      ]);
      
      setCategories(categoriesRes.data?.categories || []);
      setSchedule(scheduleRes.data?.schedule || []);
      setBanner(bannerRes.data?.banner || {});
      setLocation(locationRes.data?.location || null);
      setAddresses(addressesRes.data?.addresses || []);
      setStats(statsRes.data?.stats || {});
      setCities(citiesRes.data?.cities || []);
      setSelectedCity(storeCityRes.data?.city || null);
      setFilteredCities(citiesRes.data?.cities || []);

      // Устанавливаем данные заполнения профиля
      if (profileCompletionRes.data?.success) {
        setProfileCompletion(profileCompletionRes.data.completion);
        setProfileData({
          ...profileCompletionRes.data.profileData,
          categories: categoriesRes.data?.categories || [],
          schedule: scheduleRes.data?.schedule || [],
          banner: bannerRes.data?.banner || {},
          addresses: addressesRes.data?.addresses || [],
          selectedCity: storeCityRes.data?.city || null
        });
      }
      
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error);
      setMessage({ type: 'error', text: 'Ошибка загрузки настроек' });
    } finally {
      setLoading(false);
    }
  };

  const saveCategories = async () => {
    try {
      setSaving(true);
      await sellersAPI.updateCategorySettings(categories);
      setMessage({ type: 'success', text: 'Настройки категорий сохранены' });
    } catch (error) {
      console.error('Ошибка сохранения категорий:', error);
      setMessage({ type: 'error', text: 'Ошибка сохранения категорий' });
    } finally {
      setSaving(false);
    }
  };

  const saveSchedule = async () => {
    try {
      setSaving(true);
      await sellersAPI.updateSchedule(schedule);
      setMessage({ type: 'success', text: 'Расписание сохранено' });
    } catch (error) {
      console.error('Ошибка сохранения расписания:', error);
      setMessage({ type: 'error', text: 'Ошибка сохранения расписания' });
    } finally {
      setSaving(false);
    }
  };

  const saveBannerText = async () => {
    try {
      setSaving(true);
      await sellersAPI.updateBannerText(banner);
      setMessage({ type: 'success', text: 'Текст баннера сохранен' });
    } catch (error) {
      console.error('Ошибка сохранения текста баннера:', error);
      setMessage({ type: 'error', text: 'Ошибка сохранения текста баннера' });
    } finally {
      setSaving(false);
    }
  };

  const saveLocation = async () => {
    try {
      setSaving(true);
      await sellersAPI.updateLocation(location);
      setMessage({ type: 'success', text: 'Геолокация сохранена' });
    } catch (error) {
      console.error('Ошибка сохранения геолокации:', error);
      setMessage({ type: 'error', text: 'Ошибка сохранения геолокации' });
    } finally {
      setSaving(false);
    }
  };

  const handleLocationSelect = (selectedLocation) => {
    setLocation(selectedLocation);
    setShowMap(false);
  };

  const handleMapSelection = (lat, lng, address) => {
    // Получаем адрес по координатам если он не передан
    if (!address && window.ymaps) {
      const geocoder = window.ymaps.geocode([lat, lng]);
      geocoder.then((result) => {
        const firstGeoObject = result.geoObjects.get(0);
        if (firstGeoObject) {
          const foundAddress = firstGeoObject.getAddressLine();
          updateAddressData(lat, lng, foundAddress);
        } else {
          updateAddressData(lat, lng, address);
        }
      }).catch(() => {
        updateAddressData(lat, lng, address);
      });
    } else {
      updateAddressData(lat, lng, address);
    }
  };

  const updateAddressData = (lat, lng, address) => {
    setNewAddress(prev => ({
      ...prev,
      lat: lat.toString(),
      lng: lng.toString(),
      address: address || prev.address
    }));
    
    // Обновляем поля в модальном окне
    if (document.getElementById('map-lat')) {
      document.getElementById('map-lat').value = lat.toFixed(8);
    }
    if (document.getElementById('map-lng')) {
      document.getElementById('map-lng').value = lng.toFixed(8);
    }
    
    setSelectedCoords({ lat, lng });
    setMessage({ type: 'success', text: address ? 'Адрес и координаты выбраны на карте' : 'Координаты выбраны на карте' });
    setShowMap(false);
  };

  // Эффект для загрузки карты при открытии модального окна
  useEffect(() => {
    if (showMap && !mapLoaded) {
      // Небольшая задержка для рендера DOM элемента
      setTimeout(() => {
        loadYandexMapScript();
      }, 100);
    }
  }, [showMap]);

  // Очистка карты при закрытии модального окна
  useEffect(() => {
    if (!showMap && yandexMapRef.current) {
      yandexMapRef.current = null;
      setMapLoaded(false);
      setSelectedCoords(null);
    }
  }, [showMap]);

  // Функции для работы с городом магазина
  const handleCitySearch = (query) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredCities(cities);
    } else {
      const filtered = cities.filter(city => 
        city.name.toLowerCase().includes(query.toLowerCase()) ||
        city.region.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredCities(filtered);
    }
  };

  const selectCity = async (city) => {
    try {
      setSaving(true);
      await sellersAPI.updateStoreCity(city.id);
      setSelectedCity(city);
      setSearchQuery('');
      setFilteredCities(cities);
      setMessage({ type: 'success', text: 'Город магазина установлен' });
    } catch (error) {
      console.error('Ошибка установки города:', error);
      setMessage({ type: 'error', text: 'Ошибка установки города' });
    } finally {
      setSaving(false);
    }
  };

  const clearCity = async () => {
    try {
      setSaving(true);
      // Здесь можно добавить API метод для очистки города если нужно
      setSelectedCity(null);
      setMessage({ type: 'success', text: 'Город магазина удален' });
    } catch (error) {
      console.error('Ошибка удаления города:', error);
      setMessage({ type: 'error', text: 'Ошибка удаления города' });
    } finally {
      setSaving(false);
    }
  };

  // Функция для обновления данных заполнения профиля
  const refreshProfileCompletion = async () => {
    try {
      const response = await sellersAPI.getProfileCompletion();
      if (response.data?.success) {
        setProfileCompletion(response.data.completion);
        setProfileData({
          ...response.data.profileData,
          categories,
          schedule,
          banner,
          addresses,
          selectedCity
        });
      }
    } catch (error) {
      console.error('Ошибка обновления данных заполнения профиля:', error);
    }
  };

  // Обработчик смены вкладки с виджета
  const handleTabChangeFromWidget = (tabId) => {
    setActiveTab(tabId);
  };

  // Функция для перемещения адреса в начало списка (делаем основным)
  const moveAddressToTop = async (addressId) => {
    try {
      setSaving(true);
      
      console.log('🔄 Изменение порядка адресов...');
      console.log('📍 ID адреса для перемещения:', addressId);
      
      // Создаем новый порядок адресов, где выбранный адрес идет первым
      const currentAddresses = [...addresses];
      const targetAddress = currentAddresses.find(addr => addr.id === addressId);
      const otherAddresses = currentAddresses.filter(addr => addr.id !== addressId);
      
      if (!targetAddress) {
        throw new Error('Адрес для перемещения не найден');
      }
      
      const newOrder = [targetAddress, ...otherAddresses];
      const addressIds = newOrder.map(addr => addr.id);
      
      console.log('📊 Новый порядок адресов:', addressIds);
      console.log('🎯 Данные для API:', { addressIds });
      
      const response = await sellersAPI.reorderAddresses(addressIds);
      console.log('✅ Ответ API:', response.data);
      
      setAddresses(newOrder);
      setMessage({ type: 'success', text: 'Основной адрес изменен' });
    } catch (error) {
      console.error('❌ Ошибка изменения порядка адресов:', error);
      console.error('❌ Детали ошибки:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      const errorMessage = error.response?.data?.error || 'Ошибка изменения порядка адресов';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  // Функция для поиска адреса через геокодинг
  const searchAddressOnMap = async (query) => {
    try {
      // Используем бесплатный геокодинг API (например, Nominatim)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1&accept-language=ru`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        const address = result.display_name;
        
        // Обновляем поля координат
        document.getElementById('map-lat').value = lat.toFixed(8);
        document.getElementById('map-lng').value = lng.toFixed(8);
        
        // Обновляем карту если она загружена
        if (mapLoaded && yandexMapRef.current) {
          moveMapToCoordinates(lat, lng, address);
        }
        
        // Обновляем адрес в форме если он пустой
        if (!newAddress.address) {
          setNewAddress(prev => ({ 
            ...prev, 
            address: address,
            lat: lat.toString(),
            lng: lng.toString()
          }));
        } else {
          setNewAddress(prev => ({ 
            ...prev, 
            lat: lat.toString(),
            lng: lng.toString()
          }));
        }
        
        setMessage({ type: 'success', text: 'Адрес найден на карте' });
      } else {
        setMessage({ type: 'error', text: 'Адрес не найден. Попробуйте изменить запрос.' });
      }
    } catch (error) {
      console.error('Ошибка поиска адреса:', error);
      setMessage({ type: 'error', text: 'Ошибка при поиске адреса' });
    }
  };

  // Инициализация Яндекс.Карты
  const initYandexMap = () => {
    if (window.ymaps && mapRef.current && !yandexMapRef.current) {
      window.ymaps.ready(() => {
        try {
          // Создаем карту
          const map = new window.ymaps.Map(mapRef.current, {
            center: [55.7558, 37.6176], // Москва по умолчанию
            zoom: 10,
            controls: ['zoomControl', 'searchControl', 'typeSelector', 'fullscreenControl']
          });

          yandexMapRef.current = map;
          setMapLoaded(true);

          // Обработчик клика по карте
          map.events.add('click', (event) => {
            const coords = event.get('coords');
            const lat = coords[0];
            const lng = coords[1];
            
            // Удаляем предыдущую метку
            map.geoObjects.removeAll();
            
            // Добавляем новую метку
            const placemark = new window.ymaps.Placemark(coords, {
              balloonContent: 'Выбранная точка'
            }, {
              preset: 'islands#redDotIcon',
              draggable: true
            });
            
            map.geoObjects.add(placemark);
            
            // Обновляем координаты в форме
            document.getElementById('map-lat').value = lat.toFixed(8);
            document.getElementById('map-lng').value = lng.toFixed(8);
            
            setSelectedCoords({ lat, lng });
            
            // Получаем адрес по координатам
            getAddressByCoordinates(lat, lng);
          });

          console.log('✅ Яндекс.Карта инициализирована');
        } catch (error) {
          console.error('❌ Ошибка инициализации Яндекс.Карты:', error);
          setMessage({ type: 'error', text: 'Ошибка загрузки карты' });
        }
      });
    }
  };

  // Перемещение карты к координатам
  const moveMapToCoordinates = (lat, lng, address = '') => {
    if (yandexMapRef.current) {
      const coords = [lat, lng];
      
      // Перемещаем карту
      yandexMapRef.current.setCenter(coords, 15);
      
      // Удаляем предыдущие метки
      yandexMapRef.current.geoObjects.removeAll();
      
      // Добавляем метку
      const placemark = new window.ymaps.Placemark(coords, {
        balloonContent: address || 'Найденная точка'
      }, {
        preset: 'islands#blueDotIcon',
        draggable: true
      });
      
      yandexMapRef.current.geoObjects.add(placemark);
      setSelectedCoords({ lat, lng });
    }
  };

  // Получение адреса по координатам (обратное геокодирование)
  const getAddressByCoordinates = async (lat, lng) => {
    try {
      if (window.ymaps) {
        const geocoder = window.ymaps.geocode([lat, lng]);
        geocoder.then((result) => {
          const firstGeoObject = result.geoObjects.get(0);
          if (firstGeoObject) {
            const address = firstGeoObject.getAddressLine();
            console.log('🗺️ Адрес по координатам:', address);
            
            // Всегда обновляем адрес при клике по карте
            setNewAddress(prev => ({ 
              ...prev, 
              address: address,
              lat: lat.toString(),
              lng: lng.toString()
            }));
            
            // Показываем сообщение об успешном определении адреса
            setMessage({ type: 'success', text: 'Адрес определен по координатам' });
          }
        });
      }
    } catch (error) {
      console.error('Ошибка получения адреса по координатам:', error);
    }
  };

  // Загрузка API Яндекс.Карт
  const loadYandexMapScript = () => {
    if (window.ymaps) {
      initYandexMap();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://api-maps.yandex.ru/2.1/?apikey=&lang=ru_RU';
    script.async = true;
    script.onload = () => {
      console.log('✅ API Яндекс.Карт загружен');
      initYandexMap();
    };
    script.onerror = () => {
      console.error('❌ Ошибка загрузки API Яндекс.Карт');
      setMessage({ type: 'error', text: 'Ошибка загрузки карты' });
    };
    document.head.appendChild(script);
  };

  const uploadBanner = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append('banner', file);
      
      const response = await sellersAPI.uploadBanner(formData);
      if (response.data.success) {
        setBanner(prev => ({
          ...prev,
          banner_image_url: response.data.banner_image_url
        }));
        setMessage({ type: 'success', text: 'Баннер загружен' });
      }
    } catch (error) {
      console.error('Ошибка загрузки баннера:', error);
      setMessage({ type: 'error', text: 'Ошибка загрузки баннера' });
    } finally {
      setSaving(false);
    }
  };

  const toggleCategoryVisibility = (categoryId) => {
    setCategories(prev => {
      const newCategories = prev.map(cat => 
        cat.id === categoryId ? { ...cat, is_visible: !cat.is_visible } : cat
      );
      
      // Автоматически сохраняем изменения при изменении видимости
      setTimeout(() => {
        saveCategories();
      }, 100);
      
      return newCategories;
    });
  };



  // Drag and Drop функции
  const handleDragStart = (e, categoryId) => {
    setDraggedItem(categoryId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, categoryId) => {
    e.preventDefault();
    if (categoryId !== draggedItem) {
      setDragOverItem(categoryId);
    }
  };

  const handleDragLeave = () => {
    setDragOverItem(null);
  };

  const handleDrop = (e, targetCategoryId) => {
    e.preventDefault();
    if (draggedItem && draggedItem !== targetCategoryId) {
      setCategories(prev => {
        const newCategories = [...prev];
        const draggedIndex = newCategories.findIndex(cat => cat.id === draggedItem);
        const targetIndex = newCategories.findIndex(cat => cat.id === targetCategoryId);
        
        const [draggedCategory] = newCategories.splice(draggedIndex, 1);
        newCategories.splice(targetIndex, 0, draggedCategory);
        
        // Автоматически сохраняем изменения после перетаскивания
        setTimeout(() => {
          saveCategories();
        }, 100);
        
        return newCategories;
      });
    }
    setDraggedItem(null);
    setDragOverItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverItem(null);
  };

  const updateScheduleDay = (dayIndex, field, value) => {
    setSchedule(prev => prev.map((day, index) => 
      index === dayIndex ? { ...day, [field]: value } : day
    ));
  };

  // ===== АДРЕСА ПРОДАВЦА =====
  
  const saveAddress = async (addressData) => {
    try {
      setSaving(true);
      if (editingAddress) {
        await sellersAPI.updateAddress(editingAddress.id, addressData);
        setMessage({ type: 'success', text: 'Адрес обновлен' });
      } else {
        await sellersAPI.createAddress(addressData);
        setMessage({ type: 'success', text: 'Адрес добавлен' });
      }
      await loadSettings(); // Перезагружаем адреса
      setShowAddressModal(false);
      setEditingAddress(null);
      setNewAddress({ name: '', address: '', lat: '', lng: '' });
    } catch (error) {
      console.error('Ошибка сохранения адреса:', error);
      setMessage({ type: 'error', text: 'Ошибка сохранения адреса' });
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (addressId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот адрес?')) {
      return;
    }
    
    try {
      setSaving(true);
      await sellersAPI.deleteAddress(addressId);
      setMessage({ type: 'success', text: 'Адрес удален' });
      await loadSettings(); // Перезагружаем адреса
    } catch (error) {
      console.error('Ошибка удаления адреса:', error);
      setMessage({ type: 'error', text: 'Ошибка удаления адреса' });
    } finally {
      setSaving(false);
    }
  };

  const editAddress = (address) => {
    setEditingAddress(address);
    setNewAddress({
      name: address.name,
      address: address.address,
      lat: address.lat || '',
      lng: address.lng || ''
    });
    setShowAddressModal(true);
  };

  const addNewAddress = () => {
    setEditingAddress(null);
    setNewAddress({ name: '', address: '', lat: '', lng: '' });
    setShowAddressModal(true);
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!newAddress.name || !newAddress.address) {
      setMessage({ type: 'error', text: 'Необходимо заполнить название и адрес' });
      return;
    }
    
    // Валидация координат
    const addressData = { ...newAddress };
    
    if (addressData.lat) {
      const lat = parseFloat(addressData.lat);
      if (isNaN(lat) || lat < -90 || lat > 90) {
        setMessage({ type: 'error', text: 'Широта должна быть числом от -90 до 90' });
        return;
      }
      addressData.lat = lat.toFixed(8); // Ограничиваем до 8 знаков после запятой
    }
    
    if (addressData.lng) {
      const lng = parseFloat(addressData.lng);
      if (isNaN(lng) || lng < -180 || lng > 180) {
        setMessage({ type: 'error', text: 'Долгота должна быть числом от -180 до 180' });
        return;
      }
      addressData.lng = lng.toFixed(8); // Ограничиваем до 8 знаков после запятой
    }
    
    // Если координаты не указаны, убираем их из данных
    if (!addressData.lat) delete addressData.lat;
    if (!addressData.lng) delete addressData.lng;
    
    saveAddress(addressData);
  };

  if (authLoading) {
    return (
      <SettingsContainer>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          Проверка аутентификации...
        </div>
      </SettingsContainer>
    );
  }

  if (!user || user.role !== 'seller') {
    return (
      <SettingsContainer>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <h2>Доступ запрещен</h2>
          <p>Эта страница доступна только продавцам.</p>
        </div>
      </SettingsContainer>
    );
  }

  if (loading) {
    return (
      <SettingsContainer>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          Загрузка настроек...
        </div>
      </SettingsContainer>
    );
  }

  return (
    <SettingsContainer>
      <SettingsHeader>
        <SettingsTitle>Настройки магазина</SettingsTitle>
        <SettingsSubtitle>
          Настройте внешний вид и функциональность вашего магазина
        </SettingsSubtitle>
      </SettingsHeader>

      {message && (
        <Message className={message.type}>
          {message.text}
        </Message>
      )}

      {/* Виджет заполнения профиля */}
      <ProfileCompletionWidget
        onTabChange={handleTabChangeFromWidget}
        profileData={profileData}
        activeTab={activeTab}
      />

      {/* Вкладки */}
      <TabContainer>
        <TabNavigation>
          <TabButton active={activeTab === 'general'} onClick={() => setActiveTab('general')}>
            <FaHome /> Общие
          </TabButton>
          <TabButton active={activeTab === 'categories'} onClick={() => setActiveTab('categories')}>
            <FaList /> Категории
          </TabButton>
          <TabButton active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')}>
            <FaCalendarAlt /> Расписание
          </TabButton>
          <TabButton active={activeTab === 'banner'} onClick={() => setActiveTab('banner')}>
            <FaImage /> Баннер
          </TabButton>
          <TabButton active={activeTab === 'location'} onClick={() => setActiveTab('location')}>
            <FaMapPin /> Адреса складов
          </TabButton>
          <TabButton active={activeTab === 'addresses'} onClick={() => setActiveTab('addresses')}>
            <FaMapMarkerAlt /> Город магазина
          </TabButton>
        </TabNavigation>
        <TabContent active={activeTab === 'general'}>
          <GeneralSection>
            <InfoCard>
              <InfoTitle>
                <FaCog /> Общие настройки магазина
              </InfoTitle>
              <InfoText>
                Здесь вы можете настроить основные параметры вашего магазина, такие как название, описание, контактные данные и статус работы.
              </InfoText>
              
              <StatsGrid>
                <StatCard>
                  <StatNumber>{stats.totalProducts}</StatNumber>
                  <StatLabel>Всего товаров</StatLabel>
                </StatCard>
                <StatCard>
                  <StatNumber>{stats.activeProducts}</StatNumber>
                  <StatLabel>Активные товары</StatLabel>
                </StatCard>
                <StatCard>
                  <StatNumber>{stats.totalOrders}</StatNumber>
                  <StatLabel>Всего заказов</StatLabel>
                </StatCard>
                <StatCard>
                  <StatNumber>{stats.totalRevenue}</StatNumber>
                  <StatLabel>Общий доход</StatLabel>
                </StatCard>
              </StatsGrid>
            </InfoCard>
          </GeneralSection>
        </TabContent>
        <TabContent active={activeTab === 'categories'}>
          <SettingsSection>
            <SectionTitle>
              <FaList />
              Настройки категорий
            </SectionTitle>
            <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.875rem' }}>
              💡 Перетащите категории мышкой для изменения порядка. Нажмите на глаз для скрытия/показа категории.
            </p>
            
            {categories.map((category) => (
              <CategoryItem 
                key={category.id}
                draggable
                className={`${draggedItem === category.id ? 'dragging' : ''} ${dragOverItem === category.id ? 'drag-over' : ''}`}
                onDragStart={(e) => handleDragStart(e, category.id)}
                onDragOver={(e) => handleDragOver(e, category.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, category.id)}
                onDragEnd={handleDragEnd}
              >
                <CategoryInfo>
                  <DragHandle>
                    <FaGripVertical />
                  </DragHandle>
                  <CategoryName>{category.name}</CategoryName>
                  <CategoryCount>{category.products_count} товаров</CategoryCount>
                </CategoryInfo>
                
                <CategoryActions>
                  <ActionButton
                    className="visibility"
                    isVisible={category.is_visible}
                    onClick={() => toggleCategoryVisibility(category.id)}
                    title={category.is_visible ? 'Скрыть категорию' : 'Показать категорию'}
                  >
                    {category.is_visible ? <FaEye /> : <FaEyeSlash />}
                  </ActionButton>
                </CategoryActions>
              </CategoryItem>
            ))}
            
            <SaveButton onClick={saveCategories} disabled={saving}>
              <FaSave />
              {saving ? 'Сохранение...' : 'Сохранить категории'}
            </SaveButton>
          </SettingsSection>
        </TabContent>
        <TabContent active={activeTab === 'schedule'}>
          <SettingsSection>
            <SectionTitle>
              <FaCalendarAlt />
              Расписание работы
            </SectionTitle>
            
            <ScheduleGrid>
              {schedule.map((day, index) => (
                <ScheduleDay key={day.day_of_week}>
                  <DayHeader>
                    <DayName>{day.day_name}</DayName>
                    <WorkingToggle>
                      <input
                        type="checkbox"
                        checked={day.is_working_day}
                        onChange={(e) => updateScheduleDay(index, 'is_working_day', e.target.checked)}
                      />
                      Рабочий день
                    </WorkingToggle>
                  </DayHeader>
                  
                  {day.is_working_day && (
                    <>
                      <TimeInput
                        type="time"
                        value={day.open_time}
                        onChange={(e) => updateScheduleDay(index, 'open_time', e.target.value)}
                      />
                      <TimeInput
                        type="time"
                        value={day.close_time}
                        onChange={(e) => updateScheduleDay(index, 'close_time', e.target.value)}
                      />
                    </>
                  )}
                </ScheduleDay>
              ))}
            </ScheduleGrid>
            
            <SaveButton onClick={saveSchedule} disabled={saving}>
              <FaSave />
              {saving ? 'Сохранение...' : 'Сохранить расписание'}
            </SaveButton>
          </SettingsSection>
        </TabContent>
        <TabContent active={activeTab === 'banner'}>
          <SettingsSection>
            <SectionTitle>
              <FaImage />
              Баннер магазина
            </SectionTitle>
            
            <BannerSection>
              <BannerPreview className={banner?.banner_image_url ? 'has-image' : ''}>
                {banner?.banner_image_url ? (
                  <BannerImage src={getBannerUrl(banner.banner_image_url)} alt="Баннер магазина" />
                ) : (
                  <div>
                    <FaImage size={48} color="#9ca3af" />
                    <p style={{ marginTop: '1rem', color: '#6b7280' }}>
                      Загрузите изображение для баннера
                    </p>
                  </div>
                )}
              </BannerPreview>
              
              <BannerForm>
                <UploadButton>
                  <FaUpload />
                  Загрузить изображение
                  <input
                    type="file"
                    accept="image/*"
                    onChange={uploadBanner}
                    disabled={saving}
                  />
                </UploadButton>
                
                <FormGroup>
                  <Label>Заголовок баннера</Label>
                  <Input
                    type="text"
                    value={banner?.banner_title || ''}
                    onChange={(e) => setBanner(prev => ({ ...prev, banner_title: e.target.value }))}
                    placeholder="Введите заголовок"
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label>Подзаголовок</Label>
                  <TextArea
                    value={banner?.banner_subtitle || ''}
                    onChange={(e) => setBanner(prev => ({ ...prev, banner_subtitle: e.target.value }))}
                    placeholder="Введите подзаголовок"
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label>Текст кнопки</Label>
                  <Input
                    type="text"
                    value={banner?.banner_button_text || ''}
                    onChange={(e) => setBanner(prev => ({ ...prev, banner_button_text: e.target.value }))}
                    placeholder="Например: Перейти в каталог"
                  />
                </FormGroup>
                
                <FormGroup>
                  <Label>Ссылка кнопки</Label>
                  <Input
                    type="url"
                    value={banner?.banner_button_url || ''}
                    onChange={(e) => setBanner(prev => ({ ...prev, banner_button_url: e.target.value }))}
                    placeholder="https://example.com"
                  />
                </FormGroup>
                
                <SaveButton onClick={saveBannerText} disabled={saving}>
                  <FaSave />
                  {saving ? 'Сохранение...' : 'Сохранить текст баннера'}
                </SaveButton>
              </BannerForm>
            </BannerSection>
          </SettingsSection>
        </TabContent>
        <TabContent active={activeTab === 'location'}>
          <SettingsSection>
            <SectionTitle>
              <FaMapPin />
              Адреса складов и магазинов
            </SectionTitle>
            
            <p style={{ color: '#6b7280', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              💡 Добавьте адреса ваших складов и магазинов для самовывоза товаров. Эти адреса будут доступны при создании товаров и автоматически подставляться в поле "Адрес самовывоза".
            </p>
            
            {/* Список адресов */}
            {addresses.length > 0 ? (
              <div style={{ marginBottom: '1.5rem' }}>
                {addresses.map((address, index) => (
                  <div
                    key={address.id}
                    style={{
                      background: index === 0 ? '#f0f9ff' : 'white',
                      border: index === 0 ? '2px solid #0ea5e9' : '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '1rem',
                      marginBottom: '0.75rem',
                      position: 'relative'
                    }}
                  >
                    {index === 0 && (
                      <div style={{
                        position: 'absolute',
                        top: '-8px',
                        left: '12px',
                        background: '#0ea5e9',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        ОСНОВНОЙ АДРЕС
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '600', color: '#374151', fontSize: '1rem', marginBottom: '0.25rem' }}>
                          {address.name}
                        </div>
                        <div style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                          {address.address}
                        </div>
                        {address.lat && address.lng && (
                          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                            📍 Координаты: {address.lat}, {address.lng}
                          </div>
                        )}
                      </div>
                      
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {index !== 0 && (
                          <button
                            onClick={() => moveAddressToTop(address.id)}
                            disabled={saving}
                            style={{
                              background: 'transparent',
                              border: '1px solid #10b981',
                              color: '#10b981',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem'
                            }}
                            title="Сделать основным"
                          >
                            ↑ Основной
                          </button>
                        )}
                        <button
                          onClick={() => editAddress(address)}
                          style={{
                            background: 'transparent',
                            border: '1px solid #6b7280',
                            color: '#6b7280',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.75rem'
                          }}
                          title="Редактировать"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteAddress(address.id)}
                          style={{
                            background: 'transparent',
                            border: '1px solid #ef4444',
                            color: '#ef4444',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '0.75rem'
                          }}
                          title="Удалить"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ 
                background: '#fef3c7', 
                border: '1px solid #f59e0b', 
                borderRadius: '8px', 
                padding: '1.5rem', 
                marginBottom: '1.5rem',
                textAlign: 'center'
              }}>
                <div style={{ color: '#92400e', fontWeight: '500', marginBottom: '0.5rem' }}>
                  Адреса складов не добавлены
                </div>
                <div style={{ color: '#a16207', fontSize: '0.875rem' }}>
                  Добавьте адреса ваших складов и магазинов для упрощения создания товаров
                </div>
              </div>
            )}
            
            {/* Кнопка добавления адреса */}
            <button
              onClick={addNewAddress}
              disabled={saving}
              style={{
                background: '#10b981',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                width: '100%',
                justifyContent: 'center'
              }}
            >
              <FaPlus />
              Добавить адрес склада/магазина
            </button>
          </SettingsSection>
        </TabContent>
        <TabContent active={activeTab === 'addresses'}>
          <SettingsSection>
            <SectionTitle>
              <FaMapMarkerAlt />
              Город магазина
            </SectionTitle>
            
            <p style={{ color: '#6b7280', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
              💡 Выберите город, в котором находится ваш магазин. Это поможет покупателям найти ваши товары.
            </p>
            
            {/* Текущий выбранный город */}
            {selectedCity ? (
              <div style={{ 
                background: '#f0f9ff', 
                border: '1px solid #0ea5e9', 
                borderRadius: '8px', 
                padding: '1rem', 
                marginBottom: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#0369a1', fontSize: '1rem' }}>
                    {selectedCity.name}
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                    {selectedCity.region}
                  </div>
                </div>
                <button
                  onClick={clearCity}
                  disabled={saving}
                  style={{
                    background: 'transparent',
                    border: '1px solid #ef4444',
                    color: '#ef4444',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Изменить
                </button>
              </div>
            ) : (
              <div style={{ 
                background: '#fef3c7', 
                border: '1px solid #f59e0b', 
                borderRadius: '8px', 
                padding: '1rem', 
                marginBottom: '1.5rem',
                textAlign: 'center'
              }}>
                <div style={{ color: '#92400e', fontWeight: '500' }}>
                  Город магазина не выбран
                </div>
                <div style={{ color: '#a16207', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  Выберите город из списка ниже
                </div>
              </div>
            )}
            
            {/* Поиск города */}
            <div style={{ marginBottom: '1rem' }}>
              <input
                type="text"
                placeholder="Поиск города..."
                value={searchQuery}
                onChange={(e) => handleCitySearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem',
                  outline: 'none'
                }}
              />
            </div>
            
            {/* Список городов */}
            <div style={{ 
              maxHeight: '400px', 
              overflowY: 'auto', 
              border: '1px solid #e5e7eb', 
              borderRadius: '8px',
              background: 'white'
            }}>
              {filteredCities.length > 0 ? (
                filteredCities.map((city) => (
                  <div
                    key={city.id}
                    onClick={() => selectCity(city)}
                    style={{
                      padding: '0.75rem 1rem',
                      borderBottom: '1px solid #f3f4f6',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s',
                      background: selectedCity?.id === city.id ? '#dbeafe' : 'white'
                    }}
                    onMouseEnter={(e) => e.target.style.background = '#f9fafb'}
                    onMouseLeave={(e) => e.target.style.background = selectedCity?.id === city.id ? '#dbeafe' : 'white'}
                  >
                    <div style={{ fontWeight: '500', color: '#374151' }}>
                      {city.name}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {city.region}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ 
                  padding: '2rem', 
                  textAlign: 'center', 
                  color: '#6b7280',
                  fontStyle: 'italic' 
                }}>
                  {searchQuery ? 'Города не найдены' : 'Загрузка городов...'}
                </div>
              )}
            </div>
          </SettingsSection>
        </TabContent>
      </TabContainer>

      {/* Модальное окно для добавления/редактирования адреса */}
      {showAddressModal && (
        <AddressModal onClick={() => setShowAddressModal(false)}>
          <AddressModalContent onClick={(e) => e.stopPropagation()}>
            <SectionTitle>
              {editingAddress ? 'Редактировать адрес' : 'Добавить новый адрес'}
            </SectionTitle>
            
            <AddressForm onSubmit={handleAddressSubmit}>
              <AddressFormGroup>
                <AddressLabel>Название пункта *</AddressLabel>
                <AddressInput
                  type="text"
                  value={newAddress.name}
                  onChange={(e) => setNewAddress(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Например: Основной офис, Склад №1"
                  required
                />
              </AddressFormGroup>
              
              <AddressFormGroup>
                <AddressLabel>Полный адрес *</AddressLabel>
                <AddressTextarea
                  value={newAddress.address}
                  onChange={(e) => setNewAddress(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Введите полный адрес пункта выдачи"
                  required
                />
              </AddressFormGroup>
              
              <AddressFormGroup>
                <AddressLabel>Координаты (необязательно)</AddressLabel>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <AddressInput
                    type="number"
                    step="0.00000001"
                    min="-90"
                    max="90"
                    value={newAddress.lat}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, lat: e.target.value }))}
                    placeholder="Широта (например: 55.7558)"
                  />
                  <AddressInput
                    type="number"
                    step="0.00000001"
                    min="-180"
                    max="180"
                    value={newAddress.lng}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, lng: e.target.value }))}
                    placeholder="Долгота (например: 37.6176)"
                  />
                </div>
                <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                  💡 Или используйте карту для автоматического определения координат
                </p>
                <button
                  type="button"
                  onClick={() => setShowMap(true)}
                  style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  🗺️ Выбрать на карте
                </button>
              </AddressFormGroup>
              
              <AddressFormActions>
                <SaveButton onClick={() => setShowAddressModal(false)}>
                  Отмена
                </SaveButton>
                <SaveButton onClick={handleAddressSubmit} disabled={saving}>
                  {saving ? 'Сохранение...' : (editingAddress ? 'Обновить' : 'Добавить')}
                </SaveButton>
              </AddressFormActions>
            </AddressForm>
          </AddressModalContent>
        </AddressModal>
      )}

      {/* Модальное окно с Яндекс.Картой */}
      {showMap && (
        <MapModal onClick={() => setShowMap(false)}>
          <MapContainer onClick={(e) => e.stopPropagation()}>
            <MapTitle>
              <FaMapMarkerAlt />
              Выберите адрес на Яндекс.Карте
            </MapTitle>
            
            {/* Поиск по адресу */}
            <div style={{ marginBottom: '1rem' }}>
              <AddressFormGroup>
                <AddressLabel>Поиск адреса:</AddressLabel>
                <AddressInput
                  type="text"
                  placeholder="Введите адрес для поиска (например: Москва, Красная площадь, 1)"
                  id="address-search"
                  style={{ marginBottom: '0.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const query = document.getElementById('address-search').value;
                    if (query.trim()) {
                      searchAddressOnMap(query);
                    } else {
                      setMessage({ type: 'error', text: 'Введите адрес для поиска' });
                    }
                  }}
                  style={{
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    marginRight: '0.5rem'
                  }}
                >
                  🔍 Найти на карте
                </button>
              </AddressFormGroup>
            </div>
            
            {/* Ручной ввод координат */}
            <div style={{ marginBottom: '1rem' }}>
              <AddressFormGroup>
                <AddressLabel>Или введите координаты вручную:</AddressLabel>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <AddressInput
                    type="number"
                    step="0.00000001"
                    min="-90"
                    max="90"
                    placeholder="Широта"
                    id="map-lat"
                  />
                  <AddressInput
                    type="number"
                    step="0.00000001"
                    min="-180"
                    max="180"
                    placeholder="Долгота"
                    id="map-lng"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const lat = document.getElementById('map-lat').value;
                    const lng = document.getElementById('map-lng').value;
                    if (lat && lng) {
                      handleMapSelection(parseFloat(lat), parseFloat(lng));
                    } else {
                      setMessage({ type: 'error', text: 'Введите координаты' });
                    }
                  }}
                  style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '0.5rem 1rem',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '0.875rem'
                  }}
                >
                  Применить координаты
                </button>
              </AddressFormGroup>
            </div>
            
            {/* Яндекс.Карта */}
            <div style={{ height: '450px', border: '1px solid #d1d5db', borderRadius: '6px', marginBottom: '1rem', position: 'relative' }}>
              <div 
                ref={mapRef}
                id="yandex-map" 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  borderRadius: '6px',
                  background: '#f5f5f5'
                }}
              >
                {!mapLoaded && (
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    color: '#6b7280'
                  }}>
                    <div style={{ marginBottom: '0.5rem' }}>🗺️</div>
                    <div>Загрузка карты...</div>
                  </div>
                )}
              </div>
              
              {/* Индикатор выбранной точки */}
              {selectedCoords && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: 'rgba(0, 0, 0, 0.8)',
                  color: 'white',
                  padding: '0.5rem',
                  borderRadius: '6px',
                  fontSize: '0.75rem',
                  maxWidth: '200px'
                }}>
                  <div>📍 {selectedCoords.lat.toFixed(6)}, {selectedCoords.lng.toFixed(6)}</div>
                  {newAddress.address && (
                    <div style={{ marginTop: '0.25rem', fontSize: '0.7rem', opacity: 0.9 }}>
                      🏠 {newAddress.address.length > 40 ? newAddress.address.substring(0, 40) + '...' : newAddress.address}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <div style={{ 
              background: '#f0f9ff', 
              border: '1px solid #0ea5e9', 
              borderRadius: '6px', 
              padding: '0.75rem', 
              marginBottom: '1rem' 
            }}>
              <p style={{ margin: 0, color: '#0369a1', fontSize: '0.875rem' }}>
                💡 <strong>Как использовать:</strong>
              </p>
              <ul style={{ margin: '0.5rem 0 0 1rem', color: '#0369a1', fontSize: '0.8rem' }}>
                <li>Введите адрес в поле поиска и нажмите "Найти на карте"</li>
                <li><strong>Кликните на карте</strong> для выбора точки (появится красная метка)</li>
                <li>Или введите координаты вручную</li>
                <li>Выбранные координаты отображаются в правом верхнем углу карты</li>
              </ul>
            </div>
            
            <MapActions>
              <SaveButton onClick={() => setShowMap(false)}>
                Отмена
              </SaveButton>
              {selectedCoords && (
                <SaveButton 
                  onClick={async () => {
                    // Получаем адрес по выбранным координатам перед использованием
                    if (window.ymaps) {
                      try {
                        const geocoder = await window.ymaps.geocode([selectedCoords.lat, selectedCoords.lng]);
                        const firstGeoObject = geocoder.geoObjects.get(0);
                        const address = firstGeoObject ? firstGeoObject.getAddressLine() : '';
                        handleMapSelection(selectedCoords.lat, selectedCoords.lng, address);
                      } catch (error) {
                        console.error('Ошибка получения адреса:', error);
                        handleMapSelection(selectedCoords.lat, selectedCoords.lng);
                      }
                    } else {
                      handleMapSelection(selectedCoords.lat, selectedCoords.lng);
                    }
                  }}
                  style={{ background: '#10b981' }}
                >
                  ✅ Использовать выбранную точку
                </SaveButton>
              )}
              <SaveButton onClick={() => {
                // Используем координаты центра Москвы как пример
                handleMapSelection(55.7558, 37.6176, 'Москва, центр');
              }}>
                Использовать пример (Москва)
              </SaveButton>
            </MapActions>
          </MapContainer>
        </MapModal>
      )}
    </SettingsContainer>
  );
}

export default SellerSettingsPage; 