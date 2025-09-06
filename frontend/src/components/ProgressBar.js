import React from 'react';
import styled, { keyframes, css } from 'styled-components';

// Анимация для плавного заполнения
const fillAnimation = keyframes`
  from {
    width: 0%;
  }
  to {
    width: var(--target-width);
  }
`;

// Анимация пульсации для активного состояния
const pulse = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
`;

const ProgressContainer = styled.div`
  width: 100%;
  margin-bottom: 1rem;
`;

const ProgressHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const ProgressLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ProgressPercentage = styled.div`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${props => {
    if (props.percentage >= 90) return '#10b981'; // Зеленый
    if (props.percentage >= 70) return '#f59e0b'; // Янтарный
    if (props.percentage >= 50) return '#ef4444'; // Красный
    return '#6b7280'; // Серый
  }};
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 12px;
  background: #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
`;

const ProgressFill = styled.div`
  height: 100%;
  background: ${props => {
    if (props.percentage >= 90) {
      return 'linear-gradient(90deg, #10b981 0%, #059669 100%)';
    }
    if (props.percentage >= 70) {
      return 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)';
    }
    if (props.percentage >= 50) {
      return 'linear-gradient(90deg, #ef4444 0%, #dc2626 100%)';
    }
    return 'linear-gradient(90deg, #6b7280 0%, #4b5563 100%)';
  }};
  width: ${props => props.percentage}%;
  border-radius: 6px;
  position: relative;
  transition: width 1s ease-in-out;
  animation: ${props => props.animated ? css`${fillAnimation} 1.5s ease-out` : 'none'};
  
  --target-width: ${props => props.percentage}%;
  
  ${props => props.isActive && css`
    animation: ${pulse} 2s infinite;
  `}

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.3) 50%,
      transparent 100%
    );
    animation: ${props => props.animated ? css`shine 2s ease-in-out` : 'none'};
  }

  @keyframes shine {
    0% {
      transform: translateX(-100%);
    }
    100% {
      transform: translateX(100%);
    }
  }
`;

const ProgressIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 50%;
  font-size: 0.75rem;
  color: white;
  background: ${props => {
    if (props.percentage >= 90) return '#10b981';
    if (props.percentage >= 70) return '#f59e0b';
    if (props.percentage >= 50) return '#ef4444';
    return '#6b7280';
  }};
`;

const ProgressBar = ({ 
  label, 
  percentage, 
  animated = true, 
  isActive = false,
  icon = null,
  showPercentage = true 
}) => {
  // Определяем иконку на основе процента, если не передана
  const getDefaultIcon = () => {
    if (percentage >= 90) return '✓';
    if (percentage >= 70) return '!';
    if (percentage >= 50) return '⚠';
    return '○';
  };

  const displayIcon = icon || getDefaultIcon();

  return (
    <ProgressContainer>
      <ProgressHeader>
        <ProgressLabel>
          <ProgressIcon percentage={percentage}>
            {displayIcon}
          </ProgressIcon>
          {label}
        </ProgressLabel>
        {showPercentage && (
          <ProgressPercentage percentage={percentage}>
            {percentage}%
          </ProgressPercentage>
        )}
      </ProgressHeader>
      <ProgressTrack>
        <ProgressFill 
          percentage={percentage} 
          animated={animated}
          isActive={isActive}
        />
      </ProgressTrack>
    </ProgressContainer>
  );
};

export default ProgressBar;
