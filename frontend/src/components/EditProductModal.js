import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sellerAPI, categoriesAPI, sellersAPI, apiUtils } from '../utils/api';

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
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e9ecef;
`;

const ModalTitle = styled.h2`
  color: #2c3e50;
  margin: 0;
  font-size: 1.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 5px;
  
  &:hover {
    color: #495057;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #27ae60;
  }
`;

const TextArea = styled.textarea`
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #27ae60;
  }
`;

const Select = styled.select`
  padding: 12px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #27ae60;
  }
`;

const FileUploadArea = styled.div`
  border: 2px dashed #dee2e6;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #27ae60;
    background: #f8f9fa;
  }
  
  &.drag-over {
    border-color: #27ae60;
    background: #e8f5e8;
  }
`;

const FileInput = styled.input`
  display: none;
`;

const UploadText = styled.div`
  color: #6c757d;
  font-size: 0.9rem;
  margin-top: 10px;
`;

const ImagePreview = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
`;

const ImageItem = styled.div`
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid #dee2e6;
`;

const Image = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const RemoveImage = styled.button`
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(220, 53, 69, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  cursor: pointer;
  
  &:hover {
    background: rgba(220, 53, 69, 1);
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 2px solid #e9ecef;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #27ae60;
    color: white;
    
    &:hover {
      background: #229954;
    }
    
    &:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
  }
  
  &.secondary {
    background: #6c757d;
    color: white;
    
    &:hover {
      background: #5a6268;
    }
  }
`;

const ErrorMessage = styled.div`
  color: #dc3545;
  font-size: 0.9rem;
  margin-top: 5px;
`;

const RetryButton = styled.button`
  background: #dc3545;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  margin-top: 10px;
  
  &:hover {
    background: #c82333;
  }
`;

const SuccessMessage = styled.div`
  color: #28a745;
  font-size: 0.9rem;
  margin-top: 5px;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
  margin: 10px 0;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, #27ae60, #2ecc71);
  width: ${props => props.progress}%;
  transition: width 0.3s ease;
`;

const ProgressText = styled.div`
  text-align: center;
  font-size: 0.8rem;
  color: #6c757d;
  margin-top: 5px;
`;

