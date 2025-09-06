import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { bookingsAPI, productsAPI } from '../utils/api';
import { useAuth } from '../utils/authContext';

const Container = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
`;

const Title = styled.h1`
  color: #1f2937;
  margin-bottom: 2rem;
`;

const Form = styled.form`
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #374151;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  
  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const Button = styled.button`
  background: #2563eb;
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
  
  &:hover {
    background: #1d4ed8;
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

function CreateTestBooking() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    product_id: '',
    start_date: '',
    end_date: '',
    total_days: 1,
    daily_rate: 0,
    total_amount: 0,
    contractType: 'pickup', // Изменено с deliveryType на contractType
    deliveryAddress: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const response = await productsAPI.getProducts();
      if (response.data.success) {
        setProducts(response.data.products);
      }
    } catch (error) {
      console.error('Ошибка загрузки товаров:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Автоматический расчет дней и суммы
    if (name === 'start_date' || name === 'end_date') {
      if (formData.start_date && formData.end_date) {
        const start = new Date(formData.start_date);
        const end = new Date(formData.end_date);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        
        if (days > 0) {
          const selectedProduct = products.find(p => p.id === formData.product_id);
          const dailyRate = selectedProduct ? selectedProduct.price_per_day : 0;
          const totalAmount = days * dailyRate;
          
          setFormData(prev => ({
            ...prev,
            total_days: days,
            daily_rate: dailyRate,
            total_amount: totalAmount
          }));
        }
      }
    }

    if (name === 'product_id') {
      const selectedProduct = products.find(p => p.id === value);
      if (selectedProduct) {
        const days = formData.total_days || 1;
        const totalAmount = days * selectedProduct.price_per_day;
        
        setFormData(prev => ({
          ...prev,
          daily_rate: selectedProduct.price_per_day,
          total_amount: totalAmount
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setMessage({ type: 'error', text: 'Необходимо войти в систему' });
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('Создание черновика бронирования:', formData);
      
      const response = await bookingsAPI.createDraft(formData);
      
      if (response.data.success) {
        setMessage({ 
          type: 'success', 
          text: `Черновик бронирования создан! ID: ${response.data.booking.id}` 
        });
        
        // Очистка формы
        setFormData({
          product_id: '',
          start_date: '',
          end_date: '',
          total_days: 1,
          daily_rate: 0,
          total_amount: 0,
          contractType: 'pickup', // Изменено с deliveryType на contractType
          deliveryAddress: ''
        });
      } else {
        setMessage({ type: 'error', text: response.data.error });
      }
    } catch (error) {
      console.error('Ошибка создания бронирования:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || 'Ошибка создания бронирования' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Title>Создать тестовое бронирование</Title>
      
      {message && (
        <Message className={message.type}>
          {message.text}
        </Message>
      )}

      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Товар:</Label>
          <Select
            name="product_id"
            value={formData.product_id}
            onChange={handleInputChange}
            required
          >
            <option value="">Выберите товар</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.title} - {product.price_per_day} ₽/день
              </option>
            ))}
          </Select>
        </FormGroup>

        <FormGroup>
          <Label>Дата начала:</Label>
          <Input
            type="date"
            name="start_date"
            value={formData.start_date}
            onChange={handleInputChange}
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Дата окончания:</Label>
          <Input
            type="date"
            name="end_date"
            value={formData.end_date}
            onChange={handleInputChange}
            required
          />
        </FormGroup>

        <FormGroup>
          <Label>Количество дней: {formData.total_days}</Label>
        </FormGroup>

        <FormGroup>
          <Label>Стоимость за день: {formData.daily_rate} ₽</Label>
        </FormGroup>

        <FormGroup>
          <Label>Общая сумма: {formData.total_amount} ₽</Label>
        </FormGroup>

        <FormGroup>
          <Label>Тип доставки:</Label>
          <Select
            name="deliveryType"
            value={formData.deliveryType}
            onChange={handleInputChange}
            required
          >
            <option value="pickup">Самовывоз</option>
            <option value="delivery">Доставка</option>
          </Select>
        </FormGroup>

        {formData.deliveryType === 'delivery' && (
          <FormGroup>
            <Label>Адрес доставки:</Label>
            <Input
              type="text"
              name="deliveryAddress"
              value={formData.deliveryAddress}
              onChange={handleInputChange}
              placeholder="Введите адрес доставки"
              required
            />
          </FormGroup>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? 'Создание...' : 'Создать черновик'}
        </Button>
      </Form>
    </Container>
  );
}

export default CreateTestBooking; 