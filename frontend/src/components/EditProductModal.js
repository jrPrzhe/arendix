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

const SuccessMessage = styled.div`
  color: #28a745;
  font-size: 0.9rem;
  margin-top: 5px;
`;

const EditProductModal = ({ isOpen, onClose, product, onProductUpdated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_day: '',
    category_id: '',
    pickup_address: '',
    deposit_amount: '',
    min_rental_days: '',
    quantity: '',
    available_quantity: '',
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

  // Загрузка категорий и адресов при открытии модального окна
  useEffect(() => {
    if (isOpen) {
      loadCategories();
      loadSellerAddresses();
    }
  }, [isOpen]);

  // Заполнение формы при изменении продукта
  useEffect(() => {
    if (product) {
      setFormData({
        title: product.title || '',
        description: product.description || '',
        price_per_day: product.price_per_day || '',
        category_id: product.category_id || '',
        pickup_address: product.pickup_address || '',
        deposit_amount: product.deposit_amount || '',
        min_rental_days: product.min_rental_days || '',
        quantity: product.quantity || '1',
        available_quantity: product.available_quantity || product.quantity || '1',
        delivery_type: product.delivery_type || 'pickup',
        delivery_cost: product.delivery_cost || '',
        delivery_radius: product.delivery_radius || '10'
      });
    }
  }, [product]);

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

  const loadSellerAddresses = async () => {
    try {
      const response = await sellersAPI.getAddresses();
      if (response.data.success) {
        setSellerAddresses(response.data.addresses || []);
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
      
      // Добавляем данные продукта
      Object.keys(formData).forEach(key => {
        if (formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Добавляем изображения
      images.forEach((image, index) => {
        formDataToSend.append(`images`, image);
      });

      const response = await sellerAPI.updateProduct(product.id, formDataToSend);
      
      if (response.data.success) {
        setSuccess('Товар успешно обновлен!');
        
        // Уведомляем родительский компонент об обновлении товара
        if (onProductUpdated) {
          onProductUpdated(response.data.product);
        }
        
        // Закрываем модальное окно через 2 секунды
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Ошибка при обновлении товара');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !product) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>Редактировать товар</ModalTitle>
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
            <FileUploadArea
              className={dragOver ? 'drag-over' : ''}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('image-upload').click()}
            >
              <div>📷 Перетащите изображения сюда или нажмите для выбора</div>
              <UploadText>Поддерживаются форматы: JPG, PNG, GIF</UploadText>
            </FileUploadArea>
            <FileInput
              id="image-upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
            />
            
            {images.length > 0 && (
              <ImagePreview>
                {images.map((image, index) => (
                  <ImageItem key={index}>
                    <Image src={URL.createObjectURL(image)} alt={`Изображение ${index + 1}`} />
                    <RemoveImage onClick={() => removeImage(index)}>×</RemoveImage>
                  </ImageItem>
                ))}
              </ImagePreview>
            )}
          </FormGroup>

          {error && <ErrorMessage>{error}</ErrorMessage>}
          {success && <SuccessMessage>{success}</SuccessMessage>}

          <ButtonGroup>
            <Button type="button" className="secondary" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" className="primary" disabled={loading}>
              {loading ? 'Сохранение...' : 'Сохранить изменения'}
            </Button>
          </ButtonGroup>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default EditProductModal; 