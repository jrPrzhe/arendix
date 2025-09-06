import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { FaExclamationTriangle, FaCheckCircle, FaTimes, FaExternalLinkAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  max-width: 600px;
  width: 100%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  position: relative;
  animation: ${css`${slideIn} 0.3s ease-out`};


`;

const CloseButton = styled.button`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.2s;

  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-right: 2rem;
`;

const IconContainer = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
`;

const HeaderText = styled.div`
  flex: 1;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const Subtitle = styled.p`
  color: #6b7280;
  margin: 0;
  font-size: 0.95rem;
`;

const Content = styled.div`
  margin-bottom: 2rem;
`;

const Message = styled.div`
  background: #fef3c7;
  border: 1px solid #fbbf24;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const Greeting = styled.p`
  font-size: 1.1rem;
  color: #92400e;
  margin: 0 0 1rem 0;
  font-weight: 500;
`;

const Description = styled.p`
  color: #92400e;
  line-height: 1.6;
  margin: 0 0 1rem 0;
`;

const BenefitsList = styled.ul`
  color: #92400e;
  margin: 0;
  padding-left: 1.5rem;
  
  li {
    margin-bottom: 0.5rem;
    line-height: 1.5;
  }
`;

const ActionSection = styled.div`
  text-align: center;
`;

const VerificationButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 1rem 2rem;
  border-radius: 12px;
  text-decoration: none;
  font-weight: 600;
  font-size: 1.1rem;
  transition: all 0.2s;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  }
`;

const SkipButton = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  padding: 0.75rem 1.5rem;
  margin-top: 1rem;
  cursor: pointer;
  font-size: 0.9rem;
  transition: color 0.2s;

  &:hover {
    color: #374151;
  }
`;

const StoreVerificationModal = ({ 
  isOpen, 
  onClose, 
  sellerName, 
  onSkip = () => {} 
}) => {
  if (!isOpen) return null;

  const handleSkip = () => {
    onSkip();
    onClose();
  };

  return (
    <ModalOverlay onClick={onClose}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <CloseButton onClick={onClose}>
          <FaTimes />
        </CloseButton>

        <Header>
          <IconContainer>
            <FaExclamationTriangle />
          </IconContainer>
          <HeaderText>
            <Title>Верификация магазина</Title>
            <Subtitle>Для полного доступа к маркетплейсу</Subtitle>
          </HeaderText>
        </Header>

        <Content>
          <Message>
            <Greeting>
              Уважаемый {sellerName}, для полного доступа к нашему маркетплейсу требуется заполнить информацию о Вашей компании в настройках Профиля.
            </Greeting>
            
            <Description>
              Верификация автоматическая, мы сверим ее с ЕГРН и вы получите значок на магазин, который будет выделять вас от других магазинов в глазах покупателей.
            </Description>

            <BenefitsList>
              <li>✅ Значок верифицированного магазина</li>
              <li>✅ Повышенное доверие покупателей</li>
              <li>✅ Приоритет в поиске и рекомендациях</li>
              <li>✅ Доступ к расширенным функциям</li>
            </BenefitsList>
          </Message>
        </Content>

        <ActionSection>
          <VerificationButton to="/seller">
            <FaExternalLinkAlt />
            Перейти к настройкам профиля
          </VerificationButton>
          
          <SkipButton onClick={handleSkip}>
            Напомнить позже
          </SkipButton>
        </ActionSection>
      </ModalContent>
    </ModalOverlay>
  );
};

export default StoreVerificationModal;
