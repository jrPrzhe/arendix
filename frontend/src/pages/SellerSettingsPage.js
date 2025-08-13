import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaSave, FaUpload, FaEye, FaEyeSlash, FaClock, FaImage, FaGripVertical, FaMapMarkerAlt, FaPlus, FaCog, FaList, FaCalendarAlt, FaStore, FaMapPin, FaHome } from 'react-icons/fa';
import { sellersAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';
import { useNavigate } from 'react-router-dom';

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
      const [categoriesRes, scheduleRes, bannerRes, locationRes, addressesRes, statsRes] = await Promise.all([
        sellersAPI.getCategorySettings(),
        sellersAPI.getSchedule(),
        sellersAPI.getBanner(),
        sellersAPI.getLocation(),
        sellersAPI.getAddresses(),
        sellersAPI.getStats()
      ]);
      
      setCategories(categoriesRes.data?.categories || []);
      setSchedule(scheduleRes.data?.schedule || []);
      setBanner(bannerRes.data?.banner || {});
      setLocation(locationRes.data?.location || null);
      setAddresses(addressesRes.data?.addresses || []);
      setStats(statsRes.data?.stats || {});
      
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
    setNewAddress(prev => ({
      ...prev,
      lat: lat.toString(),
      lng: lng.toString(),
      address: address || prev.address
    }));
    setShowMap(false);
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
            <FaMapPin /> Геолокация
          </TabButton>
          <TabButton active={activeTab === 'addresses'} onClick={() => setActiveTab('addresses')}>
            <FaMapMarkerAlt /> Адреса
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
                  <BannerImage src={banner.banner_image_url} alt="Баннер магазина" />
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
              Геолокация магазина
            </SectionTitle>
            
            <LocationSection>
              {location ? (
                <LocationDisplay>
                  <LocationInfo>
                    <LocationAddress>{location.address}</LocationAddress>
                    <LocationCoords>
                      Координаты: {location.lat}, {location.lng}
                    </LocationCoords>
                  </LocationInfo>
                  <LocationButton onClick={() => setShowMap(true)}>
                    <FaMapMarkerAlt />
                    Изменить
                  </LocationButton>
                </LocationDisplay>
              ) : (
                <LocationDisplay>
                  <LocationInfo>
                    <LocationAddress>Геолокация не настроена</LocationAddress>
                    <LocationCoords>Нажмите "Выбрать на карте" для настройки</LocationCoords>
                  </LocationInfo>
                  <LocationButton onClick={() => setShowMap(true)}>
                    <FaMapMarkerAlt />
                    Выбрать на карте
                  </LocationButton>
                </LocationDisplay>
              )}
              
              {location && (
                <SaveButton onClick={saveLocation} disabled={saving}>
                  <FaSave />
                  {saving ? 'Сохранение...' : 'Сохранить геолокацию'}
                </SaveButton>
              )}
            </LocationSection>
          </SettingsSection>
        </TabContent>
        <TabContent active={activeTab === 'addresses'}>
          <SettingsSection>
            <SectionTitle>
              <FaMapMarkerAlt />
              Адреса магазина
            </SectionTitle>
            
            <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.875rem' }}>
              💡 Добавьте адреса ваших пунктов выдачи. Эти адреса будут доступны при создании товаров.
            </p>
            
            {addresses.length > 0 ? (
              addresses.map((address) => (
                <AddressItem key={address.id}>
                  <AddressInfo>
                    <AddressName>{address.name}</AddressName>
                    <AddressText>{address.address}</AddressText>
                    {address.lat && address.lng && (
                      <AddressText>Координаты: {address.lat}, {address.lng}</AddressText>
                    )}
                  </AddressInfo>
                  <AddressActions>
                    <ActionButton onClick={() => editAddress(address)} title="Редактировать">
                      ✏️
                    </ActionButton>
                    <ActionButton onClick={() => deleteAddress(address.id)} title="Удалить">
                      🗑️
                    </ActionButton>
                  </AddressActions>
                </AddressItem>
              ))
            ) : (
              <p style={{ color: '#6b7280', fontStyle: 'italic', textAlign: 'center', padding: '2rem' }}>
                Адреса не добавлены
              </p>
            )}
            
            <AddAddressButton onClick={addNewAddress} disabled={saving}>
              <FaPlus />
              Добавить адрес
            </AddAddressButton>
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

      {/* Модальное окно с картой */}
      {showMap && (
        <MapModal onClick={() => setShowMap(false)}>
          <MapContainer onClick={(e) => e.stopPropagation()}>
            <MapTitle>
              <FaMapMarkerAlt />
              Выберите координаты на карте
            </MapTitle>
            
            <div style={{ marginBottom: '1rem' }}>
              <AddressFormGroup>
                <AddressLabel>Введите координаты вручную:</AddressLabel>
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
                    background: '#10b981',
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
            
            <div style={{ height: '400px', border: '1px solid #d1d5db', borderRadius: '6px', marginBottom: '1rem' }}>
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2245.371615257803!2d37.6176!3d55.7558!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNTXCsDQ1JzIwLjkiTiAzN8KwMzcnMDMuNCJF!5e0!3m2!1sru!2sru!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Maps"
              />
            </div>
            
            <p style={{ marginBottom: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
              💡 Используйте Google Maps для поиска адреса. Скопируйте координаты из карты и вставьте их в поля выше.
            </p>
            
            <MapActions>
              <SaveButton onClick={() => setShowMap(false)}>
                Отмена
              </SaveButton>
              <SaveButton onClick={() => {
                // Используем координаты Москвы как пример
                handleMapSelection(55.7558, 37.6176, 'Москва, Красная площадь');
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