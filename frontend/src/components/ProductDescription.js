import React, { useState } from 'react';
import styled from 'styled-components';
import { FaInfoCircle, FaChevronUp, FaChevronDown, FaHeart, FaComments } from 'react-icons/fa';

const DescriptionContainer = styled.div`
  background: transparent;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
  margin: 1rem 0;
  border: none;
  width: 100%;
`;

const Section = styled.div`
  background: #fafafa;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  box-shadow: 0 1px 2px rgba(0,0,0,0.03);
  width: 100%;
  box-sizing: border-box;
`;

const SectionTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #374151;
  
  svg {
    color: #6b7280;
  }
  
  button {
    margin-left: auto;
    background: transparent;
    border: none;
    cursor: pointer;
    color: #374151;
    font-size: 1rem;
    transition: color 0.2s ease;
    
    &:hover {
      color: #2563eb;
    }
  }
`;

const Description = styled.p`
  color: #374151;
  line-height: 1.6;
  margin: 0;
  font-size: 1rem;
`;

const ToggleButton = styled.button`
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  cursor: pointer;
  margin-top: 1rem;
  font-size: 0.9rem;
  color: #374151;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }
`;

const ActionButtonsRow = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  width: 100%;
  box-sizing: border-box;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.75rem;
  }
`;

const ActionButton = styled.button`
  flex: 1;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  
  &.favorite {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
      transform: translateY(-1px);
    }
  }
  
  &.contact {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
      transform: translateY(-1px);
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      transform: none;
    }
  }
`;

const ProductDescription = ({ 
  description, 
  onWriteToSeller, 
  onAddToFavorites, 
  chatLoading, 
  user 
}) => {
  const [isDescOpen, setIsDescOpen] = useState(true);
  const [showFullDesc, setShowFullDesc] = useState(false);

  if (!description && !onWriteToSeller && !onAddToFavorites) {
    return null;
  }

  const shouldTruncate = description && description.length > 300;
  const displayText = shouldTruncate && !showFullDesc 
    ? description.substring(0, 300) + '…' 
    : description;

  return (
    <DescriptionContainer>
      {/* Кнопки действий */}
      {(onWriteToSeller || onAddToFavorites) && (
        <ActionButtonsRow>
          <ActionButton 
            className="favorite"
            onClick={onAddToFavorites}
          >
            <FaHeart />
            В избранное
          </ActionButton>
          
          <ActionButton 
            className="contact"
            onClick={onWriteToSeller}
            disabled={chatLoading || !user || user.role !== 'client'}
          >
            <FaComments />
            {chatLoading ? 'Создание чата...' : 'Написать продавцу'}
          </ActionButton>
        </ActionButtonsRow>
      )}

      {/* Секция описания */}
      {description && (
        <Section>
          <SectionTitle>
            <FaInfoCircle /> Описание товара
            <button 
              onClick={() => setIsDescOpen(!isDescOpen)} 
              aria-label="Переключить описание"
            >
              {isDescOpen ? <FaChevronUp /> : <FaChevronDown />}
            </button>
          </SectionTitle>
          
          {isDescOpen && (
            <>
              <Description>
                {displayText || 'Описание не указано'}
              </Description>
              
              {shouldTruncate && (
                <ToggleButton 
                  onClick={() => setShowFullDesc(!showFullDesc)}
                >
                  {showFullDesc ? 'Свернуть текст' : 'Читать полностью'}
                </ToggleButton>
              )}
            </>
          )}
        </Section>
      )}
    </DescriptionContainer>
  );
};

export default ProductDescription;
