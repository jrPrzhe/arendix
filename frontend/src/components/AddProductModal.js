import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { sellerAPI, categoriesAPI, sellersAPI } from '../utils/api';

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
  max-width: 600px;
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

const SuccessMessage = styled.div`
  color: #28a745;
  font-size: 0.9rem;
  margin-top: 5px;
`;

const AddProductModal = ({ isOpen, onClose, onProductAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_day: '',
    category_id: '',
    pickup_address: '',
    deposit_amount: '',
    min_rental_days: '',
    quantity: '1',
    delivery_type: 'pickup',
    delivery_cost: '',
    delivery_radius: '10'
  });
  
  const [categories, setCategories] = useState([]);
  const [sellerAddresses, setSellerAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [images, setImages] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [dimensionFields, setDimensionFields] = useState([]);
  const [dimensions, setDimensions] = useState({});
  const [weight, setWeight] = useState('');
  const [weightOptional, setWeightOptional] = useState(true);

  // Загрузка категорий и адресов при открытии модального окна
  useEffect(() => {
    if (isOpen) {
      loadCategories();
      loadSellerAddresses();
    }
  }, [isOpen]);

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getCategories();
      if (response.data.success) {
        setCategories(response.data.categories);
      }
    } catch (error) {
      console.error('Ошибка загрузки категорий:', error);
    }
  };

  const loadCategoryDimensions = async (categoryId) => {
    if (!categoryId) {
      setDimensionFields([]);
      setDimensions({});
      return;
    }
    try {
      const resp = await categoriesAPI.getCategoryDimensions(categoryId);
      if (resp.data.success) {
        setDimensionFields(resp.data.fields || []);
        setWeightOptional(resp.data.weight_optional !== false);
        // Сбрасываем значения при смене категории
        const init = {};
        (resp.data.fields || []).forEach(f => { init[f.field_key] = ''; });
        setDimensions(init);
      }
    } catch (e) {
      console.error('Ошибка загрузки габаритов категории:', e);
      setDimensionFields([]);
    }
  };

  const loadSellerAddresses = async () => {
    try {
      const response = await sellersAPI.getAddresses();
      if (response.data.success) {
        const addresses = response.data.addresses || [];
        setSellerAddresses(addresses);
        
        // Автоподстановка адреса при создании нового товара
        if (addresses.length > 0 && !formData.pickup_address) {
          // Берем первый адрес (основной) и подставляем его автоматически
          const primaryAddress = addresses[0];
          setFormData(prev => ({ 
            ...prev, 
            pickup_address: primaryAddress.address 
          }));
        }
      }
    } catch (error) {
      console.error('Ошибка загрузки адресов продавца:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'category_id') {
      loadCategoryDimensions(value);
    }
  };

  const handleDimensionChange = (e, key) => {
    const raw = e.target.value;
    // Разрешаем только числа и одну точку
    const cleaned = raw.replace(/[^0-9.]/g, '');
    setDimensions(prev => ({ ...prev, [key]: cleaned }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length > 0) {
      setImages(prev => [...prev, ...imageFiles]);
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
    
    if (imageFiles.length > 0) {
      setImages(prev => [...prev, ...imageFiles]);
    }
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Создаем FormData для отправки файлов
      const formDataToSend = new FormData();
      
      // Добавляем данные товара
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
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
      images.forEach((image, index) => {
        formDataToSend.append('images', image);
      });

      const response = await sellerAPI.createProduct(formDataToSend);
      if (response.data.success) {
        setSuccess('Товар успешно добавлен!');
        setFormData({
          title: '',
          description: '',
          price_per_day: '',
          category_id: '',
          pickup_address: '',
          deposit_amount: '',
          min_rental_days: '',
          quantity: '1',
          delivery_type: 'pickup',
          delivery_cost: '',
          delivery_radius: '10'
        });
        setImages([]);
        setDimensionFields([]);
        setDimensions({});
        setWeight('');
        
        // Уведомляем родительский компонент о добавлении товара
        if (onProductAdded) {
          onProductAdded(response.data.product);
        }
        
        // Закрываем модальное окно через 2 секунды
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка при добавлении товара');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Добавить новый товар</ModalTitle>
          <CloseButton onClick={onClose}>&times;</CloseButton>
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

          {/* Динамические поля габаритов */}
          {formData.category_id && dimensionFields.length > 0 && (
            <FormGroup>
              <Label>Габариты</Label>
              {dimensionFields.map((field) => (
                <div key={field.field_key}>
                  <Label>
                    {field.label}{field.required ? ' *' : ''}
                  </Label>
                  <Input
                    type="text"
                    inputMode="decimal"
                    pattern="^\\d{1,4}(\\.\\d{1,2})?$"
                    placeholder={`0 ${field.unit || 'см'}`}
                    value={dimensions[field.field_key] || ''}
                    onChange={(e) => handleDimensionChange(e, field.field_key)}
                  />
                </div>
              ))}
            </FormGroup>
          )}

          {/* Вес (опционально) */}
          <FormGroup>
            <Label>Вес{weightOptional ? ' (опционально)' : ' *'}</Label>
            <Input
              type="text"
              inputMode="decimal"
              pattern="^\\d{1,4}(\\.\\d{1,2})?$"
              placeholder="0 кг"
              value={weight}
              onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))}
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
            <Label>Количество товара (шт.) *</Label>
            <Input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleInputChange}
              required
              min="1"
              placeholder="1"
              title="Укажите количество единиц товара, доступных для аренды"
            />
          </FormGroup>

          <FormGroup>
            <Label>Фотографии товара</Label>
            <div
              style={{
                border: `2px dashed ${dragOver ? '#27ae60' : '#ddd'}`,
                borderRadius: '8px',
                padding: '20px',
                textAlign: 'center',
                backgroundColor: dragOver ? '#f8fff9' : '#f8f9fa',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('image-upload').click()}
            >
              <input
                id="image-upload"
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📷</div>
              <div style={{ color: '#666', marginBottom: '8px' }}>
                Перетащите изображения сюда или кликните для выбора
              </div>
              <div style={{ fontSize: '0.8rem', color: '#999' }}>
                Поддерживаются форматы: JPG, PNG, GIF
              </div>
            </div>
            
            {images.length > 0 && (
              <div style={{ marginTop: '15px' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px' }}>
                  Выбранные изображения ({images.length}):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px' }}>
                  {images.map((image, index) => (
                    <div key={index} style={{ position: 'relative' }}>
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`Preview ${index + 1}`}
                        style={{
                          width: '100%',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: '4px',
                          border: '1px solid #ddd'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        style={{
                          position: 'absolute',
                          top: '-5px',
                          right: '-5px',
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </FormGroup>

          {error && <ErrorMessage>{error}</ErrorMessage>}
          {success && <SuccessMessage>{success}</SuccessMessage>}

          <ButtonGroup>
            <Button type="button" className="secondary" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" className="primary" disabled={loading}>
              {loading ? 'Добавление...' : 'Добавить товар'}
            </Button>
          </ButtonGroup>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default AddProductModal; 