import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMapMarkerAlt, FaChevronDown, FaSearch, FaTimes, FaGlobe } from 'react-icons/fa';
import { citiesAPI } from '../utils/api';

const CitySelectorContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  margin-right: 1rem;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const CityButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-secondary) 100%);
  border: 2px solid var(--border-primary);
  border-radius: 25px;
  color: var(--text-primary);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  white-space: nowrap;
  min-width: 160px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);

  &:hover {
    border-color: var(--accent-warning);
    background: linear-gradient(135deg, var(--bg-hover) 0%, var(--bg-secondary) 100%);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(var(--accent-warning-rgb), 0.15);
  }

  &:focus {
    outline: none;
    border-color: var(--accent-warning);
    box-shadow: 0 0 0 4px rgba(var(--accent-warning-rgb), 0.1);
  }

  ${props => props.hasSelection && `
    background: linear-gradient(135deg, rgba(var(--accent-warning-rgb), 0.1) 0%, rgba(var(--accent-warning-rgb), 0.05) 100%);
    border-color: var(--accent-warning);
    color: var(--accent-warning);
  `}
`;

const CityIcon = styled(FaMapMarkerAlt)`
  color: var(--accent-warning);
  font-size: 1rem;
  filter: drop-shadow(0 2px 4px rgba(var(--accent-warning-rgb), 0.3));
`;

const ChevronIcon = styled(FaChevronDown)`
  color: var(--text-secondary);
  font-size: 0.8rem;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  ${props => props.isOpen && `
    transform: rotate(180deg);
  `}
`;

const DropdownOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 999;
`;

const Dropdown = styled(motion.div)`
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  right: 0;
  background: var(--bg-card);
  border: 2px solid var(--border-primary);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  max-height: 600px;
  min-width: 400px;
  width: 450px;
  overflow: hidden;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 768px) {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 90vw;
    max-width: 400px;
    min-width: unset;
    max-height: 80vh;
  }
`;

const DropdownHeader = styled.div`
  padding: 2rem 2rem 1.5rem;
  border-bottom: 1px solid var(--border-primary);
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
`;

const DropdownTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SearchContainer = styled.div`
  position: relative;
  margin-top: 1rem;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 2px solid var(--border-primary);
  border-radius: 15px;
  font-size: 1rem;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  &:focus {
    outline: none;
    border-color: var(--accent-warning);
    box-shadow: 0 0 0 4px rgba(var(--accent-warning-rgb), 0.1), 0 8px 25px rgba(0, 0, 0, 0.15);
    transform: translateY(-2px);
  }

  &::placeholder {
    color: var(--text-muted);
    font-weight: 500;
  }
`;

const SearchIcon = styled(FaSearch)`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
  font-size: 1rem;
`;

const CityList = styled.div`
  max-height: 400px;
  overflow-y: auto;
  padding: 1rem;
  
  /* Стилизация скроллбара */
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: var(--bg-secondary);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: var(--accent-warning);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: var(--accent-primary);
  }
`;

const CityItem = styled(motion.div)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--text-primary);
  margin-bottom: 0.5rem;
  border: 1px solid transparent;

  &:hover {
    background: linear-gradient(135deg, var(--bg-hover) 0%, var(--bg-secondary) 100%);
    border-color: var(--accent-warning);
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(var(--accent-warning-rgb), 0.1);
  }

  ${props => props.isSelected && `
    background: linear-gradient(135deg, rgba(var(--accent-warning-rgb), 0.15) 0%, rgba(var(--accent-warning-rgb), 0.05) 100%);
    border-color: var(--accent-warning);
    color: var(--accent-warning);
    font-weight: 700;
    box-shadow: 0 4px 12px rgba(var(--accent-warning-rgb), 0.2);
  `}
`;

const CityInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const CityName = styled.span`
  font-weight: 600;
  font-size: 1rem;
`;

const CityRegion = styled.span`
  color: var(--text-secondary);
  font-size: 0.85rem;
  font-weight: 500;
`;

const CityBadge = styled.div`
  background: var(--accent-warning);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const ClearButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 1.25rem 1.5rem;
  background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
  border: 2px solid var(--border-primary);
  border-radius: 12px;
  color: var(--text-primary);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 0.75rem;

  &:hover {
    background: linear-gradient(135deg, var(--bg-hover) 0%, var(--bg-secondary) 100%);
    border-color: var(--accent-warning);
    transform: translateX(4px);
  }
