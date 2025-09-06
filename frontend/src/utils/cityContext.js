import React, { createContext, useContext, useState, useEffect } from 'react';

const CityContext = createContext();

export const useCity = () => {
  const context = useContext(CityContext);
  if (!context) {
    throw new Error('useCity must be used within a CityProvider');
  }
  return context;
};

export const CityProvider = ({ children }) => {
  const [selectedCity, setSelectedCity] = useState(null);

  // Загружаем сохраненный город из localStorage при инициализации
  useEffect(() => {
    const savedCity = localStorage.getItem('selectedCity');
    if (savedCity) {
      try {
        setSelectedCity(JSON.parse(savedCity));
      } catch (error) {
        console.error('Ошибка парсинга сохраненного города:', error);
        localStorage.removeItem('selectedCity');
      }
    }
  }, []);

  // Сохраняем выбранный город в localStorage
  const updateSelectedCity = (city) => {
    setSelectedCity(city);
    if (city) {
      localStorage.setItem('selectedCity', JSON.stringify(city));
    } else {
      localStorage.removeItem('selectedCity');
    }
  };

  const value = {
    selectedCity,
    updateSelectedCity,
  };

  return (
    <CityContext.Provider value={value}>
      {children}
    </CityContext.Provider>
  );
};

