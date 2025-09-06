import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { FaTimes, FaMapMarkerAlt, FaExternalLinkAlt, FaMap, FaGoogle, FaLeaf } from 'react-icons/fa';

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
  padding: 2rem;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 16px;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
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

const MapTypeSelector = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding: 0 2rem;
`;

const MapTypeButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 2px solid ${props => props.active ? '#3b82f6' : '#e5e7eb'};
  background: ${props => props.active ? '#3b82f6' : 'white'};
  color: ${props => props.active ? 'white' : '#374151'};
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #3b82f6;
    ${props => !props.active && 'background: #f8fafc;'}
  }
  
  svg {
    font-size: 1rem;
  }
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #6b7280;
  font-size: 1.5rem;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    color: #1f2937;
    background: #f3f4f6;
  }
`;

const MapContainer = styled.div`
  width: 100%;
  height: 400px;
  position: relative;
  background: #f3f4f6;
  
  @media (max-width: 768px) {
    height: 300px;
  }
`;

const LeafletMapContainer = styled.div`
  width: 100%;
  height: 100%;
  
  .leaflet-container {
    height: 100%;
    border-radius: 0;
  }
`;

const GoogleMapContainer = styled.div`
  width: 100%;
  height: 100%;
  
  iframe {
    width: 100%;
    height: 100%;
    border: none;
    border-radius: 0;
  }
`;

const MapAlternative = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
  text-align: center;
  gap: 1.5rem;
`;

const MapOption = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 400px;
`;

const MapButton = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  text-decoration: none;
  border-radius: 10px;
  font-weight: 600;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
    text-decoration: none;
    color: white;
  }
  
  svg {
    font-size: 1.2rem;
  }
