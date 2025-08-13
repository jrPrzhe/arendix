import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../utils/api';

const Container = styled.div`
  max-width: 500px;
  margin: 0 auto;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const Title = styled.h2`
  margin-bottom: 1rem;
  color: #333;
  font-size: 1.8rem;
`;

// const Message = styled.div`
//   margin-bottom: 2rem;
//   line-height: 1.6;
//   color: #666;
// `;

const SuccessMessage = styled.div`
  color: #38a169;
  padding: 1rem;
  background: #f0fff4;
  border-radius: 8px;
  border: 1px solid #c6f6d5;
  margin-bottom: 2rem;
`;

const ErrorMessage = styled.div`
  color: #e53e3e;
  padding: 1rem;
  background: #fed7d7;
  border-radius: 8px;
  border: 1px solid #feb2b2;
  margin-bottom: 2rem;
`;

const LoadingMessage = styled.div`
  color: #667eea;
  padding: 1rem;
  background: #ebf8ff;
  border-radius: 8px;
  border: 1px solid #bee3f8;
  margin-bottom: 2rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
  margin: 0 0.5rem;

  &:hover {
    background: #5a6fd8;
  }

  &:disabled {
    background: #cbd5e0;
    cursor: not-allowed;
  }
`;

const LinkText = styled.div`
  margin-top: 2rem;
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

const EmailVerification = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await authAPI.verifyEmail(token);
        
        if (response.data) {
          setStatus('success');
          setMessage('Email успешно подтвержден!');
          setUser(response.data.user);
          
          // Перенаправляем на главную страницу через 3 секунды
          setTimeout(() => {
            navigate('/');
          }, 3000);
        }
      } catch (error) {
        console.error('Ошибка подтверждения email:', error);
        setStatus('error');
        setMessage(
          error.response?.data?.error || 
          'Произошла ошибка при подтверждении email. Возможно, ссылка устарела.'
        );
      }
    };

    if (token) {
      verifyEmail();
    } else {
      setStatus('error');
      setMessage('Неверная ссылка для подтверждения email.');
    }
  }, [token, navigate]);

  const handleResendVerification = async () => {
    try {
      const savedUser = localStorage.getItem('user');
      const savedEmail = savedUser ? JSON.parse(savedUser).email : null;
      if (!savedEmail) {
        setMessage('Сначала войдите или укажите email на странице входа.');
        setStatus('error');
        return;
      }
      await authAPI.resendVerification(savedEmail);
      setStatus('success');
      setMessage('Письмо с подтверждением отправлено повторно. Проверьте почту.');
    } catch (e) {
      setStatus('error');
      setMessage(e.response?.data?.error || 'Не удалось отправить письмо подтверждения');
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <>
            <LoadingMessage>
              <h3>Подтверждение email...</h3>
              <p>Пожалуйста, подождите, мы подтверждаем ваш email адрес.</p>
            </LoadingMessage>
          </>
        );

      case 'success':
        return (
          <>
            <SuccessMessage>
              <h3>✅ Email подтвержден!</h3>
              <p>
                Ваш email адрес <strong>{user?.email}</strong> успешно подтвержден.
              </p>
              <p>Теперь вы можете использовать все функции платформы.</p>
              <p>Вы будете перенаправлены на главную страницу...</p>
            </SuccessMessage>
            <Button onClick={() => navigate('/')}>
              Перейти на главную
            </Button>
          </>
        );

      case 'error':
        return (
          <>
            <ErrorMessage>
              <h3>❌ Ошибка подтверждения</h3>
              <p>{message}</p>
            </ErrorMessage>
            <div>
              <Button onClick={() => navigate('/login')}>
                Войти в систему
              </Button>
              <Button onClick={handleResendVerification}>
                Отправить повторно
              </Button>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <Container>
      <Title>Подтверждение Email</Title>
      {renderContent()}
      
      <LinkText>
        <Link to="/">Вернуться на главную</Link>
      </LinkText>
    </Container>
  );
};

export default EmailVerification; 