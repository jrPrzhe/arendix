import React, { useState } from 'react';
import styled from 'styled-components';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../utils/api';

const FormContainer = styled.div`
  max-width: 400px;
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

const Description = styled.p`
  text-align: center;
  color: #666;
  margin-bottom: 2rem;
  line-height: 1.5;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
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

const Button = styled.button`
  padding: 0.75rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background: #5a6fd8;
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
  padding: 1rem;
  background: #f0fff4;
  border-radius: 8px;
  border: 1px solid #c6f6d5;
`;

const LinkText = styled.div`
  text-align: center;
  margin-top: 1rem;
  font-size: 0.875rem;
  color: #666;

  a {
    color: #667eea;
    text-decoration: none;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }
`;

const ResetPasswordForm = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');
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
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Пароль должен содержать минимум 8 символов';
    } else if (passwordStrength === 'weak') {
      newErrors.password = 'Пароль слишком слабый. Используйте буквы, цифры и специальные символы';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Подтвердите пароль';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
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
    setApiError('');
    
    try {
      const response = await authAPI.resetPassword(token, formData.password);
      
      if (response.data) {
        setSuccess(true);
        // Перенаправляем на страницу входа через 3 секунды
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (error) {
      console.error('Ошибка сброса пароля:', error);
      setApiError(
        error.response?.data?.error || 
        'Произошла ошибка при сбросе пароля. Возможно, ссылка устарела.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <FormContainer>
        <Title>Пароль изменен</Title>
        <SuccessMessage>
          <h3>Пароль успешно изменен! ✅</h3>
          <p>Теперь вы можете войти в систему с новым паролем.</p>
          <p>Вы будете перенаправлены на страницу входа...</p>
        </SuccessMessage>
        <LinkText>
          <Link to="/login">Войти сейчас</Link>
        </LinkText>
      </FormContainer>
    );
  }

  return (
    <FormContainer>
      <Title>Новый пароль</Title>
      <Description>
        Введите новый пароль для вашего аккаунта.
      </Description>
      
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="password">Новый пароль</Label>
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
          <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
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

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Изменение...' : 'Изменить пароль'}
        </Button>

        {apiError && <ErrorMessage>{apiError}</ErrorMessage>}
      </Form>

      <LinkText>
        <Link to="/login">Вернуться к входу</Link>
      </LinkText>
    </FormContainer>
  );
};

export default ResetPasswordForm; 