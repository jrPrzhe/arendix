import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { FaMapMarkerAlt, FaSearch, FaTimes, FaSpinner, FaCheck } from 'react-icons/fa';
import { searchAddresses } from '../utils/geocoding';

// Анимации
const slideDown = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px);
    max-height: 0;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    max-height: 300px;
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

// Стили компонента
const AddressContainer = styled.div`
  position: relative;
  margin: 1rem 0;
`;

const Label = styled.label`
  display: block;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &::before {
    content: '';
    width: 3px;
    height: 16px;
    background: linear-gradient(135deg, #f59e0b, #d97706);
    border-radius: 2px;
  }
`;

const InputContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const AddressInput = styled.input`
  width: 100%;
  padding: 1rem 3rem 1rem 2.75rem;
  border: 2px solid ${props => {
    if (props.error) return '#ef4444';
    if (props.focused) return '#3b82f6';
    if (props.valid) return '#10b981';
    return '#e5e7eb';
  }};
  border-radius: 12px;
  font-size: 1rem;
  background: ${props => props.focused 
    ? 'linear-gradient(135deg, #fefefe, #f8fafc)'
    : '#ffffff'
  };
  color: #1f2937;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  box-shadow: ${props => {
    if (props.focused) return '0 0 0 3px rgba(59, 130, 246, 0.1), 0 4px 6px -1px rgba(0, 0, 0, 0.1)';
    if (props.error) return '0 0 0 3px rgba(239, 68, 68, 0.1)';
    if (props.valid) return '0 0 0 3px rgba(16, 185, 129, 0.1)';
    return '0 1px 3px rgba(0, 0, 0, 0.1)';
  }};

  &::placeholder {
    color: #9ca3af;
    font-weight: 400;
  }

  &:hover {
    border-color: ${props => props.error ? '#ef4444' : '#3b82f6'};
  }
`;

const InputIcon = styled.div`
  position: absolute;
  left: 1rem;
  z-index: 2;
  color: ${props => {
    if (props.error) return '#ef4444';
    if (props.focused) return '#3b82f6';
    if (props.valid) return '#10b981';
    return '#6b7280';
  }};
  font-size: 1.1rem;
  transition: all 0.3s ease;
`;

const ClearButton = styled.button`
  position: absolute;
  right: 1rem;
  z-index: 2;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 50%;
  transition: all 0.2s ease;
  opacity: ${props => props.show ? 1 : 0};
  pointer-events: ${props => props.show ? 'auto' : 'none'};

  &:hover {
    color: #ef4444;
    background: #fef2f2;
  }
`;

const LoadingIcon = styled.div`
  position: absolute;
  right: 1rem;
  z-index: 2;
  color: #3b82f6;
  animation: ${css`${pulse} 1.5s ease-in-out infinite`};
`;

// Dropdown для предложений
const SuggestionsDropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: 1000;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 
    0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
  margin-top: 0.5rem;
  max-height: 300px;
  overflow-y: auto;
  animation: ${css`${slideDown} 0.2s ease-out`};
  backdrop-filter: blur(10px);
