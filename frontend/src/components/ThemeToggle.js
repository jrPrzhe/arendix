import React from 'react';
import styled from 'styled-components';
import { FaSun, FaMoon } from 'react-icons/fa';
import { useTheme } from '../utils/themeContext';

const ToggleButton = styled.button`
  background: var(--bg-card);
  border: 2px solid var(--border-primary);
  color: var(--text-primary);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-sm);
  position: relative;
  overflow: hidden;

  &:hover {
    transform: scale(1.1);
    box-shadow: var(--shadow-md);
    border-color: var(--accent-primary);
  }

  &:active {
    transform: scale(0.95);
  }

  svg {
    font-size: 16px;
    transition: all 0.3s ease;
  }

  .icon-light {
    position: absolute;
    opacity: ${props => props.isDark ? 0 : 1};
    transform: ${props => props.isDark ? 'rotate(90deg) scale(0.5)' : 'rotate(0deg) scale(1)'};
  }

  .icon-dark {
    position: absolute;
    opacity: ${props => props.isDark ? 1 : 0};
    transform: ${props => props.isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.5)'};
  }
`;

const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <ToggleButton 
      onClick={toggleTheme} 
      isDark={isDark}
      aria-label={isDark ? 'Переключить на светлую тему' : 'Переключить на темную тему'}
      title={isDark ? 'Светлая тема' : 'Темная тема'}
    >
      <FaSun className="icon-light" />
      <FaMoon className="icon-dark" />
    </ToggleButton>
  );
};

export default ThemeToggle;
