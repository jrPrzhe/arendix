import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FaSave, FaUpload, FaEye, FaEyeSlash, FaClock, FaImage, FaGripVertical, FaMapMarkerAlt, FaPlus, FaCog, FaList, FaCalendarAlt, FaStore, FaMapPin, FaHome, FaMap } from 'react-icons/fa';
import { sellersAPI, citiesAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { getBannerUrl } from '../utils/imageUtils';
import AddressPickerModal from './AddressPickerModal';

// Копируем все стили из SellerSettingsPage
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
  max-height: 600px;
  overflow-y: auto;
`;

const Message = styled.div`
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  
  &.success {
    background: #dcfce7;
    color: #166534;
    border: 1px solid #bbf7d0;
  }
  
  &.error {
    background: #fef2f2;
    color: #dc2626;
    border: 1px solid #fecaca;
  }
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

const SaveButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &:hover {
    background: #059669;
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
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
  min-height: 80px;
  resize: vertical;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const CitySearchContainer = styled.div`
  margin-bottom: 1rem;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const CityList = styled.div`
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: white;
`;

const CityItem = styled.div`
  padding: 1rem;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  ${props => props.selected && `
    background: #eff6ff;
    border-color: #3b82f6;
  `}
  
  &:hover {
    background: #f8fafc;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const SelectedCityBox = styled.div`
  background: #f0f9ff;
  border: 1px solid #0ea5e9;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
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

// Стили для карты
const MapContainer = styled.div`
  width: 100%;
  height: 400px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  margin: 1rem 0;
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

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 2rem;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  
  &:hover {
    color: #374151;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
`;

const SellerSettingsContent = ({ initialTab = null, onTabChange = null }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab || 'general');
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



  // Эффект для обработки изменения initialTab
  useEffect(() => {
    if (initialTab && initialTab !== activeTab) {
      setActiveTab(initialTab);
      if (onTabChange) {
        onTabChange();
      }
    }
  }, [initialTab, activeTab, onTabChange]);

  useEffect(() => {
    if (!user || user.role !== 'seller') {
      setMessage({ type: 'error', text: 'Доступ к настройкам продавца разрешен только продавцам' });
      setLoading(false);
      return;
    }
    
    loadSettings();
  }, [user]);

  // Скопируем все функции из SellerSettingsPage
  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Загружаем все настройки параллельно
      const [categoriesRes, scheduleRes, bannerRes, locationRes, addressesRes, statsRes, citiesRes, storeCityRes] = await Promise.all([
        sellersAPI.getCategorySettings(),
        sellersAPI.getSchedule(),
        sellersAPI.getBanner(),
        sellersAPI.getLocation(),
        sellersAPI.getAddresses(),
        sellersAPI.getStats(),
        citiesAPI.getCities(),
        sellersAPI.getStoreCity()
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

  const uploadBanner = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append('banner', file);

      const response = await sellersAPI.uploadBanner(formData);
      
      if (response.data.success) {
        setBanner(prev => ({ ...prev, banner_image_url: response.data.imageUrl }));
        setMessage({ type: 'success', text: 'Баннер загружен успешно' });
      } else {
        setMessage({ type: 'error', text: response.data.error || 'Ошибка загрузки баннера' });
      }
    } catch (error) {
      console.error('Ошибка загрузки баннера:', error);
      setMessage({ type: 'error', text: 'Ошибка загрузки баннера' });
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

  // Функции для работы с категориями
  const toggleCategoryVisibility = (categoryId) => {
    setCategories(prev => prev.map(cat => 
      cat.id === categoryId ? { ...cat, is_visible: !cat.is_visible } : cat
    ));
  };

  const handleDragStart = (e, itemId) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, itemId) => {
    e.preventDefault();
    if (draggedItem !== itemId) {
      setDragOverItem(itemId);
    }
  };

  const handleDragLeave = () => {
    setDragOverItem(null);
  };

  const handleDrop = (e, targetId) => {
    e.preventDefault();
    
    if (draggedItem === targetId) return;
    
    const draggedIndex = categories.findIndex(cat => cat.id === draggedItem);
    const targetIndex = categories.findIndex(cat => cat.id === targetId);
    
    if (draggedIndex === -1 || targetIndex === -1) return;
    
    const newCategories = [...categories];
    const [draggedCategory] = newCategories.splice(draggedIndex, 1);
    newCategories.splice(targetIndex, 0, draggedCategory);
    
    // Обновляем порядки
    const updatedCategories = newCategories.map((cat, index) => ({
      ...cat,
      sort_order: index
    }));
    
    setCategories(updatedCategories);
    setDraggedItem(null);
    setDragOverItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverItem(null);
  };

  // Функции для работы с расписанием
  const updateScheduleDay = (index, field, value) => {
    setSchedule(prev => prev.map((day, i) => 
      i === index ? { ...day, [field]: value } : day
    ));
  };

  // Функции для работы с городами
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
      setMessage({ type: 'success', text: 'Город магазина сохранен' });
    } catch (error) {
      console.error('Ошибка сохранения города:', error);
      setMessage({ type: 'error', text: 'Ошибка сохранения города' });
    } finally {
      setSaving(false);
    }
  };

  // Функции для работы с адресами
  const addAddress = () => {
    setEditingAddress(null);
    setNewAddress({ name: '', address: '', lat: '', lng: '' });
    setShowAddressModal(true);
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

  const saveAddress = async () => {
    try {
      setSaving(true);
      
      // Подготавливаем данные для отправки
      const addressData = {
        name: newAddress.name.trim(),
        address: newAddress.address.trim(),
        lat: newAddress.lat && newAddress.lat.trim() ? parseFloat(newAddress.lat) : null,
        lng: newAddress.lng && newAddress.lng.trim() ? parseFloat(newAddress.lng) : null
      };
      
      console.log('📤 Отправляемые данные адреса:', addressData);
      
      if (!addressData.name || !addressData.address) {
        setMessage({ type: 'error', text: 'Заполните обязательные поля: название и адрес' });
        return;
      }
      
      // Проверяем корректность координат, если они заданы
      if (addressData.lat !== null && (isNaN(addressData.lat) || addressData.lat < -90 || addressData.lat > 90)) {
        setMessage({ type: 'error', text: 'Широта должна быть числом от -90 до 90' });
        return;
      }
      
      if (addressData.lng !== null && (isNaN(addressData.lng) || addressData.lng < -180 || addressData.lng > 180)) {
        setMessage({ type: 'error', text: 'Долгота должна быть числом от -180 до 180' });
        return;
      }
      
      if (editingAddress) {
        console.log('🔄 Обновление адреса ID:', editingAddress.id);
        await sellersAPI.updateAddress(editingAddress.id, addressData);
        setMessage({ type: 'success', text: 'Адрес обновлен' });
      } else {
        console.log('➕ Создание нового адреса');
        const response = await sellersAPI.createAddress(addressData);
        console.log('✅ Ответ сервера:', response.data);
        setMessage({ type: 'success', text: 'Адрес добавлен' });
      }
      
      setShowAddressModal(false);
      await loadSettings(); // Перезагружаем настройки
    } catch (error) {
      console.error('❌ Ошибка сохранения адреса:', error);
      
      // Детальная информация об ошибке
      if (error.response) {
        console.error('📋 Детали ошибки:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          config: error.config
        });
        
        const errorMessage = error.response.data?.message || error.response.data?.error || 'Ошибка сохранения адреса';
        setMessage({ type: 'error', text: errorMessage });
      } else if (error.request) {
        console.error('🌐 Сетевая ошибка:', error.request);
        setMessage({ type: 'error', text: 'Ошибка сети. Проверьте подключение к интернету.' });
      } else {
        console.error('⚙️ Другая ошибка:', error.message);
        setMessage({ type: 'error', text: error.message || 'Неизвестная ошибка' });
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (addressId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот адрес?')) return;
    
    try {
      setSaving(true);
      await sellersAPI.deleteAddress(addressId);
      setMessage({ type: 'success', text: 'Адрес удален' });
      await loadSettings();
    } catch (error) {
      console.error('Ошибка удаления адреса:', error);
      setMessage({ type: 'error', text: 'Ошибка удаления адреса' });
    } finally {
      setSaving(false);
    }
  };

  const moveAddressToTop = async (addressId) => {
    try {
      setSaving(true);
      
      // Найдем адрес и переместим его в начало
      const addressIndex = addresses.findIndex(addr => addr.id === addressId);
      if (addressIndex === -1) return;
      
      const newAddresses = [...addresses];
      const [movedAddress] = newAddresses.splice(addressIndex, 1);
      newAddresses.unshift(movedAddress);
      
      // Обновим порядок в базе данных
      const reorderedAddresses = newAddresses.map((addr, index) => ({ id: addr.id, order: index }));
      await sellersAPI.reorderAddresses(reorderedAddresses);
      
      setAddresses(newAddresses);
      setMessage({ type: 'success', text: 'Адрес сделан основным' });
    } catch (error) {
      console.error('Ошибка изменения порядка адресов:', error);
      setMessage({ type: 'error', text: 'Ошибка изменения порядка адресов' });
    } finally {
      setSaving(false);
    }
  };

  // Функция для обработки выбора координат на карте
  const handleCoordinatesSelect = (lat, lng, address) => {
    setNewAddress(prev => ({
      ...prev,
      lat: lat.toString(),
      lng: lng.toString(),
      address: address && address.trim() ? address : prev.address
    }));
    setShowMap(false);
    setMessage({ 
      type: 'success', 
      text: `Координаты выбраны на карте${address && address.trim() ? ' и адрес обновлен' : ''}` 
    });
  };



  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Загрузка настроек...</div>;
  }

  return (
    <div style={{ width: '100%' }}>
      {message && (
        <Message className={message.type}>
          {message.text}
        </Message>
      )}



      {/* Вкладки */}
      <TabContainer>
        <TabNavigation>
          <TabButton active={activeTab === 'general'} onClick={() => setActiveTab('general')}>
            <FaHome /> Общие
          </TabButton>
          <TabButton active={activeTab === 'addresses'} onClick={() => setActiveTab('addresses')}>
            <FaMapPin /> Город магазина
          </TabButton>
          <TabButton active={activeTab === 'location'} onClick={() => setActiveTab('location')}>
            <FaMapMarkerAlt /> Адреса складов
          </TabButton>
          <TabButton active={activeTab === 'schedule'} onClick={() => setActiveTab('schedule')}>
            <FaClock /> Расписание
          </TabButton>
          <TabButton active={activeTab === 'categories'} onClick={() => setActiveTab('categories')}>
            <FaList /> Категории
          </TabButton>
          <TabButton active={activeTab === 'banner'} onClick={() => setActiveTab('banner')}>
            <FaImage /> Баннер
          </TabButton>
        </TabNavigation>

        {/* Содержимое вкладок */}
        <TabContent active={activeTab === 'general'}>
          <GeneralSection>
            <InfoCard>
              <InfoTitle>
                <FaStore /> Информация о магазине
              </InfoTitle>
              <InfoText>
                Здесь отображается общая информация о вашем магазине и статистика.
              </InfoText>
              <InfoText>
                Используйте остальные вкладки для настройки различных аспектов вашего магазина:
                город, адреса складов, расписание работы, категории товаров и баннер.
              </InfoText>
            </InfoCard>

            <InfoCard>
              <InfoTitle>
                <FaCog /> Статистика магазина
              </InfoTitle>
              <StatsGrid>
                <StatCard>
                  <StatNumber>{stats.totalProducts || 0}</StatNumber>
                  <StatLabel>Всего товаров</StatLabel>
                </StatCard>
                <StatCard>
                  <StatNumber>{stats.activeProducts || 0}</StatNumber>
                  <StatLabel>Активных товаров</StatLabel>
                </StatCard>
                <StatCard>
                  <StatNumber>{stats.totalOrders || 0}</StatNumber>
                  <StatLabel>Заказов</StatLabel>
                </StatCard>
                <StatCard>
                  <StatNumber>{stats.totalRevenue ? `${stats.totalRevenue.toLocaleString()} ₽` : '0 ₽'}</StatNumber>
                  <StatLabel>Доход</StatLabel>
                </StatCard>
              </StatsGrid>
            </InfoCard>
          </GeneralSection>
        </TabContent>

        <TabContent active={activeTab === 'addresses'}>
          <SettingsSection>
            <SectionTitle>
              <FaMapPin /> Город магазина
            </SectionTitle>
            
            {selectedCity && (
              <SelectedCityBox>
                <strong>Выбранный город:</strong> {selectedCity.name}
                {selectedCity.region && `, ${selectedCity.region}`}
              </SelectedCityBox>
            )}

            <CitySearchContainer>
              <SearchInput
                type="text"
                placeholder="Поиск города..."
                value={searchQuery}
                onChange={(e) => handleCitySearch(e.target.value)}
              />
            </CitySearchContainer>

            <CityList>
              {filteredCities.map(city => (
                <CityItem
                  key={city.id}
                  selected={selectedCity?.id === city.id}
                  onClick={() => selectCity(city)}
                >
                  <strong>{city.name}</strong>
                  {city.region && <span style={{ color: '#6b7280' }}>, {city.region}</span>}
                </CityItem>
              ))}
            </CityList>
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

            <SaveButton onClick={addAddress}>
              <FaPlus />
              Добавить адрес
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
      </TabContainer>

      {/* Модальное окно добавления/редактирования адреса */}
      {showAddressModal && (
        <AddressModal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>
                {editingAddress ? 'Редактировать адрес' : 'Добавить адрес'}
              </ModalTitle>
              <CloseButton onClick={() => setShowAddressModal(false)}>×</CloseButton>
            </ModalHeader>

            <FormGroup>
              <Label>Название адреса *</Label>
              <Input
                type="text"
                value={newAddress.name}
                onChange={(e) => setNewAddress(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Например: Основной склад, Магазин на Ленина"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Полный адрес *</Label>
              <TextArea
                value={newAddress.address}
                onChange={(e) => setNewAddress(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Введите полный адрес"
                required
              />
            </FormGroup>

            <FormGroup>
              <Label>Широта (необязательно)</Label>
              <Input
                type="number"
                step="any"
                value={newAddress.lat}
                onChange={(e) => setNewAddress(prev => ({ ...prev, lat: e.target.value }))}
                placeholder="55.7558"
              />
            </FormGroup>

            <FormGroup>
              <Label>Долгота (необязательно)</Label>
              <Input
                type="number"
                step="any"
                value={newAddress.lng}
                onChange={(e) => setNewAddress(prev => ({ ...prev, lng: e.target.value }))}
                placeholder="37.6176"
              />
            </FormGroup>

            <FormGroup>
              <SaveButton 
                onClick={() => setShowMap(true)}
                style={{ 
                  background: '#0ea5e9', 
                  marginBottom: '1rem',
                  width: '100%',
                  justifyContent: 'center'
                }}
              >
                <FaMap />
                Выбрать координаты на карте
              </SaveButton>
            </FormGroup>

            <ActionButtons>
              <SaveButton 
                onClick={saveAddress} 
                disabled={saving || !newAddress.name || !newAddress.address}
              >
                <FaSave />
                {saving ? 'Сохранение...' : (editingAddress ? 'Обновить' : 'Добавить')}
              </SaveButton>
            </ActionButtons>
          </ModalContent>
        </AddressModal>
      )}

      {/* Модальное окно выбора координат на карте */}
      <AddressPickerModal
        isOpen={showMap}
        onClose={() => setShowMap(false)}
        onCoordinatesSelect={handleCoordinatesSelect}
        initialAddress={newAddress.address}
      />
    </div>
  );
};

export default SellerSettingsContent;