`;

const NoResults = styled.div`
  padding: 2rem;
  text-align: center;
  color: var(--text-secondary);
  font-style: italic;
  background: var(--bg-secondary);
  border-radius: 12px;
  margin: 0.5rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  
  &::after {
    content: '';
    width: 20px;
    height: 20px;
    border: 2px solid var(--border-primary);
    border-top: 2px solid var(--accent-warning);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const PopularCities = styled.div`
  padding: 1.5rem 2rem;
  border-bottom: 1px solid var(--border-primary);
  background: var(--bg-secondary);
`;

const PopularTitle = styled.h4`
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const PopularGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
`;

const PopularCityItem = styled(motion.button)`
  padding: 1rem;
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 10px;
  color: var(--text-primary);
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
  position: relative;

  &:hover {
    background: var(--bg-hover);
    border-color: var(--accent-warning);
    transform: translateY(-2px);
  }

  ${props => props.isDisabled && `
    opacity: 0.6;
    cursor: not-allowed;
    background: var(--bg-secondary);
    color: var(--text-muted);
    
    &:hover {
      transform: none;
      border-color: var(--border-primary);
      background: var(--bg-secondary);
    }
  `}
`;

const SoonBadge = styled.div`
  position: absolute;
  top: -8px;
  right: -8px;
  background: var(--accent-primary);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: none;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
`;

const CitySelector = ({ selectedCity, onCityChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [cities, setCities] = useState([]);
  const [filteredCities, setFilteredCities] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Популярные города
  const popularCities = [
    { name: 'Иркутск', region: 'Иркутская область', active: true },
    { name: 'Москва', region: 'Московская область', active: false },
    { name: 'Санкт-Петербург', region: 'Ленинградская область', active: false },
    { name: 'Новосибирск', region: 'Новосибирская область', active: false }
  ];

  // Загрузка городов
  useEffect(() => {
    const loadCities = async () => {
      try {
        setLoading(true);
        const response = await citiesAPI.getCities();
        if (response.data.success) {
          setCities(response.data.cities);
          setFilteredCities(response.data.cities);
        }
      } catch (error) {
        console.error('Ошибка загрузки городов:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCities();
  }, []);

  // Фильтрация городов по поиску
  useEffect(() => {
    if (searchQuery.trim() === '') {
      // Показываем только города из Иркутской области
      const irkutskCities = cities.filter(city => 
        city.region === 'Иркутская область'
      );
      setFilteredCities(irkutskCities);
    } else {
      // Фильтруем по поиску, но только города из Иркутской области
      const filtered = cities.filter(city => 
        city.region === 'Иркутская область' &&
        (city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         city.region.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredCities(filtered);
    }
  }, [searchQuery, cities]);

  // Закрытие dropdown при клике вне его
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleCitySelect = (city) => {
    onCityChange(city);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClearCity = () => {
    onCityChange(null);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handlePopularCityClick = (cityName, isActive) => {
    if (!isActive) return; // Неактивные города не кликабельны
    
    const city = cities.find(c => c.name === cityName);
    if (city) {
      handleCitySelect(city);
    }
  };

  const displayText = selectedCity 
    ? `${selectedCity.name}`
    : 'Выберите город';

  return (
    <CitySelectorContainer ref={dropdownRef}>
      <CityButton
        onClick={() => setIsOpen(!isOpen)}
        hasSelection={!!selectedCity}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <CityIcon />
        <span>{displayText}</span>
        <ChevronIcon isOpen={isOpen} />
      </CityButton>

      <AnimatePresence>
        {isOpen && (
          <>
            <DropdownOverlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
                                      <Dropdown
               initial={{ opacity: 0, y: -20, scale: 0.95 }}
               animate={{ opacity: 1, y: 0, scale: 1 }}
               exit={{ opacity: 0, y: -20, scale: 0.95 }}
               transition={{ duration: 0.2, ease: "easeOut" }}
             >
                             <DropdownHeader>
                 <DropdownTitle>
                   <FaGlobe />
                   Выбор города (Иркутская область)
                 </DropdownTitle>
                <SearchContainer>
                  <SearchIcon />
                                     <SearchInput
                     type="text"
                     placeholder="Поиск города в Иркутской области..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     autoFocus
                   />
                </SearchContainer>
              </DropdownHeader>

              {!searchQuery && (
                <PopularCities>
                  <PopularTitle>Популярные города</PopularTitle>
                                     <PopularGrid>
                     {popularCities.map((city, index) => (
                       <PopularCityItem
                         key={index}
                         onClick={() => handlePopularCityClick(city.name, city.active)}
                         isDisabled={!city.active}
                         whileHover={city.active ? { scale: 1.05 } : {}}
                         whileTap={city.active ? { scale: 0.95 } : {}}
                       >
                                                   {city.name}
                          {!city.active && <SoonBadge>Скоро</SoonBadge>}
                       </PopularCityItem>
                     ))}
                   </PopularGrid>
                </PopularCities>
              )}

              <CityList>
                {selectedCity && (
                  <ClearButton
                    onClick={handleClearCity}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <FaTimes />
                    Все города
                  </ClearButton>
                )}

                {loading ? (
                  <LoadingSpinner />
                ) : filteredCities.length > 0 ? (
                  filteredCities.map((city) => (
                    <CityItem
                      key={city.id}
                      isSelected={selectedCity?.id === city.id}
                      onClick={() => handleCitySelect(city)}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <CityInfo>
                        <CityName>{city.name}</CityName>
                        <CityRegion>{city.region}</CityRegion>
                      </CityInfo>
                      {selectedCity?.id === city.id && (
                        <CityBadge>
                          <FaMapMarkerAlt />
                          Выбрано
                        </CityBadge>
                      )}
                    </CityItem>
                  ))
                ) : (
                  <NoResults>
                    {searchQuery ? 'Города не найдены' : 'Загрузка городов...'}
                  </NoResults>
                )}
              </CityList>
            </Dropdown>
          </>
        )}
      </AnimatePresence>
    </CitySelectorContainer>
  );
};

export default CitySelector;
