import React, { useState } from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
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

const ForgotPasswordForm = () => {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    setEmail(e.target.value);
    
    // Очищаем ошибки при изменении
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Введите корректный email';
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
      const response = await authAPI.forgotPassword(email);
      
      if (response.data) {
        setSuccess(true);
      }
    } catch (error) {
      console.error('Ошибка восстановления пароля:', error);
      setApiError(
        error.response?.data?.error || 
        'Произошла ошибка при отправке инструкций. Попробуйте позже.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <FormContainer>
        <Title>Инструкции отправлены</Title>
        <SuccessMessage>
          <h3>Проверьте ваш email! 📧</h3>
          <p>
            Мы отправили инструкции по восстановлению пароля на адрес{' '}
            <strong>{email}</strong>
          </p>
          <p>
            Если письмо не пришло в течение нескольких минут, проверьте папку "Спам".
          </p>
        </SuccessMessage>
        <LinkText>
          <Link to="/login">Вернуться к входу</Link>
        </LinkText>
      </FormContainer>
    );
  }

  return (
    <FormContainer>
      <Title>Восстановление пароля</Title>
      <Description>
        Введите ваш email, и мы отправим инструкции по восстановлению пароля.
      </Description>
      
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label htmlFor="email">Email</Label>
          <Input
            type="email"
            id="email"
            name="email"
            value={email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
            placeholder="Введите ваш email"
            disabled={isLoading}
          />
          {errors.email && <ErrorMessage>{errors.email}</ErrorMessage>}
        </FormGroup>

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Отправка...' : 'Отправить инструкции'}
        </Button>

        {apiError && <ErrorMessage>{apiError}</ErrorMessage>}
      </Form>

      <LinkText>
        Вспомнили пароль? <Link to="/login">Войти</Link>
      </LinkText>
    </FormContainer>
  );
};

export default ForgotPasswordForm; 