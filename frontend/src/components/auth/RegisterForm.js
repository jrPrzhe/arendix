import React, { useState } from 'react';
import styled from 'styled-components';
import { useAuth } from '../../utils/authContext';
import { Link, useNavigate } from 'react-router-dom';
import { getDashboardRoute } from '../../utils/navigation';

const FormContainer = styled.div`
  max-width: 500px;
  margin: 0 auto;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h2`
  text-align: center;
  margin-bottom: 2rem;
  color: #333;
  font-size: 1.8rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const PasswordStrengthIndicator = styled.div`
  margin-top: 0.5rem;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  text-align: center;
  
  &.weak {
    background: #fed7d7;
    color: #c53030;
    border: 1px solid #feb2b2;
  }
  
  &.medium {
    background: #fef5e7;
    color: #c05621;
    border: 1px solid #fbd38d;
  }
  
  &.strong {
    background: #f0fff4;
    color: #22543d;
    border: 1px solid #9ae6b4;
  }
`;

const PasswordRequirements = styled.div`
  margin-top: 0.5rem;
  font-size: 0.8rem;
  color: #666;
  
  ul {
    margin: 0.25rem 0;
    padding-left: 1.5rem;
  }
  
  li {
    margin: 0.125rem 0;
  }
  
  .met {
    color: #38a169;
  }
  
  .unmet {
    color: #e53e3e;
  }
`;

const Label = styled.label`
  font-weight: 500;
  color: #555;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
  }

  &.error {
    border-color: #e53e3e;
  }
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #667eea;
  }

  &.error {
    border-color: #e53e3e;
  }
`;

const Button = styled.button`
  padding: 0.75rem;
  background: #10b981;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #059669;
  }

  &:disabled {
    background: #cbd5e0;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  color: #e53e3e;
  font-size: 0.875rem;
  text-align: center;
  margin-top: 0.5rem;
`;

const SuccessMessage = styled.div`
  color: #38a169;
  font-size: 0.875rem;
  text-align: center;
  margin-top: 0.5rem;
`;

const LinkText = styled.div`
  text-align: center;
  margin-top: 1rem;
  font-size: 0.875rem;
  color: #666;

  a {
    color: #10b981;
    text-decoration: none;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const TermsText = styled.div`
  font-size: 0.75rem;
  color: #666;
  text-align: center;
  margin-top: 1rem;
  line-height: 1.4;
`;

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    phone: '',
    role: 'client'
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');

  // Функция для проверки силы пароля
  const checkPasswordStrength = (password) => {
    if (!password) return '';
    
    let score = 0;
    const requirements = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      numbers: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    Object.values(requirements).forEach(met => {
      if (met) score++;
    });
    
    if (score <= 2) return 'weak';
    if (score <= 4) return 'medium';
    return 'strong';
  };

  // Функция для получения текста силы пароля
  const getPasswordStrengthText = (strength) => {
    switch (strength) {
      case 'weak': return 'Слабый пароль';
      case 'medium': return 'Средний пароль';
      case 'strong': return 'Сильный пароль';
      default: return '';
    }
  };

  // Функция для проверки требований к паролю
  const getPasswordRequirements = (password) => {
    return [
      { text: 'Минимум 8 символов', met: password.length >= 8 },
      { text: 'Строчные буквы (a-z)', met: /[a-z]/.test(password) },
      { text: 'Заглавные буквы (A-Z)', met: /[A-Z]/.test(password) },
      { text: 'Цифры (0-9)', met: /\d/.test(password) },
      { text: 'Специальные символы (!@#$%^&*)', met: /[!@#$%^&*(),.?":{}|<>]/.test(password) }
    ];
  };

  const { register, error: authError, clearError } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Проверяем силу пароля при изменении
    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value));
    }
    
    // Очищаем ошибки при изменении
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Очищаем общую ошибку аутентификации
    if (authError) {
      clearError();
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Email
    if (!formData.email) {
      newErrors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    // Пароль
    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Пароль должен содержать минимум 8 символов';
    } else if (passwordStrength === 'weak') {
      newErrors.password = 'Пароль слишком слабый. Используйте буквы, цифры и специальные символы';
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
    
    try {
      // Убираем confirmPassword из данных для отправки
      const { confirmPassword, ...registerData } = formData;
      
      const result = await register(registerData);
      
      if (result.success) {
        setSuccess(true);
        // Перенаправляем в соответствующий кабинет в зависимости от роли
        setTimeout(() => {
          const role = result.user?.role;
          const dashboardRoute = getDashboardRoute(role);
          navigate(dashboardRoute);
        }, 2000);
      }
    } catch (error) {
      console.error('Ошибка регистрации:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <FormContainer>
        <SuccessMessage>
          <h3>Регистрация успешна! 🎉</h3>
          <p>Вы будете перенаправлены в личный кабинет...</p>
        </SuccessMessage>
      </FormContainer>
    );
  }

  return (
    <FormContainer>
      <Title>Регистрация</Title>
      
      <Form onSubmit={handleSubmit}>
        <FormRow>
          <FormGroup>
            <Label htmlFor="first_name">Имя *</Label>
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
            <Label htmlFor="last_name">Фамилия *</Label>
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
        </FormRow>

        <FormGroup>
          <Label htmlFor="email">Email *</Label>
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
          <Label htmlFor="phone">Телефон</Label>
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

        <FormGroup>
          <Label htmlFor="role">Роль *</Label>
          <Select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            disabled={isLoading}
          >
            <option value="client">Клиент</option>
            <option value="seller">Продавец</option>
          </Select>
        </FormGroup>

        <FormRow>
          <FormGroup>
            <Label htmlFor="password">Пароль *</Label>
            <Input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
              placeholder="Минимум 8 символов"
              disabled={isLoading}
            />
            {errors.password && <ErrorMessage>{errors.password}</ErrorMessage>}
            
            {/* Индикатор силы пароля */}
            {formData.password && passwordStrength && (
              <PasswordStrengthIndicator className={passwordStrength}>
                {getPasswordStrengthText(passwordStrength)}
              </PasswordStrengthIndicator>
            )}
            
            {/* Требования к паролю */}
            {formData.password && (
              <PasswordRequirements>
                <strong>Требования к паролю:</strong>
                <ul>
                  {getPasswordRequirements(formData.password).map((req, index) => (
                    <li key={index} className={req.met ? 'met' : 'unmet'}>
                      {req.met ? '✓' : '✗'} {req.text}
                    </li>
                  ))}
                </ul>
              </PasswordRequirements>
            )}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="confirmPassword">Подтвердите пароль *</Label>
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
        </FormRow>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
        </Button>

        {authError && <ErrorMessage>{authError}</ErrorMessage>}
      </Form>

      <TermsText>
        Регистрируясь, вы соглашаетесь с нашими{' '}
        <Link to="/terms">Условиями использования</Link> и{' '}
        <Link to="/privacy">Политикой конфиденциальности</Link>
      </TermsText>

      <LinkText>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </LinkText>
      
      <LinkText>
        <Link to="/forgot-password">Забыли пароль?</Link>
      </LinkText>
    </FormContainer>
  );
};

export default RegisterForm; 