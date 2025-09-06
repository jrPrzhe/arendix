import React, { useState } from 'react';
import styled from 'styled-components';
import { FaUser, FaEnvelope, FaLock, FaPhone, FaStore } from 'react-icons/fa';

const FormContainer = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 500px;
`;

const Title = styled.h2`
  text-align: center;
  color: #1f2937;
  margin-bottom: 2rem;
  font-size: 1.8rem;
  font-weight: 600;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: #374151;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 0.75rem 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
  
  &.error {
    border-color: #ef4444;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
  }
`;

const ErrorMessage = styled.div`
  color: #ef4444;
  font-size: 0.8rem;
  margin-top: 0.25rem;
`;

const SubmitButton = styled.button`
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 1rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 1rem;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const LoadingSpinner = styled.div`
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #ffffff;
  border-radius: 50%;
  border-top-color: transparent;
  animation: spin 1s ease-in-out infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const SuccessMessage = styled.div`
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 1rem;
`;

const StoreNameInfo = styled.div`
  background: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: #92400e;
  
  h4 {
    margin: '0 0 0.5rem 0';
    font-size: 1rem;
    font-weight: 600;
  }
  
  ul {
    margin: 0.5rem 0 0 0;
    padding-left: 1.5rem;
  }
  
  li {
    margin-bottom: 0.25rem;
  }
`;

const SellerRegistrationForm = ({ onSuccess, onSwitchToClient }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    store_name: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Email
    if (!formData.email) {
      newErrors.email = 'Email обязателен';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    // Пароль
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    }

    // Подтверждение пароля
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Подтвердите пароль';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }

    // Имя
    if (!formData.first_name) {
      newErrors.first_name = 'Имя обязательно';
    } else if (formData.first_name.length < 2) {
      newErrors.first_name = 'Имя должно содержать минимум 2 символа';
    }

    // Фамилия
    if (!formData.last_name) {
      newErrors.last_name = 'Фамилия обязательна';
    } else if (formData.last_name.length < 2) {
      newErrors.last_name = 'Фамилия должна содержать минимум 2 символа';
    }

    // Название магазина (обязательно для продавцов)
    if (!formData.store_name) {
      newErrors.store_name = 'Название магазина обязательно для продавцов';
    } else if (formData.store_name.length < 3) {
      newErrors.store_name = 'Название магазина должно содержать минимум 3 символа';
    } else if (formData.store_name.length > 100) {
      newErrors.store_name = 'Название магазина не должно превышать 100 символов';
    }

    // Телефон (опционально)
    if (formData.phone && !/^[+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Введите корректный номер телефона';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setSuccessMessage('');

    try {
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          role: 'seller'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage('Регистрация успешна! Теперь вы можете войти в систему.');
        setFormData({
          email: '',
          password: '',
          confirmPassword: '',
          first_name: '',
          last_name: '',
          store_name: '',
          phone: ''
        });
        
        if (onSuccess) {
          onSuccess(data);
        }
      } else {
        setErrors({ submit: data.error || 'Ошибка регистрации' });
      }
    } catch (error) {
      setErrors({ submit: 'Ошибка сети. Попробуйте еще раз.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FormContainer>
      <Title>Регистрация продавца</Title>
      
      <StoreNameInfo>
        <h4>ℹ️ Важная информация</h4>
        <p>После регистрации вам потребуется пройти верификацию магазина для полного доступа к системе.</p>
        <ul>
          <li>✅ Значок верифицированного магазина</li>
          <li>✅ Повышенное доверие покупателей</li>
          <li>✅ Приоритет в поиске и рекомендациях</li>
        </ul>
      </StoreNameInfo>
      
      {successMessage && (
        <SuccessMessage>
          {successMessage}
        </SuccessMessage>
      )}

      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="email">
            <FaEnvelope style={{ marginRight: '0.5rem' }} />
            Email *
          </Label>
          <Input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
            placeholder="Введите ваш email"
            disabled={isLoading}
          />
          {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="password">
            <FaLock style={{ marginRight: '0.5rem' }} />
            Пароль *
          </Label>
          <Input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={errors.password ? 'error' : ''}
            placeholder="Введите пароль"
            disabled={isLoading}
          />
          {errors.password && <ErrorMessage>{errors.password}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="confirmPassword">
            <FaLock style={{ marginRight: '0.5rem' }} />
            Подтвердите пароль *
          </Label>
          <Input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={errors.confirmPassword ? 'error' : ''}
            placeholder="Повторите пароль"
            disabled={isLoading}
          />
          {errors.confirmPassword && <ErrorMessage>{errors.confirmPassword}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="first_name">
            <FaUser style={{ marginRight: '0.5rem' }} />
            Имя *
          </Label>
          <Input
            type="text"
            id="first_name"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className={errors.first_name ? 'error' : ''}
            placeholder="Введите ваше имя"
            disabled={isLoading}
          />
          {errors.first_name && <ErrorMessage>{errors.first_name}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="last_name">
            <FaUser style={{ marginRight: '0.5rem' }} />
            Фамилия *
          </Label>
          <Input
            type="text"
            id="last_name"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className={errors.last_name ? 'error' : ''}
            placeholder="Введите вашу фамилию"
            disabled={isLoading}
          />
          {errors.last_name && <ErrorMessage>{errors.last_name}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="store_name">
            <FaStore style={{ marginRight: '0.5rem' }} />
            Название магазина *
          </Label>
          <Input
            type="text"
            id="store_name"
            name="store_name"
            value={formData.store_name}
            onChange={handleChange}
            className={errors.store_name ? 'error' : ''}
            placeholder="Введите название вашего магазина"
            disabled={isLoading}
          />
          {errors.store_name && <ErrorMessage>{errors.store_name}</ErrorMessage>}
        </FormGroup>

        <FormGroup>
          <Label htmlFor="phone">
            <FaPhone style={{ marginRight: '0.5rem' }} />
            Телефон
          </Label>
          <Input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={errors.phone ? 'error' : ''}
            placeholder="+7 (999) 123-45-67"
            disabled={isLoading}
          />
          {errors.phone && <ErrorMessage>{errors.phone}</ErrorMessage>}
        </FormGroup>

        {errors.submit && <ErrorMessage>{errors.submit}</ErrorMessage>}

        <SubmitButton type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <LoadingSpinner />
              Регистрация...
            </>
          ) : (
            'Зарегистрироваться как продавец'
          )}
        </SubmitButton>
      </Form>

      <div style={{ 
        textAlign: 'center', 
        marginTop: '1.5rem',
        padding: '1rem',
        background: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0'
      }}>
        <p style={{ margin: '0 0 1rem 0', color: '#64748b' }}>
          Хотите стать клиентом?
        </p>
        <button
          type="button"
          onClick={onSwitchToClient}
          style={{
            background: 'none',
            border: '1px solid #3b82f6',
            color: '#3b82f6',
            padding: '0.5rem 1rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.9rem',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#3b82f6';
            e.target.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'none';
            e.target.style.color = '#3b82f6';
          }}
        >
          Перейти к регистрации клиента
        </button>
      </div>
    </FormContainer>
  );
};

export default SellerRegistrationForm;
