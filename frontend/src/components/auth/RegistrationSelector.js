import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaUser, FaStore, FaArrowLeft } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';
import ClientRegistrationForm from './ClientRegistrationForm';
import SellerRegistrationForm from './SellerRegistrationForm';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const BackButton = styled.button`
  position: absolute;
  top: 2rem;
  left: 2rem;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  transition: all 0.2s;
  backdrop-filter: blur(10px);
  
  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
  }
`;

const SelectionContainer = styled.div`
  background: white;
  padding: 3rem;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  text-align: center;
  max-width: 600px;
  width: 100%;
`;

const Title = styled.h1`
  color: #1f2937;
  margin-bottom: 1rem;
  font-size: 2.5rem;
  font-weight: 700;
`;

const Subtitle = styled.p`
  color: #6b7280;
  margin-bottom: 3rem;
  font-size: 1.1rem;
  line-height: 1.6;
`;

const OptionsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const OptionCard = styled.div`
  border: 2px solid ${props => props.selected ? '#3b82f6' : '#e5e7eb'};
  border-radius: 16px;
  padding: 2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: ${props => props.selected ? '#f0f9ff' : 'white'};
  
  &:hover {
    border-color: #3b82f6;
    transform: translateY(-4px);
    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.15);
  }
  
  ${props => props.selected && `
    background: #f0f9ff;
    border-color: #3b82f6;
    box-shadow: 0 8px 25px rgba(59, 130, 246, 0.2);
  `}
`;

const OptionIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: ${props => props.selected ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)'};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  font-size: 2rem;
  color: ${props => props.selected ? 'white' : '#6b7280'};
  transition: all 0.3s ease;
`;

const OptionTitle = styled.h3`
  color: ${props => props.selected ? '#1e40af' : '#374151'};
  margin-bottom: 1rem;
  font-size: 1.3rem;
  font-weight: 600;
`;

const OptionDescription = styled.p`
  color: #6b7280;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 1rem;
`;

const OptionFeatures = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  text-align: left;
  
  li {
    color: #6b7280;
    font-size: 0.85rem;
    margin-bottom: 0.5rem;
    padding-left: 1.5rem;
    position: relative;
    
    &:before {
      content: '✓';
      position: absolute;
      left: 0;
      color: ${props => props.selected ? '#3b82f6' : '#9ca3af'};
      font-weight: bold;
    }
  }
`;

const ContinueButton = styled.button`
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  max-width: 300px;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const RegistrationSelector = ({ onBack, onSuccess }) => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const location = useLocation();

  // Проверяем URL-параметры при загрузке компонента
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const roleParam = urlParams.get('role');
    
    if (roleParam === 'seller' || roleParam === 'client') {
      setSelectedRole(roleParam);
      // Если роль указана в URL, сразу показываем форму
      setShowForm(true);
    }
  }, [location.search]);

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole) {
      setShowForm(true);
    }
  };

  const handleBackToSelection = () => {
    setShowForm(false);
    setSelectedRole(null);
  };

  const handleSwitchRole = () => {
    setSelectedRole(selectedRole === 'client' ? 'seller' : 'client');
  };

  if (showForm) {
    return (
      <Container>
        <BackButton onClick={handleBackToSelection}>
          <FaArrowLeft />
          Назад к выбору
        </BackButton>
        
        {selectedRole === 'client' ? (
          <ClientRegistrationForm 
            onSuccess={onSuccess}
            onSwitchToSeller={handleSwitchRole}
          />
        ) : (
          <SellerRegistrationForm 
            onSuccess={onSuccess}
            onSwitchToClient={handleSwitchRole}
          />
        )}
      </Container>
    );
  }

  return (
    <Container>
      {onBack && (
        <BackButton onClick={onBack}>
          <FaArrowLeft />
          Назад
        </BackButton>
      )}
      
      <SelectionContainer>
        <Title>Добро пожаловать!</Title>
        <Subtitle>
          Выберите тип аккаунта для регистрации. Вы сможете изменить это позже в настройках профиля.
        </Subtitle>

        <OptionsGrid>
          <OptionCard 
            selected={selectedRole === 'client'}
            onClick={() => handleRoleSelect('client')}
          >
            <OptionIcon selected={selectedRole === 'client'}>
              <FaUser />
            </OptionIcon>
            <OptionTitle selected={selectedRole === 'client'}>
              Клиент
            </OptionTitle>
            <OptionDescription>
              Покупайте товары и услуги у проверенных продавцов
            </OptionDescription>
            <OptionFeatures selected={selectedRole === 'client'}>
              <li>Просмотр каталога товаров</li>
              <li>Бронирование и покупки</li>
              <li>Отзывы и рейтинги</li>
              <li>Личный кабинет</li>
            </OptionFeatures>
          </OptionCard>

          <OptionCard 
            selected={selectedRole === 'seller'}
            onClick={() => handleRoleSelect('seller')}
          >
            <OptionIcon selected={selectedRole === 'seller'}>
              <FaStore />
            </OptionIcon>
            <OptionTitle selected={selectedRole === 'seller'}>
              Продавец
            </OptionTitle>
            <OptionDescription>
              Создавайте магазин и продавайте свои товары
            </OptionDescription>
            <OptionFeatures selected={selectedRole === 'seller'}>
              <li>Создание магазина</li>
              <li>Управление товарами</li>
              <li>Обработка заказов</li>
              <li>Аналитика продаж</li>
            </OptionFeatures>
          </OptionCard>
        </OptionsGrid>

        <ContinueButton 
          onClick={handleContinue}
          disabled={!selectedRole}
        >
          Продолжить регистрацию
        </ContinueButton>
      </SelectionContainer>
    </Container>
  );
};

export default RegistrationSelector;
