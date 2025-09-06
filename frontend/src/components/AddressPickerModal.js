import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { FaTimes, FaMapMarkerAlt, FaSearch, FaCheck } from 'react-icons/fa';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 800px;
  height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
`;

const ModalHeader = styled.div`
  padding: 2rem 2rem 1rem 2rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    color: #374151;
  }
`;

const SearchContainer = styled.div`
  padding: 1rem 2rem;
  border-bottom: 1px solid #e5e7eb;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
`;

const MapContainer = styled.div`
  flex: 1;
  position: relative;
  min-height: 400px;
  
  @media (max-width: 768px) {
    min-height: 300px;
  }
`;

const GoogleMapContainer = styled.div`
  width: 100%;
  height: 100%;
  
  iframe {
    width: 100%;
    height: 100%;
    border: none;
  }
`;

const CoordinatesDisplay = styled.div`
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  background: white;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-family: 'Courier New', monospace;
  font-size: 0.875rem;
  border: 1px solid #e5e7eb;
`;

const ActionButtons = styled.div`
  padding: 1.5rem 2rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  &.primary {
    background: #3b82f6;
    color: white;
    
    &:hover {
      background: #2563eb;
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
  }
  
  &.secondary {
    background: #6b7280;
    color: white;
    
    &:hover {
      background: #4b5563;
    }
  }
`;

const InfoText = styled.div`
  padding: 1rem 2rem;
  background: #f8fafc;
  border-bottom: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.5;
`;

const AddressPickerModal = ({ isOpen, onClose, onCoordinatesSelect, initialAddress = '' }) => {
  const [searchQuery, setSearchQuery] = useState(initialAddress);
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [mapCenter, setMapCenter] = useState('Москва, Россия');
  const [isSearching, setIsSearching] = useState(false);

  // Обработка клика по карте (для Google Maps это ограничено, но можно показать координаты центра)
  const handleMapClick = (lat, lng) => {
    setSelectedCoords({ lat, lng });
  };

  // Простое геокодирование через Nominatim (OpenStreetMap)
  const geocodeAddress = async (address) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&addressdetails=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        return {
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
          display_name: result.display_name
        };
      }
      return null;
    } catch (error) {
      console.error('Ошибка геокодирования:', error);
      return null;
    }
  };

  // Поиск адреса
  const handleSearch = async () => {
    if (searchQuery.trim()) {
      setIsSearching(true);
      setMapCenter(searchQuery);
      
      // Пытаемся получить точные координаты
      const coords = await geocodeAddress(searchQuery);
      if (coords) {
        setSelectedCoords({ lat: coords.lat, lng: coords.lng });
      }
      
      setIsSearching(false);
    }
  };

  // Подтверждение выбора
  const handleConfirm = () => {
    if (onCoordinatesSelect) {
      // Используем введенный адрес из поля поиска
      const finalAddress = searchQuery.trim() || initialAddress;
      
      // Используем найденные координаты или демо координаты
      const coords = selectedCoords || {
        lat: 55.7558, // Москва по умолчанию
        lng: 37.6176
      };
      
      onCoordinatesSelect(coords.lat, coords.lng, finalAddress);
    }
    onClose();
  };

  // Google Maps Embed URL
  const getGoogleMapsEmbedUrl = (address) => {
    const encodedAddress = encodeURIComponent(address);
    return `https://maps.google.com/maps?q=${encodedAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  };

  useEffect(() => {
    if (isOpen && initialAddress) {
      setSearchQuery(initialAddress);
      setMapCenter(initialAddress);
    }
  }, [isOpen, initialAddress]);

  // Обработка нажатия ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={(e) => e.target === e.currentTarget && onClose()}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <FaMapMarkerAlt />
            Выбор адреса на карте
          </ModalTitle>
          <CloseButton onClick={onClose} aria-label="Закрыть">
            <FaTimes />
          </CloseButton>
        </ModalHeader>
        
        <InfoText>
          💡 Введите адрес в поле поиска и нажмите "Найти на карте". Центр карты будет показывать приблизительные координаты.
        </InfoText>
        
        <SearchContainer>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <SearchInput
              type="text"
              placeholder="Введите адрес для поиска..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button className="primary" onClick={handleSearch} disabled={isSearching}>
              <FaSearch />
              {isSearching ? 'Поиск...' : 'Найти'}
            </Button>
          </div>
        </SearchContainer>
        
        <MapContainer>
          <GoogleMapContainer>
            <iframe
              src={getGoogleMapsEmbedUrl(mapCenter)}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`Карта адреса: ${mapCenter}`}
            />
          </GoogleMapContainer>
          
          {selectedCoords && (
            <CoordinatesDisplay>
              📍 Найденные координаты: {selectedCoords.lat.toFixed(6)}, {selectedCoords.lng.toFixed(6)}
            </CoordinatesDisplay>
          )}
        </MapContainer>
        
        <ActionButtons>
          <Button className="secondary" onClick={onClose}>
            Отмена
          </Button>
          <Button 
            className="primary" 
            onClick={handleConfirm}
            disabled={!searchQuery.trim()}
          >
            <FaCheck />
            Использовать этот адрес
          </Button>
        </ActionButtons>
      </ModalContent>
    </ModalOverlay>
  );
};

export default AddressPickerModal;
