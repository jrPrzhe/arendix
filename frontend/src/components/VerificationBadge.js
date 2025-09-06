import React from 'react';
import styled from 'styled-components';
import { FaCheckCircle, FaExclamationTriangle, FaClock } from 'react-icons/fa';

const BadgeContainer = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
  
  ${props => {
    switch (props.status) {
      case 'verified':
        return `
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(16, 185, 129, 0.3);
        `;
      case 'pending':
        return `
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(251, 191, 36, 0.3);
        `;
      case 'unverified':
        return `
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          box-shadow: 0 2px 4px rgba(239, 68, 68, 0.3);
        `;
      default:
        return `
          background: #6b7280;
          color: white;
        `;
    }
  }}
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
`;

const Icon = styled.div`
  font-size: 0.9rem;
`;

const Text = styled.span`
  font-size: 0.75rem;
`;

const VerificationBadge = ({ status = 'unverified', showText = true, size = 'normal' }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'verified':
        return {
          icon: <FaCheckCircle />,
          text: 'Верифицирован',
          color: 'verified'
        };
      case 'pending':
        return {
          icon: <FaClock />,
          text: 'На проверке',
          color: 'pending'
        };
      case 'unverified':
      default:
        return {
          icon: <FaExclamationTriangle />,
          text: 'Не верифицирован',
          color: 'unverified'
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <BadgeContainer status={config.color} size={size}>
      <Icon>{config.icon}</Icon>
      {showText && <Text>{config.text}</Text>}
    </BadgeContainer>
  );
};

export default VerificationBadge;