`;

const SecondaryMapButton = styled(MapButton)`
  background: linear-gradient(135deg, #10b981, #059669);
  
  &:hover {
    box-shadow: 0 8px 25px rgba(16, 185, 129, 0.3);
  }
`;

const AddressInfo = styled.div`
  padding: 1.5rem 2rem 2rem 2rem;
  background: #f8f9fa;
  border-top: 1px solid #e5e7eb;
`;

const AddressText = styled.div`
  font-size: 1.1rem;
  color: #374151;
  font-weight: 500;
  margin-bottom: 0.5rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #6b7280;
  
  &::after {
    content: '';
    width: 40px;
    height: 40px;
    border: 4px solid #e5e7eb;
    border-top: 4px solid #3b82f6;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const FreeAddressMapModal = ({ isOpen, onClose, address, productTitle }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapLoading, setMapLoading] = useState(true);
  const [coordinates, setCoordinates] = useState(null);
  const [mapType, setMapType] = useState('google'); // 'google', 'leaflet', 'links'
  const [showEmbeddedMap, setShowEmbeddedMap] = useState(true);

  // Бесплатное геокодирование через Nominatim (OpenStreetMap)
  const geocodeAddress = async (addr) => {
    if (!addr) return null;
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addr + ', Россия')}&limit=1&addressdetails=1`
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
      console.error('Geocoding error:', error);
      return null;
    }
  };

  // Загрузка Leaflet
  const loadLeaflet = () => {
    return new Promise((resolve, reject) => {
      if (window.L) {
        resolve(window.L);
        return;
      }

      // Загружаем CSS
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      link.crossOrigin = '';
      document.head.appendChild(link);

      // Загружаем JS
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      script.crossOrigin = '';
      
      script.onload = () => {
        resolve(window.L);
      };
      script.onerror = reject;
      
      document.head.appendChild(script);
    });
  };

  // Инициализация карты
  useEffect(() => {
    if (!isOpen || !address) {
      setMapLoading(false);
      return;
    }

    if (mapType !== 'leaflet') {
      setMapLoading(false);
      return;
    }

    const initializeMap = async () => {
      try {
        setMapLoading(true);
        
        // Получаем координаты
        const coords = await geocodeAddress(address);
        if (!coords) {
          console.warn('Не удалось найти координаты для адреса:', address);
          setMapType('google');
          setMapLoading(false);
          return;
        }
        
        setCoordinates(coords);

        // Загружаем Leaflet
        const L = await loadLeaflet();
        
        // Уничтожаем предыдущую карту
        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
        }

        // Создаем карту
        const map = L.map(mapRef.current).setView([coords.lat, coords.lng], 15);
        
        // Добавляем тайлы OpenStreetMap
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        // Добавляем маркер
        const marker = L.marker([coords.lat, coords.lng]).addTo(map);
        marker.bindPopup(`<b>${productTitle || 'Место самовывоза'}</b><br/>${address}`).openPopup();

        mapInstanceRef.current = map;
        setMapLoading(false);
        
      } catch (error) {
        console.error('Ошибка инициализации карты:', error);
        setMapType('google');
        setMapLoading(false);
      }
    };

    if (mapRef.current) {
      initializeMap();
    }

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isOpen, address, productTitle, mapType]);

  // Создание Google Maps Embed URL (бесплатно, без API ключа)
  const getGoogleMapsEmbedUrl = (addr) => {
    if (!addr) return null;
    const encodedAddress = encodeURIComponent(addr);
    return `https://www.google.com/maps/embed/v1/place?key=AIzaSyD4iE2xVSpkLLOXoyqT2VNP3Z5q_FBVQOw&q=${encodedAddress}&zoom=15&maptype=roadmap`;
  };

  // Альтернативный Google Maps Embed (публичный, без ключа)
  const getGoogleMapsEmbedUrlPublic = (addr) => {
    if (!addr) return null;
    const encodedAddress = encodeURIComponent(addr);
    return `https://maps.google.com/maps?q=${encodedAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  };

  // Создание ссылок на внешние карты
  const getMapUrls = (addr) => {
    const encodedAddress = encodeURIComponent(addr);
    return {
      yandex: `https://yandex.ru/maps/?text=${encodedAddress}`,
      google: `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`,
      osm: `https://www.openstreetmap.org/search?query=${encodedAddress}`
    };
  };

  // Обработка закрытия
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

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

  const mapUrls = address ? getMapUrls(address) : null;
  const googleEmbedUrl = address ? getGoogleMapsEmbedUrlPublic(address) : null;

  return (
    <ModalOverlay onClick={handleOverlayClick}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <FaMapMarkerAlt />
            Адрес самовывоза
          </ModalTitle>
          <CloseButton onClick={onClose} aria-label="Закрыть">
            <FaTimes />
          </CloseButton>
        </ModalHeader>
        
        <MapTypeSelector>
          <MapTypeButton 
            active={mapType === 'google'} 
            onClick={() => setMapType('google')}
          >
            <FaGoogle />
            Google Maps
          </MapTypeButton>
          <MapTypeButton 
            active={mapType === 'leaflet'} 
            onClick={() => setMapType('leaflet')}
          >
            <FaLeaf />
            OpenStreetMap
          </MapTypeButton>
        </MapTypeSelector>
        
        <MapContainer>
          {mapType === 'google' && googleEmbedUrl && (
            <GoogleMapContainer>
              <iframe
                src={googleEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Карта адреса: ${address}`}
              />
            </GoogleMapContainer>
          )}
          
          {mapType === 'leaflet' && mapLoading && (
            <LoadingSpinner />
          )}
          
          {mapType === 'leaflet' && !mapLoading && (
            <LeafletMapContainer>
              <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
            </LeafletMapContainer>
          )}
          
          {mapType === 'links' && (
            <MapAlternative>
              <div style={{ color: '#6b7280', marginBottom: '1rem' }}>
                <FaMap style={{ fontSize: '3rem', marginBottom: '1rem' }} />
                <div style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                  Просмотр на картах
                </div>
              </div>
              
              <MapOption>
                <MapButton 
                  href={mapUrls?.yandex} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <FaMapMarkerAlt />
                  Открыть в Яндекс.Картах
                  <FaExternalLinkAlt />
                </MapButton>
                
                <SecondaryMapButton 
                  href={mapUrls?.google} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <FaMapMarkerAlt />
                  Открыть в Google Maps
                  <FaExternalLinkAlt />
                </SecondaryMapButton>
              </MapOption>
            </MapAlternative>
          )}
        </MapContainer>
        
        <AddressInfo>
          <AddressText>{address || 'Адрес не указан'}</AddressText>
          <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
            {productTitle ? `Самовывоз товара: ${productTitle}` : 'Место самовывоза'}
          </div>
          {coordinates && (
            <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.5rem' }}>
              Координаты: {coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
            </div>
          )}
        </AddressInfo>
      </ModalContent>
    </ModalOverlay>
  );
};

export default FreeAddressMapModal;