`;

const SuggestionItem = styled.div`
  padding: 1rem 1.25rem;
  cursor: pointer;
  border-bottom: 1px solid #f3f4f6;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  position: relative;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: linear-gradient(135deg, #f8fafc, #f1f5f9);
    transform: translateX(4px);
  }

  &:active {
    background: linear-gradient(135deg, #e0f2fe, #f0f9ff);
  }
`;

const SuggestionIcon = styled.div`
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.9rem;
  flex-shrink: 0;
`;

const SuggestionContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const SuggestionTitle = styled.div`
  font-weight: 600;
  color: #1f2937;
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const SuggestionSubtitle = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const NoResults = styled.div`
  padding: 2rem 1.25rem;
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
  
  .icon {
    font-size: 2rem;
    margin-bottom: 0.5rem;
    opacity: 0.5;
  }
`;

const ErrorMessage = styled.div`
  margin-top: 0.5rem;
  color: #ef4444;
  font-size: 0.85rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  animation: ${css`${fadeIn} 0.3s ease-out`};
`;

const SuccessMessage = styled.div`
  margin-top: 0.5rem;
  color: #10b981;
  font-size: 0.85rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  animation: ${css`${fadeIn} 0.3s ease-out`};
`;

// Компонент использует реальное API через utils/geocoding.js

function AddressAutocomplete({ 
  value = '', 
  onChange, 
  placeholder = 'Начните вводить адрес...', 
  required = false,
  error = null 
}) {
  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  // Функция поиска адресов через API
  const searchAddressesAPI = useCallback(async (query) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);

    try {
      const results = await searchAddresses(query, { count: 5 });
      setSuggestions(results);
      setLoading(false);
      return results;
    } catch (error) {
      console.error('Address search error:', error);
      setSuggestions([]);
      setLoading(false);
      return [];
    }
  }, []);

  // Дебаунс для поиска
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      searchAddressesAPI(inputValue);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [inputValue, searchAddressesAPI]);

  // Обработка изменения инпута
  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setSelectedAddress(null);
    setShowSuggestions(true);
    
    if (onChange) {
      onChange(newValue);
    }
  };

  // Выбор адреса из предложений
  const handleSuggestionSelect = (suggestion) => {
    setInputValue(suggestion.title);
    setSelectedAddress(suggestion);
    setShowSuggestions(false);
    
    if (onChange) {
      onChange(suggestion.title, suggestion);
    }
  };

  // Очистка поля
  const handleClear = () => {
    setInputValue('');
    setSelectedAddress(null);
    setSuggestions([]);
    setShowSuggestions(false);
    
    if (onChange) {
      onChange('');
    }
    
    inputRef.current?.focus();
  };

  // Обработка фокуса
  const handleFocus = () => {
    setFocused(true);
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    // Небольшая задержка, чтобы клик по предложению сработал
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  // Обработка клавиш
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const isValid = selectedAddress || (inputValue && inputValue.length > 10);
  const hasError = error || (required && !inputValue);

  return (
    <AddressContainer>
      <Label>
        Адрес доставки {required && <span style={{ color: '#ef4444' }}>*</span>}
      </Label>
      
      <InputContainer>
        <InputIcon 
          focused={focused} 
          valid={isValid} 
          error={hasError}
        >
          <FaMapMarkerAlt />
        </InputIcon>
        
        <AddressInput
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          focused={focused}
          valid={isValid}
          error={hasError}
        />
        
        {loading && (
          <LoadingIcon>
            <FaSpinner />
          </LoadingIcon>
        )}
        
        <ClearButton
          type="button"
          show={inputValue && !loading}
          onClick={handleClear}
        >
          <FaTimes />
        </ClearButton>
      </InputContainer>

      {/* Dropdown с предложениями */}
      {showSuggestions && (
        <SuggestionsDropdown>
          {loading ? (
            <SuggestionItem>
              <SuggestionIcon>
                <FaSpinner />
              </SuggestionIcon>
              <SuggestionContent>
                <SuggestionTitle>Поиск адресов...</SuggestionTitle>
                <SuggestionSubtitle>Подождите немного</SuggestionSubtitle>
              </SuggestionContent>
            </SuggestionItem>
          ) : suggestions.length > 0 ? (
            suggestions.map((suggestion) => (
              <SuggestionItem
                key={suggestion.id}
                onClick={() => handleSuggestionSelect(suggestion)}
              >
                <SuggestionIcon>
                  <FaMapMarkerAlt />
                </SuggestionIcon>
                <SuggestionContent>
                  <SuggestionTitle>{suggestion.title}</SuggestionTitle>
                  <SuggestionSubtitle>{suggestion.subtitle}</SuggestionSubtitle>
                </SuggestionContent>
              </SuggestionItem>
            ))
          ) : inputValue.length >= 3 ? (
            <NoResults>
              <div className="icon">🔍</div>
              <div>Адреса не найдены</div>
              <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Попробуйте изменить запрос
              </div>
            </NoResults>
          ) : null}
        </SuggestionsDropdown>
      )}

      {/* Сообщения об ошибках и успехе */}
      {hasError && (
        <ErrorMessage>
          <FaTimes />
          {error || 'Поле обязательно для заполнения'}
        </ErrorMessage>
      )}
      
      {isValid && !hasError && (
        <SuccessMessage>
          <FaCheck />
          {selectedAddress ? 'Адрес выбран из справочника' : 'Адрес введен'}
        </SuccessMessage>
      )}
    </AddressContainer>
  );
}

export default AddressAutocomplete;