const EditProductModal = ({ isOpen, onClose, product, onProductUpdated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_day: '',
    category_id: '',
    pickup_address: '',
    deposit_amount: '0',
    min_rental_days: '1',
    quantity: '1',
    available_quantity: '1',
    delivery_type: 'pickup',
    delivery_cost: '0',
    delivery_radius: '10'
  });
  
  const [categories, setCategories] = useState([]);
  const [sellerAddresses, setSellerAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [images, setImages] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dimensionFields, setDimensionFields] = useState([]);
  const [dimensions, setDimensions] = useState({});
  const [weight, setWeight] = useState('');
  const [weightOptional, setWeightOptional] = useState(true);

  // Загрузка категорий и адресов при открытии модального окна
  useEffect(() => {
    if (isOpen) {
      console.log('🚪 Модальное окно редактирования товара открыто');
      console.log('🚪 Текущий товар для редактирования:', product);
      console.log('🚪 ID товара:', product?.id);
      console.log('🚪 Название товара:', product?.title);
      setUploadProgress(0); // Сбрасываем прогресс
      loadCategories();
      loadSellerAddresses();
    } else {
      console.log('🚪 Модальное окно редактирования товара закрыто');
    }
  }, [isOpen, product]);

  // Загрузка полей габаритов при изменении категории или открытии
  useEffect(() => {
    const categoryId = formData.category_id || product?.category_id;
    if (!categoryId) {
      setDimensionFields([]);
      setDimensions({});
      setWeight('');
      return;
    }
    (async () => {
      try {
        const resp = await categoriesAPI.getCategoryDimensions(categoryId);
        if (resp.data.success) {
          setDimensionFields(resp.data.fields || []);
          setWeightOptional(resp.data.weight_optional !== false);
          const init = {};
          (resp.data.fields || []).forEach(f => { init[f.field_key] = ''; });
          // подставляем существующие значения
          let initialDims = init;
          if (product?.dimensions) {
            try {
              const existing = typeof product.dimensions === 'string' ? JSON.parse(product.dimensions) : product.dimensions;
              initialDims = { ...init, ...existing };
            } catch {}
          }
          setDimensions(initialDims);
          setWeight(product?.weight ? String(product.weight) : '');
        }
      } catch (e) {
        console.error('Ошибка загрузки габаритов категории:', e);
        setDimensionFields([]);
      }
    })();
  }, [formData.category_id, isOpen]);

  // Заполнение формы при изменении продукта
  useEffect(() => {
    if (product) {
      console.log('📝 Заполнение формы данными товара:', product);
      console.log('📝 ID товара:', product.id);
      console.log('📝 Время обновления товара:', product.updated_at);
      console.log('📝 Типы данных товара:', {
        title: typeof product.title,
        description: typeof product.description,
        price_per_day: typeof product.price_per_day,
        category_id: typeof product.category_id,
        pickup_address: typeof product.pickup_address,
        deposit_amount: typeof product.deposit_amount,
        min_rental_days: typeof product.min_rental_days,
        quantity: typeof product.quantity,
        available_quantity: typeof product.available_quantity,
        delivery_type: typeof product.delivery_type,
        delivery_cost: typeof product.delivery_cost,
        delivery_radius: typeof product.delivery_radius
      });
      
      const newFormData = {
        title: product.title || '',
        description: product.description || '',
        price_per_day: product.price_per_day || '',
        category_id: product.category_id || '',
        pickup_address: product.pickup_address || '',
        deposit_amount: product.deposit_amount || '0',
        min_rental_days: product.min_rental_days || '1',
        quantity: product.quantity || '1',
        available_quantity: product.available_quantity || product.quantity || '1',
        delivery_type: product.delivery_type || 'pickup',
        delivery_cost: product.delivery_cost || '0',
        delivery_radius: product.delivery_radius || '10'
      };
      console.log('📝 Новые данные формы:', newFormData);
      setFormData(newFormData);
      
      // Сбрасываем изображения при изменении товара
      setImages([]);
      setUploadProgress(0); // Сбрасываем прогресс
      console.log('🖼️ Изображения сброшены при изменении товара');
      
      // Проверяем, что все поля формы корректно установлены
      console.log('🔍 Проверка корректности данных формы:');
      Object.entries(newFormData).forEach(([key, value]) => {
        console.log(`  ${key}: ${value} (${typeof value})`);
      });
    }
  }, [product, product?.updated_at]); // Добавляем updated_at в зависимости для принудительного обновления

  const loadCategories = async () => {
    try {
      console.log('🔄 Загрузка категорий...');
      const response = await categoriesAPI.getCategories();
      console.log('📡 Ответ API категорий:', response.data);
      if (response.data.success) {
        setCategories(response.data.categories);
        console.log('✅ Категории загружены:', response.data.categories);
        console.log('✅ Количество категорий:', response.data.categories?.length);
      } else {
        console.warn('⚠️ API категорий вернул неуспешный ответ:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки категорий:', error);
      console.error('❌ Детали ошибки:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
    }
  };

  const loadSellerAddresses = async () => {
    try {
      console.log('🔄 Загрузка адресов продавца...');
      const response = await sellersAPI.getAddresses();
      console.log('📡 Ответ API адресов продавца:', response.data);
      if (response.data.success) {
        const addresses = response.data.addresses || [];
        setSellerAddresses(addresses);
        console.log('✅ Адреса продавца загружены:', addresses);
        console.log('✅ Количество адресов:', addresses.length);
        
        // Автоподстановка адреса, если товар не имеет адреса и есть доступные адреса
        if (addresses.length > 0 && product && !product.pickup_address) {
          const primaryAddress = addresses[0];
          setFormData(prev => ({ 
            ...prev, 
            pickup_address: primaryAddress.address 
          }));
          console.log('🏠 Автоподстановка основного адреса:', primaryAddress.address);
        }
      } else {
        console.warn('⚠️ API адресов продавца вернул неуспешный ответ:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки адресов продавца:', error);
      console.error('❌ Детали ошибки:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log('✏️ Изменение поля формы:', { name, value, type: typeof value });
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };
      console.log('✏️ Новое состояние формы:', newData);
      console.log('✏️ Измененные поля:', Object.keys(newData).filter(key => newData[key] !== prev[key]));
      return newData;
    });
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    console.log('📁 Выбраны файлы:', { 
      totalFiles: files.length, 
      imageFiles: imageFiles.length,
      fileTypes: files.map(f => f.type)
    });
    
          if (imageFiles.length > 0) {
        setImages(prev => {
          const newImages = [...prev, ...imageFiles];
          console.log('✅ Изображения добавлены в форму. Новый список:', newImages);
          console.log('✅ Детали изображений:', newImages.map(img => ({
            name: img.name,
            type: img.type,
            size: img.size,
            isFile: img instanceof File,
            lastModified: img.lastModified
          })));
          return newImages;
        });
      }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    console.log('📁 Файлы перетащены:', { 
      totalFiles: files.length, 
      imageFiles: imageFiles.length,
      fileTypes: files.map(f => f.type)
    });
    
          if (imageFiles.length > 0) {
        setImages(prev => {
          const newImages = [...prev, ...imageFiles];
          console.log('✅ Изображения добавлены в форму через drag&drop. Новый список:', newImages);
          console.log('✅ Детали изображений:', newImages.map(img => ({
            name: img.name,
            type: img.type,
            size: img.size,
            isFile: img instanceof File,
            lastModified: img.lastModified
          })));
          return newImages;
        });
      }
  };

  const removeImage = (index) => {
    console.log('🗑️ Удаление изображения по индексу:', index);
    setImages(prev => {
      const newImages = prev.filter((_, i) => i !== index);
      console.log('🗑️ Новый список изображений после удаления:', newImages);
      console.log('🗑️ Детали оставшихся изображений:', newImages.map(img => ({
        name: img.name,
        type: img.type,
        size: img.size,
        isFile: img instanceof File
      })));
      return newImages;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Начало обработки формы редактирования товара');
    setLoading(true);
    setError('');
    setSuccess('');
    setUploadProgress(0); // Сбрасываем прогресс

    try {
      // Логируем исходные данные формы
      console.log('📋 Исходные данные формы:', formData);
      console.log('🖼️ Изображения для отправки:', images);
      console.log('🖼️ Детали изображений:', images.map(img => ({
        name: img.name,
        type: img.type,
        size: img.size,
        isFile: img instanceof File
      })));
      
      // Проверяем обязательные поля
      const requiredFieldsList = ['title', 'description', 'price_per_day', 'category_id', 'quantity', 'available_quantity'];
      const missingFields = requiredFieldsList.filter(field => {
        const value = formData[field];
        return value === '' || value === null || value === undefined;
      });
      
      if (missingFields.length > 0) {
        throw new Error(`Необходимо заполнить все обязательные поля: ${missingFields.join(', ')}`);
      }
      
      console.log('✅ Все обязательные поля заполнены');
      
      // Проверяем размер файлов (если изображения выбраны)
      if (images.length > 0) {
        const totalFileSize = images.reduce((total, img) => total + (img instanceof File ? img.size : 0), 0);
        const maxFileSize = 50 * 1024 * 1024; // 50 MB
        const warningFileSize = 10 * 1024 * 1024; // 10 MB
        
        if (totalFileSize > maxFileSize) {
          throw new Error(`Общий размер файлов (${(totalFileSize / 1024 / 1024).toFixed(2)} MB) превышает максимально допустимый (50 MB)`);
        }
        
        if (totalFileSize > warningFileSize) {
          console.warn('⚠️ Большие файлы могут замедлить загрузку:', (totalFileSize / 1024 / 1024).toFixed(2), 'MB');
        }
        
        console.log('📏 Общий размер файлов:', (totalFileSize / 1024 / 1024).toFixed(2), 'MB');
      } else {
        console.log('📷 Изображения не выбраны - пропускаем проверку размера файлов');
      }
      
      // Проверяем корректность данных формы
      console.log('🔍 Проверка корректности данных формы перед отправкой:');
      Object.entries(formData).forEach(([key, value]) => {
        console.log(`  ${key}: ${value} (${typeof value})`);
      });
      
      // Создаем FormData для отправки файлов
      const formDataToSend = new FormData();
      
      // Добавляем данные продукта
      Object.keys(formData).forEach(key => {
        const value = formData[key];
        // Проверяем, что значение не пустое и не undefined
        if (value !== null && value !== undefined && value !== '') {
          formDataToSend.append(key, value);
          console.log(`📝 Добавлено поле в FormData: ${key} = ${value}`);
        } else {
          // Для обязательных полей устанавливаем значения по умолчанию
          if (key === 'deposit_amount' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, '0');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = 0`);
          } else if (key === 'min_rental_days' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, '1');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = 1`);
          } else if (key === 'delivery_cost' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, '0');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = 0`);
          } else if (key === 'delivery_radius' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, '10');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = 10`);
          } else if (key === 'quantity' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, '1');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = 1`);
          } else if (key === 'available_quantity' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, '1');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = 1`);
          } else if (key === 'delivery_type' && (value === '' || value === null || value === undefined)) {
            formDataToSend.append(key, 'pickup');
            console.log(`📝 Добавлено поле по умолчанию: ${key} = pickup`);
          } else if (key === 'pickup_address' && (value === '' || value === null || value === undefined)) {
            // Пропускаем пустой адрес, так как он не обязательный
            console.log(`⚠️ Пропущено необязательное поле: ${key} = ${value}`);
          } else if (key === 'description' && (value === '' || value === null || value === undefined)) {
            // Отправляем пустое описание как пустую строку, так как сервер требует это поле
            formDataToSend.append(key, '');
            console.log(`📝 Добавлено пустое поле description в FormData`);
          } else {
            console.log(`⚠️ Пропущено пустое поле: ${key} = ${value}`);
          }
        }
      });

      // Добавляем габариты и вес
      if (dimensionFields.length > 0) {
        const dim = {};
        dimensionFields.forEach(f => {
          const v = dimensions[f.field_key];
          if (v !== undefined && v !== '') {
            dim[f.field_key] = parseFloat(v);
          }
        });
        formDataToSend.append('dimensions', JSON.stringify(dim));
      }
      if (weight !== '') {
        formDataToSend.append('weight', weight);
      }

      // Добавляем изображения
      if (images.length > 0) {
        images.forEach((image, index) => {
          if (image instanceof File) {
            // Используем только поле 'images' для совместимости с backend
            formDataToSend.append('images', image);
            console.log(`🖼️ Добавлено изображение в FormData: ${image.name} (${image.type}, ${image.size} байт)`);
          } else {
            console.warn('⚠️ Пропущено изображение, которое не является файлом:', image);
          }
        });
        console.log(`📊 Всего добавлено изображений: ${images.filter(img => img instanceof File).length}`);
      } else {
        console.log('📷 Изображения не выбраны');
      }

      // Логируем содержимое FormData
      console.log('📤 Отправляемые данные товара:', {
        productId: product.id,
        formDataKeys: Array.from(formDataToSend.keys()),
        formDataValues: Array.from(formDataToSend.entries())
      });
      
      // Детальное логирование FormData
      console.log('📋 Детальное содержимое FormData:');
      for (let [key, value] of formDataToSend.entries()) {
        if (value instanceof File) {
          console.log(`  ${key}: File(${value.name}, ${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      }
      
      // Проверяем, что все обязательные поля присутствуют
      const requiredFieldsInFormData = ['title', 'price_per_day', 'category_id', 'quantity', 'available_quantity', 'description'];
      const missingInFormData = requiredFieldsInFormData.filter(field => {
        const entries = Array.from(formDataToSend.entries());
        return !entries.some(([key]) => key === field);
      });
      
      if (missingInFormData.length > 0) {
        console.error('❌ В FormData отсутствуют обязательные поля:', missingInFormData);
        throw new Error(`В FormData отсутствуют обязательные поля: ${missingInFormData.join(', ')}`);
      } else {
        console.log('✅ Все обязательные поля присутствуют в FormData');
      }
      
      // Проверяем изображения (необязательные)
      const imageFields = Array.from(formDataToSend.entries()).filter(([key]) => key === 'images');
      
      if (imageFields.length > 0) {
        console.log(`✅ Изображения добавлены в FormData: ${imageFields.length} записей`);
        
        // Проверяем, что все изображения корректно добавлены
        if (images.length > 0) {
          const fileImages = images.filter(img => img instanceof File);
          const addedImages = imageFields.filter(([key, value]) => value instanceof File);
          
          if (fileImages.length !== addedImages.length) {
            console.warn(`⚠️ Количество изображений не совпадает: выбрано ${fileImages.length}, добавлено в FormData ${addedImages.length}`);
          } else {
            console.log(`✅ Все ${fileImages.length} изображений корректно добавлены в FormData`);
          }
        }
      } else {
        console.log('ℹ️ Изображения не добавлены (необязательно)');
      }
      
      // Проверяем размер FormData
      console.log('📏 Размер FormData:', formDataToSend.entries().length, 'полей');
      console.log('📏 Ключи FormData:', Array.from(formDataToSend.keys()));
      
      // Финальная проверка FormData перед отправкой
      console.log('🔍 Финальная проверка FormData перед отправкой:');
      const formDataEntries = Array.from(formDataToSend.entries());
      formDataEntries.forEach(([key, value], index) => {
        if (value instanceof File) {
          console.log(`  ${index + 1}. ${key}: File(${value.name}, ${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${index + 1}. ${key}: ${value}`);
        }
      });
      
      // Проверяем, что все поля корректно добавлены
      const expectedFields = ['title', 'description', 'price_per_day', 'category_id', 'quantity', 'available_quantity', 'deposit_amount', 'min_rental_days', 'delivery_type', 'delivery_cost', 'delivery_radius'];
      const actualFields = formDataEntries.map(([key]) => key);
      const missingExpectedFields = expectedFields.filter(field => !actualFields.includes(field));
      
      if (missingExpectedFields.length > 0) {
        console.warn('⚠️ В FormData отсутствуют некоторые поля:', missingExpectedFields);
      } else {
        console.log('✅ Все ожидаемые поля присутствуют в FormData');
      }
      
      // Логируем информацию об изображениях (если есть)
      const allImageEntries = Array.from(formDataToSend.entries()).filter(([key]) => key === 'images');
      console.log('🖼️ Количество записей изображений в FormData:', allImageEntries.length);
      if (allImageEntries.length > 0) {
        console.log('🖼️ Детали изображений в FormData:');
        allImageEntries.forEach(([key, value], index) => {
          if (value instanceof File) {
            console.log(`  ${index + 1}. ${key}: ${value.name} (${value.type}, ${value.size} байт)`);
          } else {
            console.log(`  ${index + 1}. ${key}: Не файл: ${value}`);
          }
        });
      }
      
      // Проверяем все поля FormData
      console.log('📋 Все поля FormData:');
      const allFormDataEntries = Array.from(formDataToSend.entries());
      allFormDataEntries.forEach(([key, value], index) => {
        if (value instanceof File) {
          console.log(`  ${index + 1}. ${key}: File(${value.name}, ${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`  ${index + 1}. ${key}: ${value}`);
        }
      });

      // Симулируем прогресс загрузки
      const startTime = Date.now();
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);
      
      console.log('⏱️ Начало загрузки:', new Date().toLocaleTimeString());

      const response = await sellerAPI.updateProduct(product.id, formDataToSend);
      
      // Останавливаем симуляцию прогресса
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      const endTime = Date.now();
      const uploadDuration = endTime - startTime;
      
      console.log('⏱️ Завершение загрузки:', new Date().toLocaleTimeString());
      console.log('⏱️ Время загрузки:', uploadDuration, 'мс');
      
      console.log('📡 Ответ от сервера:', response.data);
      console.log('📡 Статус ответа:', response.status);
      console.log('📡 Заголовки ответа:', response.headers);
      
      if (response.data.success) {
        setSuccess('Товар успешно обновлен!');
        console.log('✅ Товар успешно обновлен');
        
        // Уведомляем родительский компонент об обновлении товара
        if (onProductUpdated) {
          console.log('📡 Уведомляем родительский компонент об обновлении товара:', response.data.product);
          onProductUpdated(response.data.product);
        }
        
        // Закрываем модальное окно через 2 секунды
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        console.warn('⚠️ Сервер вернул неуспешный ответ:', response.data);
        console.warn('⚠️ Статус ответа:', response.status);
      }
    } catch (error) {
      console.error('❌ Ошибка при обновлении товара:', error);
      console.error('❌ Детали ошибки:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        method: error.config?.method,
        requestData: error.config?.data,
        stack: error.stack
      });
      
      // Попробуем извлечь более детальную информацию об ошибке
      let errorMessage = 'Ошибка при обновлении товара';
      
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        errorMessage = 'Превышено время ожидания ответа от сервера. Возможно, сервер перегружен или файлы слишком большие. Попробуйте еще раз или обратитесь к администратору.';
        console.log('⏰ Ошибка таймаута:', {
          code: error.code,
          message: error.message,
          config: error.config
        });
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.response?.status) {
        errorMessage = `HTTP ${error.response.status}: ${error.response.statusText || 'Ошибка запроса'}`;
      }
      
      console.log('📝 Итоговое сообщение об ошибке:', errorMessage);
      setError(errorMessage);
    } finally {
      console.log('🏁 Завершение обработки формы (установка loading = false)');
      setLoading(false);
      // Сбрасываем прогресс через 2 секунды
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  if (!isOpen || !product) return null;

  return (
    <ModalOverlay onClick={() => {
      console.log('🚪 Закрытие модального окна редактирования товара (клик по overlay)');
      onClose();
    }}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            Редактировать товар
            {images.length > 0 && (
              <span style={{ fontSize: '0.8rem', color: '#6c757d', fontWeight: 'normal', marginLeft: '10px' }}>
                (с {images.length} файл{images.length === 1 ? 'ом' : images.length < 5 ? 'ами' : 'ами'})
              </span>
            )}
            {loading && uploadProgress > 0 && uploadProgress < 100 && (
              <span style={{ fontSize: '0.8rem', color: '#27ae60', fontWeight: 'normal', marginLeft: '10px' }}>
                ⏱️ {uploadProgress}%
              </span>
            )}
            {loading && uploadProgress === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#ffc107', fontWeight: 'normal', marginLeft: '10px' }}>
                🔄 Подготовка...
              </span>
            )}
            {loading && uploadProgress === 100 && (
              <span style={{ fontSize: '0.8rem', color: '#28a745', fontWeight: 'normal', marginLeft: '10px' }}>
                ✅ Готово!
              </span>
            )}
            {!loading && images.length > 0 && (
              <span style={{ fontSize: '0.8rem', color: '#17a2b8', fontWeight: 'normal', marginLeft: '10px' }}>
                📁 Готов к отправке
              </span>
            )}
            {!loading && images.length === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#6c757d', fontWeight: 'normal', marginLeft: '10px' }}>
                📝 Только текст
              </span>
            )}
            {error && error.includes('время ожидания') && (
              <span style={{ fontSize: '0.8rem', color: '#dc3545', fontWeight: 'normal', marginLeft: '10px' }}>
                ⚠️ Таймаут
              </span>
            )}
            {success && (
              <span style={{ fontSize: '0.8rem', color: '#28a745', fontWeight: 'normal', marginLeft: '10px' }}>
                ✅ Успешно
              </span>
            )}
            {!loading && !error && !success && images.length === 0 && (
              <span style={{ fontSize: '0.8rem', color: '#6c757d', fontWeight: 'normal', marginLeft: '10px' }}>
                📝 Редактирование
              </span>
            )}
            {!loading && !error && !success && images.length > 0 && (
              <span style={{ fontSize: '0.8rem', color: '#17a2b8', fontWeight: 'normal', marginLeft: '10px' }}>
                📁 Готов к отправке
              </span>
            )}
          </ModalTitle>
          <CloseButton onClick={() => {
            console.log('🚪 Закрытие модального окна редактирования товара (кнопка X)');
            onClose();
          }}>&times;</CloseButton>
        </ModalHeader>
        
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>Название товара *</Label>
            <Input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              placeholder="Введите название товара"
            />
          </FormGroup>

          <FormGroup>
            <Label>Описание</Label>
            <TextArea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Опишите ваш товар"
            />
          </FormGroup>

          <FormGroup>
            <Label>Цена за день (₽) *</Label>
            <Input
              type="number"
              name="price_per_day"
              value={formData.price_per_day}
              onChange={handleInputChange}
              required
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </FormGroup>

          <FormGroup>
            <Label>Категория *</Label>
            <Select
              name="category_id"
              value={formData.category_id}
              onChange={handleInputChange}
              required
            >
              <option value="">Выберите категорию</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>Адрес самовывоза</Label>
            <div style={{ marginBottom: '8px' }}>
              <Input
                type="text"
                name="pickup_address"
                value={formData.pickup_address}
                onChange={handleInputChange}
                placeholder="Адрес, где можно забрать товар"
              />
            </div>
            {sellerAddresses.length > 0 && (
              <div style={{ marginBottom: '8px' }}>
                <small style={{ color: '#666', fontSize: '0.8rem', marginBottom: '4px', display: 'block' }}>
                  Или выберите из сохраненных адресов:
                </small>
                <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px', padding: '8px' }}>
                  {sellerAddresses.map(address => (
                    <div 
                      key={address.id} 
                      style={{ 
                        padding: '6px 8px', 
                        marginBottom: '4px', 
                        cursor: 'pointer',
                        backgroundColor: formData.pickup_address === address.address ? '#e3f2fd' : '#f5f5f5',
                        borderRadius: '4px',
                        border: formData.pickup_address === address.address ? '1px solid #2196f3' : '1px solid transparent'
                      }}
                      onClick={() => setFormData(prev => ({ ...prev, pickup_address: address.address }))}
                    >
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{address.name}</div>
                      <div style={{ fontSize: '0.8rem', color: '#666' }}>{address.address}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <small style={{ color: '#666', fontSize: '0.8rem' }}>
              💡 Вы можете добавить адреса в настройках магазина для быстрого выбора
            </small>
          </FormGroup>

          <FormGroup>
            <Label>Сумма залога (₽)</Label>
            <Input
              type="number"
              name="deposit_amount"
              value={formData.deposit_amount}
              onChange={handleInputChange}
              min="0"
              step="0.01"
              placeholder="0.00"
            />
          </FormGroup>

          <FormGroup>
            <Label>Минимальный срок аренды (дней)</Label>
            <Input
              type="number"
              name="min_rental_days"
              value={formData.min_rental_days}
              onChange={handleInputChange}
              min="1"
              placeholder="1"
            />
          </FormGroup>

          <FormGroup>
            <Label>Тип доставки</Label>
            <Select
              name="delivery_type"
              value={formData.delivery_type}
              onChange={handleInputChange}
            >
              <option value="pickup">Только самовывоз</option>
              <option value="delivery">Только доставка</option>
              <option value="both">Самовывоз и доставка</option>
            </Select>
          </FormGroup>

          {(formData.delivery_type === 'delivery' || formData.delivery_type === 'both') && (
            <>
              <FormGroup>
                <Label>Стоимость доставки (₽)</Label>
                <Input
                  type="number"
                  name="delivery_cost"
                  value={formData.delivery_cost}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </FormGroup>

              <FormGroup>
                <Label>Радиус доставки (км)</Label>
                <Input
                  type="number"
                  name="delivery_radius"
                  value={formData.delivery_radius}
                  onChange={handleInputChange}
                  min="1"
                  placeholder="10"
                />
              </FormGroup>
            </>
          )}



          <FormGroup>
            <Label>Общее количество товара (шт.) *</Label>
            <Input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              required
              min="1"
              placeholder="1"
              title="Общее количество единиц товара"
            />
          </FormGroup>

          <FormGroup>
            <Label>Доступное количество (шт.) *</Label>
            <Input
              type="number"
              name="available_quantity"
              value={formData.available_quantity}
              onChange={handleInputChange}
              required
              min="0"
              max={formData.quantity || undefined}
              placeholder="1"
              title="Количество единиц товара, доступных для аренды"
            />
          </FormGroup>

          <FormGroup>
            <Label>Фотографии товара</Label>
            <div style={{ fontSize: '0.8rem', color: '#6c757d', marginBottom: '10px' }}>
              💡 Рекомендуется: до 5 MB на файл, максимум 50 MB общий
            </div>
            <FileUploadArea
              className={dragOver ? 'drag-over' : ''}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('image-upload').click()}
            >
                          <div>📷 Перетащите изображения сюда или нажмите для выбора</div>
            <UploadText>Поддерживаются форматы: JPG, PNG, GIF</UploadText>
            <UploadText style={{ fontSize: '0.8rem', color: '#6c757d', marginTop: '5px' }}>
              Максимальный размер: 50 MB, рекомендуемый: до 5 MB на файл
            </UploadText>
            </FileUploadArea>
            <FileInput
              id="image-upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
            />
            
            {images.length > 0 && (
              <div>
                <div style={{ fontSize: '0.8rem', color: '#6c757d', marginBottom: '10px' }}>
                  📊 Выбрано файлов: {images.length}, общий размер: {
                    (images.reduce((total, img) => total + (img instanceof File ? img.size : 0), 0) / 1024 / 1024).toFixed(2)
                  } MB
                </div>
                {(() => {
                  const totalSize = images.reduce((total, img) => total + (img instanceof File ? img.size : 0), 0);
                  const warningSize = 10 * 1024 * 1024; // 10 MB
                  if (totalSize > warningSize) {
                    return (
                      <div style={{ fontSize: '0.8rem', color: '#ffc107', marginBottom: '10px', padding: '8px', background: '#fff3cd', borderRadius: '4px' }}>
                        ⚠️ Внимание: большие файлы могут замедлить загрузку
                      </div>
                    );
                  }
                  return null;
                })()}
                <ImagePreview>
                  {images.map((image, index) => (
                    <ImageItem key={index}>
                      <Image src={URL.createObjectURL(image)} alt={`Изображение ${index + 1}`} />
                      <RemoveImage onClick={() => removeImage(index)}>×</RemoveImage>
                    </ImageItem>
                  ))}
                </ImagePreview>
              </div>
            )}
          </FormGroup>

          {error && (
            <div>
              <ErrorMessage>{error}</ErrorMessage>
              {(error.includes('время ожидания') || error.includes('timeout')) && (
                <RetryButton onClick={handleSubmit} disabled={loading}>
                  🔄 Попробовать снова
                </RetryButton>
              )}
            </div>
          )}
          {success && <SuccessMessage>{success}</SuccessMessage>}
          
          {loading && uploadProgress > 0 && (
            <div>
              <ProgressBar>
                <ProgressFill progress={uploadProgress} />
              </ProgressBar>
              <ProgressText>
                {uploadProgress < 100 ? `Загрузка... ${uploadProgress}%` : 'Загрузка завершена!'}
              </ProgressText>
              {uploadProgress >= 100 && (
                <ProgressText style={{ color: '#28a745' }}>
                  ✅ Загрузка успешно завершена!
                </ProgressText>
              )}
            </div>
          )}

          <ButtonGroup>
            <Button type="button" className="secondary" onClick={() => {
              console.log('🚪 Закрытие модального окна редактирования товара (кнопка Отмена)');
              onClose();
            }}>
              Отмена
            </Button>
            <Button type="submit" className="primary" disabled={loading} onClick={() => {
              if (!loading) {
                console.log('💾 Нажата кнопка "Сохранить изменения"');
              }
            }}>
              {loading ? (
                uploadProgress > 0 ? `Сохранение... ${uploadProgress}%` : 'Сохранение...'
              ) : (
                images.length > 0 ? 'Сохранить изменения с файлами' : 'Сохранить изменения'
              )}
            </Button>
          </ButtonGroup>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default EditProductModal; 