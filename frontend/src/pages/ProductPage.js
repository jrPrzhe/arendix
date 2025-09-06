import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaHeart, FaShoppingCart, FaStar, FaMapMarkerAlt, FaArrowLeft, FaComments, FaChevronDown, FaChevronUp, FaChevronLeft, FaChevronRight, FaTruck, FaTag, FaShieldAlt, FaInfoCircle, FaStore } from 'react-icons/fa';
import { productsAPI, messagesAPI, bookingsAPI } from '../utils/api';
import ProductReviews from '../components/ProductReviews';
import ProductDescription from '../components/ProductDescription';
import DeliverySelector from '../components/DeliverySelector';
import AddressAutocomplete from '../components/AddressAutocomplete';
import FreeAddressMapModal from '../components/FreeAddressMapModal';
import ChatModal from '../components/ChatModal';
import { useAuth } from '../utils/authContext';
import { sellersAPI } from '../utils/api';
import { getProductImageUrl } from '../utils/imageUtils';

const ProductContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const ProductHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const BackButton = styled.button`
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  transition: color 0.3s ease;
  
  &:hover {
    color: #2563eb;
  }
`;

const ProductContent = styled.div`
  display: grid;
  grid-template-columns: 120px 1.4fr 1.2fr;
  gap: 2rem;
  align-items: start;
  
  @media (max-width: 1200px) {
    grid-template-columns: 110px 1fr 1fr;
    gap: 1.5rem;
  }
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const GalleryContainer = styled.div`
  grid-column: 1 / 3;
  display: flex;
  flex-direction: column;
  gap: 0;
  
  @media (max-width: 1024px) {
    grid-column: 1;
  }
`;

const Gallery = styled.div`
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 2rem;
  align-items: start;
  
  @media (max-width: 1200px) {
    grid-template-columns: 110px 1fr;
    gap: 1.5rem;
  }
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const DescriptionContainer = styled.div`
  width: 100%;
`;

const DimensionsBlock = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
`;
const DimensionsTitle = styled.div`
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #111827;
`;
const DimensionRow = styled.div`
  font-size: 0.95rem;
  color: #374151;
`;

const MainImage = styled.div`
  position: relative;
  height: 500px;
  background: linear-gradient(45deg, #f3f4f6, #e5e7eb);
  border-radius: 15px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 3rem;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: 1024px) {
    height: 400px;
  }

  @media (max-width: 768px) {
    height: 350px;
  }
`;

const VerticalThumbs = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 500px;
  overflow: auto;
  padding-right: 2px;

  @media (max-width: 1024px) {
    order: 2;
    flex-direction: row;
    max-height: initial;
    overflow: visible;
  }

  @media (max-width: 768px) {
    max-height: 350px;
  }
`;

const ArrowButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,0.8);
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #374151;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  transition: background 0.2s ease;

  &:hover { background: white; }

  &.left { left: 10px; }
  &.right { right: 10px; }
`;

// горизонтальные миниатюры больше не используются

const Thumb = styled.button`
  border: 2px solid ${props => props.active ? '#2563eb' : 'transparent'};
  border-radius: 8px;
  padding: 0;
  background: transparent;
  width: 90px;
  height: 90px;
  flex: 0 0 auto;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.2s ease;

  &:hover {
    border-color: ${props => props.active ? '#2563eb' : '#9ca3af'};
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  @media (max-width: 1024px) {
    width: 80px;
    height: 80px;
  }

  @media (max-width: 768px) {
    width: 70px;
    height: 70px;
  }
`;

const ProductInfo = styled.div`
  background: #ffffff;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  height: fit-content;
  position: sticky;
  top: 20px;
`;

const ProductTitle = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const ProductPrice = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #2563eb;
  margin-bottom: 0.5rem;
`;

const ProductLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  margin-bottom: 1rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    color: #2563eb;
    transform: translateY(-1px);
  }
  
  svg {
    transition: color 0.2s ease;
  }
  
  &:hover svg {
    color: #2563eb;
  }
`;

const Divider = styled.hr`
  border: none;
  border-top: 1px solid #e5e7eb;
  margin: 1.25rem 0;
`;

const Section = styled.div`
  background: #fafafa;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  box-shadow: 0 1px 2px rgba(0,0,0,0.03);
  margin-bottom: 1rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.15rem;
  font-weight: 600;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
`;

const TagsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.5rem 0 1rem;
`;

const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  background: #f9fafb;
  color: #374151;
  border: 1px solid #e5e7eb;
`;

const BadgeRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin: 0.5rem 0 0.75rem;
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.85rem;
  color: #111827;
  ${props => props.variant === 'price' && `background: #dbeafe; color: #1e3a8a; border: 1px solid #bfdbfe;`}
  ${props => props.variant === 'ok' && `background: #dcfce7; color: #065f46; border: 1px solid #bbf7d0;`}
  ${props => props.variant === 'warn' && `background: #fef3c7; color: #92400e; border: 1px solid #fde68a;`}
  ${props => props.variant === 'bad' && `background: #fee2e2; color: #991b1b; border: 1px solid #fecaca;`}
`;

const Tooltip = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: default;
  &:hover > span {
    opacity: 1;
    visibility: visible;
    transform: translateY(-4px);
  }
  & > span {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translate(-50%, 0);
    background: #111827;
    color: #fff;
    padding: 6px 8px;
    border-radius: 6px;
    font-size: 12px;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.15s ease;
    pointer-events: none;
  }
`;

const ProductQuantity = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
`;

const QuantitySection = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
`;

const QuantityInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const QuantityLabel = styled.span`
  color: #6b7280;
  font-size: 0.9rem;
`;

const QuantityValue = styled.span`
  font-weight: 600;
  color: #1f2937;
`;

const AvailabilityStatus = styled.div`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  text-align: center;
  
  &.available {
    background: #d1fae5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  
  &.limited {
    background: #fef3c7;
    color: #92400e;
    border: 1px solid #fde68a;
  }
  
  &.unavailable {
    background: #fee2e2;
    color: #991b1b;
    border: 1px solid #fecaca;
  }
`;

const BookedItemsInfo = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
`;

const BookedItemsHeader = styled.h4`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #f3f4f6;
  }
  
  span {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  svg {
    color: #6b7280;
    transition: transform 0.2s ease;
  }
`;

const BookedItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const BookedItemInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const BookedItemQuantity = styled.span`
  font-weight: 600;
  color: #1f2937;
  font-size: 0.9rem;
`;

const BookedItemDates = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
`;

const BookedItemStatus = styled.span`
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
  align-self: flex-end;
  
  &.confirmed {
    background: #dbeafe;
    color: #1e40af;
  }
  
  &.in_progress {
    background: #fef3c7;
    color: #92400e;
  }
`;

const SellerInfo = styled.div`
  background: #f8f9fa;
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid #e5e7eb;
`;

const SellerHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const SellerAvatar = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 1.2rem;
`;

const SellerDetails = styled.div`
  flex: 1;
`;

const SellerName = styled.div`
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
  cursor: pointer;
  transition: color 0.3s ease;
  
  &:hover {
    color: #2563eb;
  }
`;

const SellerLocation = styled.div`
  font-size: 0.9rem;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  
  .stars {
    display: flex;
    gap: 0.25rem;
  }
  
  .star {
    color: #ffd700;
  }
`;

const ViewStoreButton = styled.button`
  background: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s ease;
  
  &:hover {
    background: #1d4ed8;
  }
`;

const StoreCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  color: white;
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s ease;
  }
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 20px 40px rgba(102, 126, 234, 0.4);
    
    &::before {
      left: 100%;
    }
  }
  
  &:active {
    transform: translateY(-1px);
  }
`;

const StoreCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const StoreIcon = styled.div`
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  
  ${StoreCard}:hover & {
    background: rgba(255, 255, 255, 0.3);
    border-color: rgba(255, 255, 255, 0.5);
    transform: scale(1.1);
  }
`;

const StoreInfo = styled.div`
  flex: 1;
`;

const StoreTitle = styled.div`
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const StoreSubtitle = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
`;

const StoreAction = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  opacity: 0.8;
  transition: opacity 0.3s ease;
  
  ${StoreCard}:hover & {
    opacity: 1;
  }
  
  svg {
    transition: transform 0.3s ease;
  }
  
  ${StoreCard}:hover svg {
    transform: translateX(3px);
  }
`;

const StoreBadge = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: linear-gradient(135deg, #8b5cf6, #a855f7);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 16px rgba(139, 92, 246, 0.4);
  }
  
  svg {
    font-size: 1rem;
  }
`;

const ProductTitleRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

// Новая карточка магазина под карточкой товара
const StorePreviewCard = styled.div`
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 15px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }
`;

const StorePreviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
`;

const StorePreviewTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const StorePreviewIcon = styled.div`
  width: 2.5rem;
  height: 2.5rem;
  background: linear-gradient(135deg, #8b5cf6, #a855f7);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
`;

const StorePreviewInfo = styled.div`
  flex: 1;
  margin-left: 1.25rem;
`;

const StorePreviewName = styled.div`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const StorePreviewLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
`;

const StorePreviewStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const StoreStatCard = styled.div`
  padding: 1rem;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  text-align: center;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
    border-color: #d1d5db;
  }
`;

const StoreStatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const StoreStatLabel = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
  font-weight: 500;
`;

const StorePreviewAction = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  color: #475569;
  font-weight: 500;
  
  span {
    font-size: 1rem;
  }
  
  svg {
    color: #8b5cf6;
    font-size: 1.1rem;
  }
`;

const StorePreviewPlaceholder = styled.div`
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 15px;
  text-align: center;
  color: #6b7280;
  
  svg {
    font-size: 2.5rem;
    margin-bottom: 0.75rem;
    color: #9ca3af;
  }
  
  div {
    font-size: 1rem;
  }
`;

// Секция "Товары из этой же категории"
const RelatedProductsSection = styled.div`
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 15px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
`;

const RelatedProductsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
`;

const RelatedProductsTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const RelatedProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1rem;
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 0.75rem;
  }
`;

const RelatedProductCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  overflow: hidden;
  background: white;
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
    border-color: #8b5cf6;
  }
`;

const RelatedProductImage = styled.div`
  height: 160px;
  background: linear-gradient(45deg, #f3f4f6, #e5e7eb);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af;
  font-size: 1.5rem;
  position: relative;
  overflow: hidden;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const RelatedProductInfo = styled.div`
  padding: 0.75rem;
`;

const RelatedProductTitle = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const RelatedProductPrice = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
  color: #8b5cf6;
  margin-bottom: 0.5rem;
`;

const RelatedProductLocation = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6b7280;
  font-size: 0.8rem;
  margin-bottom: 0.5rem;
`;

const RelatedProductRating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  font-size: 0.8rem;
  color: #6b7280;
`;

const RelatedProductsLoading = styled.div`
  text-align: center;
  padding: 2rem;
  color: #6b7280;
  
  div {
    margin-top: 0.75rem;
    font-size: 1rem;
  }
`;

const RelatedProductsEmpty = styled.div`
  text-align: center;
  padding: 2rem;
  color: #6b7280;
  
  svg {
    font-size: 2.5rem;
    margin-bottom: 0.75rem;
    color: #9ca3af;
  }
  
  div {
    font-size: 1rem;
  }
`;

const RentalForm = styled.div`
  background: #f1f3f4;
  border: 2px solid #d1d5db;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #10b981, #059669);
    border-radius: 16px 16px 0 0;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;
`;

const Label = styled.label`
  display: block;
  font-weight: 500;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 1rem;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  
  &.primary {
    background: #10b981;
    color: white;
    
    &:hover {
      background: #059669;
      transform: translateY(-2px);
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      transform: none;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #ef4444;
`;

const BookingModal = styled.div`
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
`;

const ModalContent = styled.div`
  background: #ffffff;
  border-radius: 20px;
  padding: 2.5rem;
  max-width: 550px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  border: 1px solid #e5e7eb;
  position: relative;
`;

const ModalTitle = styled.h2`
  margin: 0 0 2rem 0;
  color: #1f2937;
  font-size: 1.5rem;
  font-weight: 700;
  text-align: center;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
  position: relative;
  
  &::before {
    content: '📋';
    font-size: 1.8rem;
    display: block;
    margin-bottom: 0.5rem;
  }
`;

const BookingSummary = styled.div`
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #10b981, #059669);
    border-radius: 12px 12px 0 0;
  }
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f1f3f4;
  font-size: 0.95rem;
  
  &:last-child {
    margin-bottom: 0;
    border-bottom: none;
    font-weight: 700;
    font-size: 1.2rem;
    color: #10b981;
    background: #f0fdf4;
    border-radius: 8px;
    padding: 1rem;
    margin-top: 0.5rem;
  }
  
  span:first-child {
    color: #6b7280;
    font-weight: 500;
  }
  
  span:last-child {
    color: #1f2937;
    font-weight: 600;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
`;

const ModalButton = styled.button`
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #2563eb;
    color: white;
    
    &:hover {
      background: #1d4ed8;
    }
    
    &:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }
  }
  
  &.secondary {
    background: #f3f4f6;
    color: #374151;
    
    &:hover {
      background: #e5e7eb;
    }
  }
`;

function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [product, setProduct] = useState(null);
  const [seller, setSeller] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedProductsLoading, setRelatedProductsLoading] = useState(false);
  const [relatedProductsError, setRelatedProductsError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rentalData, setRentalData] = useState({
    startDate: '',
    endDate: '',
    quantity: 1,
    notes: '',
    deliveryType: 'pickup',
    deliveryAddress: ''
  });
  const [chatLoading, setChatLoading] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showBookedItems, setShowBookedItems] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isStockOpen, setIsStockOpen] = useState(true);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);

  const toAbsoluteUrl = (rawUrl) => {
    if (!rawUrl) return '';
    return getProductImageUrl(rawUrl);
  };

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await productsAPI.getProduct(id);
      
      if (response.data.success) {
        setProduct(response.data.product);
        
        // Если нет данных о продавце в товаре, попробуем загрузить их отдельно
        if (!response.data.product.seller && response.data.product.seller_id) {
          await loadSeller(response.data.product.seller_id);
        }
      } else {
        setError('Товар не найден');
      }
    } catch (error) {
      console.error('Ошибка загрузки товара:', error);
      setError('Ошибка загрузки товара');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadSeller = useCallback(async (sellerId) => {
    try {
      const response = await sellersAPI.getSeller(sellerId);
      if (response.data.success) {
        setSeller(response.data.seller);
      }
    } catch (error) {
      console.error('Ошибка загрузки продавца:', error);
    }
  }, []);

  const loadRelatedProducts = useCallback(async (categoryId, currentProductId) => {
    if (!categoryId) return;
    
    try {
      setRelatedProductsLoading(true);
      setRelatedProductsError(null);
      
      console.log('🔍 Загрузка товаров из категории:', categoryId);
      console.log('🚫 Исключаем товар:', currentProductId);
      
      const response = await productsAPI.getProducts({
        category_id: categoryId,
        limit: 6, // Показываем максимум 6 товаров
        exclude: currentProductId // Исключаем текущий товар
      });
      
      console.log('📡 API ответ:', response.data);
      
      if (response.data.success) {
        // Фильтруем текущий товар из списка
        const filteredProducts = response.data.products.filter(
          p => p.id !== currentProductId
        );
        
        console.log('✅ Отфильтрованные товары:', filteredProducts);
        console.log('📊 Структура первого товара:', filteredProducts[0]);
        
        setRelatedProducts(filteredProducts);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки товаров из той же категории:', error);
      setRelatedProductsError('Не удалось загрузить товары из той же категории');
    } finally {
      setRelatedProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  // Дополнительный useEffect для загрузки данных о продавце
  useEffect(() => {
    if (product && product.seller_id && !product.seller && !seller) {
      loadSeller(product.seller_id);
    }
  }, [product, seller, loadSeller]);

  useEffect(() => {
    if (product && product.category_id) {
      loadRelatedProducts(product.category_id, product.id);
    }
  }, [product, loadRelatedProducts]);

  // Устанавливаем тип доставки по умолчанию в зависимости от товара
  useEffect(() => {
    if (product && product.delivery_type) {
      setRentalData(prev => ({
        ...prev,
        deliveryType: product.delivery_type === 'delivery' ? 'delivery' : 
                     product.delivery_type === 'both' ? 'pickup' : 'pickup'
      }));
    }
  }, [product]);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [product?.id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRentalData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) || 1 : value
    }));
  };

  const handleCreateBooking = async () => {
    if (!user) {
      alert('Пожалуйста, войдите в систему для бронирования');
      return;
    }

    if (!rentalData.startDate || !rentalData.endDate) {
      alert('Пожалуйста, выберите даты аренды');
      return;
    }

    if (new Date(rentalData.startDate) >= new Date(rentalData.endDate)) {
      alert('Дата окончания должна быть позже даты начала');
      return;
    }

    // Проверяем минимальный срок аренды
    const startDate = new Date(rentalData.startDate);
    const endDate = new Date(rentalData.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    
    if (product.min_rental_days && days < product.min_rental_days) {
      alert(`Минимальный срок аренды для этого товара: ${product.min_rental_days} дней. Вы выбрали: ${days} дней.`);
      return;
    }
    
    // Проверяем максимальный срок аренды (если установлен)
    if (product.max_rental_days && days > product.max_rental_days) {
      alert(`Максимальный срок аренды для этого товара: ${product.max_rental_days} дней. Вы выбрали: ${days} дней.`);
      return;
    }

    if (rentalData.deliveryType === 'delivery' && !rentalData.deliveryAddress.trim()) {
      alert('Для доставки необходимо указать адрес');
      return;
    }

    try {
      setBookingLoading(true);
      
      // Сначала проверяем доступность товара
      const availabilityResponse = await bookingsAPI.checkAvailability(id, {
        startDate: rentalData.startDate,
        endDate: rentalData.endDate,
        quantity: rentalData.quantity
      });

      if (!availabilityResponse.data.success) {
        alert('Ошибка проверки доступности: ' + availabilityResponse.data.error);
        return;
      }

      const availability = availabilityResponse.data.availability;
      
      if (!availability.isAvailable) {
        let errorMessage = availability.message;
        
        // Добавляем дополнительную информацию о доступности
        if (availabilityResponse.data.details) {
          const details = availabilityResponse.data.details;
          if (details.nextAvailableDate) {
            errorMessage += `\n\nСледующая доступная дата: ${new Date(details.nextAvailableDate).toLocaleDateString('ru-RU')}`;
          }
          if (details.conflictingPeriods && details.conflictingPeriods.length > 0) {
            errorMessage += '\n\nРекомендуется связаться с продавцом для уточнения деталей.';
          }
        }
        
        alert(errorMessage);
        return;
      }

      // Если товар доступен, создаем бронирование
      const response = await bookingsAPI.createDraft({
        productId: id,
        startDate: rentalData.startDate,
        endDate: rentalData.endDate,
        quantity: rentalData.quantity,
        notes: rentalData.notes,
        contractType: rentalData.deliveryType, // Переименовываем deliveryType в contractType
        deliveryAddress: rentalData.deliveryAddress
      });

      if (response.data.success) {
        alert('Черновик бронирования создан! Теперь вы можете отправить его продавцу.');
        setShowBookingModal(false);
        // Перенаправляем на страницу личного кабинета клиента с открытой вкладкой бронирований
        navigate('/client?tab=bookings');
      } else {
        alert('Ошибка создания бронирования: ' + response.data.error);
      }
    } catch (error) {
      console.error('Ошибка создания бронирования:', error);
      
      // Обрабатываем ошибки доступности
      if (error.response && error.response.data && error.response.data.error) {
        let errorMessage = error.response.data.error;
        
        if (error.response.data.availabilityInfo) {
          const info = error.response.data.availabilityInfo;
          if (info.nextAvailableDate) {
            errorMessage += `\n\nСледующая доступная дата: ${new Date(info.nextAvailableDate).toLocaleDateString('ru-RU')}`;
          }
          if (info.conflictingPeriods && info.conflictingPeriods.length > 0) {
            errorMessage += '\n\nРекомендуется связаться с продавцом для уточнения деталей.';
          }
        }
        
        alert(errorMessage);
      } else {
        alert('Ошибка создания бронирования. Попробуйте позже.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const handleWriteToSeller = async () => {
    if (!user) {
      alert('Пожалуйста, войдите в систему для отправки сообщения');
      return;
    }

    if (user.role !== 'client') {
      alert('Только клиенты могут писать продавцам');
      return;
    }

    // Открываем модальное окно чата
    setShowChatModal(true);
  };

  const handleStoreClick = (sellerInfo) => {
    // Переходим в магазин продавца
    if (seller?.id) {
      navigate(`/sellers/${seller.id}/store`);
    }
  };

  const calculateTotalPrice = () => {
    if (!rentalData.startDate || !rentalData.endDate) return 0;
    
    const startDate = new Date(rentalData.startDate);
    const endDate = new Date(rentalData.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    
    const rentalCost = product.price_per_day * days * rentalData.quantity;
    const deliveryCost = (rentalData.deliveryType === 'delivery' && product.delivery_cost) ? 
                        parseFloat(product.delivery_cost) : 0;
    
    return (rentalCost + deliveryCost).toFixed(2);
  };

  const renderStars = (rating) => {
    // Убеждаемся, что rating - это число
    const numericRating = typeof rating === 'number' ? rating : parseFloat(rating) || 0;
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar key={i} className={`star ${i < numericRating ? 'filled' : ''}`} />
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed':
        return 'Подтверждено';
      case 'in_progress':
        return 'В аренде';
      default:
        return status;
    }
  };

  if (loading) {
    return <LoadingSpinner>Загрузка товара...</LoadingSpinner>;
  }

  if (error) {
    return <ErrorMessage>{error}</ErrorMessage>;
  }

  if (!product) {
    return <ErrorMessage>Товар не найден</ErrorMessage>;
  }

  return (
    <ProductContainer>
      <ProductHeader>
        <BackButton onClick={() => navigate('/')}>
          <FaArrowLeft />
          Назад
        </BackButton>
      </ProductHeader>

      <ProductContent>
        <GalleryContainer>
          <Gallery>
            <VerticalThumbs>
              {(() => {
                const imagesList = (product.images && product.images.length > 0)
                  ? product.images
                  : (product.primary_image ? [{ image_url: product.primary_image }] : []);
                return imagesList.map((img, i) => (
                  <Thumb key={img.id || i} active={i === activeImageIdx} onClick={() => setActiveImageIdx(i)}>
                    <img src={toAbsoluteUrl(img.image_url || img)} alt={`${product.title} #${i+1}`} />
                  </Thumb>
                ));
              })()}
            </VerticalThumbs>

            <MainImage>
              {(() => {
                const imagesList = (product.images && product.images.length > 0)
                  ? product.images.map(i => toAbsoluteUrl(i.image_url))
                  : (product.primary_image ? [toAbsoluteUrl(product.primary_image)] : []);
                const current = imagesList[activeImageIdx];
                if (!current) return '🖼️';
                return <img src={current} alt={product.title} />;
              })()}
              {product.images && product.images.length > 1 && (
                <>
                  <ArrowButton className="left" onClick={() => setActiveImageIdx((idx) => {
                    const max = product.images.length - 1;
                    return idx <= 0 ? max : idx - 1;
                  })} aria-label="Предыдущее фото">
                    <FaChevronLeft />
                  </ArrowButton>
                  <ArrowButton className="right" onClick={() => setActiveImageIdx((idx) => {
                    const max = product.images.length - 1;
                    return idx >= max ? 0 : idx + 1;
                  })} aria-label="Следующее фото">
                    <FaChevronRight />
                  </ArrowButton>
                </>
              )}
            </MainImage>
          </Gallery>
          
          <DescriptionContainer>
            {/* Блок бронирования товара */}
            <RentalForm>
              <h3 style={{ 
                margin: '0 0 1.5rem 0', 
                fontSize: '1.3rem', 
                fontWeight: '700', 
                color: '#1f2937',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                paddingBottom: '0.75rem',
                borderBottom: '2px solid #e5e7eb'
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  borderRadius: '8px',
                  padding: '8px',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <FaShoppingCart />
                </div>
                Бронирование товара
              </h3>
              
              <FormGroup>
                <Label>Дата начала</Label>
                <Input
                  type="date"
                  name="startDate"
                  value={rentalData.startDate}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Дата окончания</Label>
                <Input
                  type="date"
                  name="endDate"
                  value={rentalData.endDate}
                  onChange={handleInputChange}
                  min={rentalData.startDate || new Date().toISOString().split('T')[0]}
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Количество</Label>
                <Input
                  type="number"
                  name="quantity"
                  value={rentalData.quantity}
                  onChange={handleInputChange}
                  min="1"
                  max={product.available_quantity || product.quantity || 1}
                  title={`Максимальное количество: ${product.available_quantity || product.quantity || 1} шт.`}
                />
              </FormGroup>

              {/* Современный селектор доставки */}
              <DeliverySelector
                deliveryType={product.delivery_type}
                selectedDeliveryType={rentalData.deliveryType}
                onDeliveryTypeChange={(type) => setRentalData(prev => ({ 
                  ...prev, 
                  deliveryType: type,
                  deliveryAddress: type === 'pickup' ? '' : prev.deliveryAddress
                }))}
                deliveryCost={product.delivery_cost}
                deliveryRadius={product.delivery_radius}
              />

              {/* Автодополнение адреса */}
              {rentalData.deliveryType === 'delivery' && (
                <AddressAutocomplete
                  value={rentalData.deliveryAddress}
                  onChange={(address, suggestion) => setRentalData(prev => ({
                    ...prev,
                    deliveryAddress: address
                  }))}
                  placeholder="Начните вводить адрес доставки..."
                  required
                />
              )}

              <FormGroup>
                <Label>Примечания (необязательно)</Label>
                <Input
                  as="textarea"
                  name="notes"
                  value={rentalData.notes}
                  onChange={handleInputChange}
                  placeholder="Дополнительная информация для продавца..."
                  rows="3"
                />
              </FormGroup>

              <div style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '1.2rem', fontWeight: '600', color: '#1f2937' }}>
                Итого: {calculateTotalPrice()} ₽
              </div>

              <Button 
                className="primary"
                onClick={() => setShowBookingModal(true)}
                disabled={!rentalData.startDate || !rentalData.endDate}
              >
                <FaShoppingCart />
                Забронировать
              </Button>
            </RentalForm>


          </DescriptionContainer>
        </GalleryContainer>
        <ProductInfo>
          <ProductTitleRow>
            <ProductTitle>{product.title}</ProductTitle>
            {(product.seller || product.seller_id || product.user || product.owner || seller) && (
              <StoreBadge onClick={() => {
                const sellerId = product.seller?.id || product.seller_id || product.user?.id || product.owner?.id || seller?.id;
                navigate(`/seller/${sellerId}`);
              }}>
                <FaStore />
                Магазин
              </StoreBadge>
            )}
          </ProductTitleRow>
          
          {/* Отладочная информация */}
          
          <ProductPrice>{product.price_per_day} ₽/день</ProductPrice>
          {/* Критичные бейджи */}
          {(() => {
            const total = product.quantity || 1;
            const available = product.available_quantity || total;
            const allOk = available === total && available > 0;
            const none = available <= 0;
            return (
              <BadgeRow>
                <Badge variant="price"><FaTag /> Цена/день: {product.price_per_day} ₽</Badge>
                <Badge variant={none ? 'bad' : allOk ? 'ok' : 'warn'}>
                  <FaInfoCircle /> Доступно: {available} из {total}
                </Badge>
              </BadgeRow>
            );
          })()}
          <TagsRow>
            <Tag title="Тип выдачи">
              <FaTruck /> {product.delivery_type === 'delivery' ? 'Доставка' : product.delivery_type === 'both' ? 'Доставка и самовывоз' : 'Самовывоз'}
            </Tag>
            {product.min_rental_days ? (
              <Tag title="Минимальный срок аренды"><FaTag /> от {product.min_rental_days} дн.</Tag>
            ) : null}
            {product.deposit_amount ? (
              <Tag title="Залог"><FaShieldAlt /> залог {product.deposit_amount} ₽</Tag>
            ) : null}
          </TagsRow>
          <ProductLocation onClick={() => setShowMapModal(true)}>
            <FaMapMarkerAlt />
            {product.seller_city || product.pickup_address || 'Адрес не указан'}
          </ProductLocation>
          
          <Divider />
          
          {/* Описание товара */}
          <div style={{ width: '100%', margin: 0 }}>
            <ProductDescription 
              description={product.description}
              onWriteToSeller={handleWriteToSeller}
              onAddToFavorites={() => {}} // TODO: Реализовать функцию добавления в избранное
              chatLoading={chatLoading}
              user={user}
            />

            {/* Габариты товара */}
            {product && (product.dimensions || product.weight) && (
              <DimensionsBlock>
                <DimensionsTitle>📏 Габариты:</DimensionsTitle>
                {(() => {
                  let dims = {};
                  try {
                    dims = typeof product.dimensions === 'string' ? JSON.parse(product.dimensions) : (product.dimensions || {});
                  } catch {}
                  const entries = Object.entries(dims).filter(([_, v]) => v !== null && v !== undefined && v !== '');
                  return (
                    <>
                      {entries.map(([k, v]) => (
                        <DimensionRow key={k}>• {k}: {v} см</DimensionRow>
                      ))}
                      {product.weight !== null && product.weight !== undefined && product.weight !== '' && (
                        <DimensionRow>• Вес: {product.weight} кг</DimensionRow>
                      )}
                    </>
                  );
                })()}
              </DimensionsBlock>
            )}
          </div>
          
          <Section>
            <SectionTitle>
              Наличие
              <button onClick={() => setIsStockOpen(o => !o)} style={{ marginLeft: 'auto', background: 'transparent', border: 'none', cursor: 'pointer', color: '#374151' }} aria-label="Переключить наличие">
                {isStockOpen ? <FaChevronUp /> : <FaChevronDown />}
              </button>
            </SectionTitle>
            {isStockOpen && (
            <ProductQuantity style={{ background: 'transparent', border: '1px solid #e5e7eb' }}>
              <QuantityInfo>
                <QuantityLabel>Общее количество:</QuantityLabel>
                <QuantityValue>{product.quantity || 1} шт.</QuantityValue>
              </QuantityInfo>
              <QuantityInfo>
                <QuantityLabel>Доступно сейчас:</QuantityLabel>
                <QuantityValue>{product.available_quantity || product.quantity || 1} шт.</QuantityValue>
              </QuantityInfo>
              <AvailabilityStatus title={(product.available_quantity || product.quantity || 1) > 0 ? 'Есть в наличии' : 'Нет в наличии'}
                className={
                  (product.available_quantity || product.quantity || 1) > 0
                    ? (product.available_quantity || product.quantity || 1) === (product.quantity || 1)
                      ? 'available'
                      : 'limited'
                    : 'unavailable'
                }
              >
                {(product.available_quantity || product.quantity || 1) > 0
                  ? (product.available_quantity || product.quantity || 1) === (product.quantity || 1)
                    ? '✅ Доступен'
                    : '⚠️ Ограниченная доступность'
                  : '❌ Недоступен'}
              </AvailabilityStatus>
              {product.booked_items && product.booked_items.length > 0 && (
                <BookedItemsInfo>
                  <BookedItemsHeader onClick={() => setShowBookedItems(!showBookedItems)}>
                    <span>
                      <Tooltip>
                        📅 Забронировано: {product.total_booked_quantity} шт.
                        <span>Показать периоды бронирования</span>
                      </Tooltip>
                    </span>
                    {showBookedItems ? <FaChevronUp /> : <FaChevronDown />}
                  </BookedItemsHeader>
                  {showBookedItems && (
                    product.booked_items.map((item, index) => (
                      <BookedItem key={index}>
                        <BookedItemInfo>
                          <BookedItemQuantity>
                            {item.booked_quantity} шт.
                          </BookedItemQuantity>
                          <BookedItemDates>
                            {formatDate(item.start_date)} - {formatDate(item.end_date)}
                          </BookedItemDates>
                        </BookedItemInfo>
                        <BookedItemStatus className={item.status}>
                          {getStatusText(item.status)}
                        </BookedItemStatus>
                      </BookedItem>
                    ))
                  )}
                </BookedItemsInfo>
              )}
            </ProductQuantity>
            )}
          </Section>
          


          {product.seller && (
            <>
              <Divider />
              
              <SellerInfo>
                <SellerHeader>
                  <SellerAvatar>
                    {product.seller.name ? product.seller.name.charAt(0) : 'П'}
                  </SellerAvatar>
                  <SellerDetails>
                    <SellerName onClick={() => navigate(`/seller/${product.seller.id}`)}>
                      {product.seller.name || 'Продавец'}
                    </SellerName>
                    <SellerLocation>
                      <FaMapMarkerAlt />
                      {product.seller.location || 'Локация не указана'}
                    </SellerLocation>
                    <SellerRating>
                      <div className="stars">
                        {renderStars((() => {
                          const rating = product.seller.rating || 0;
                          return typeof rating === 'number' ? rating : parseFloat(rating) || 0;
                        })())}
                      </div>
                      <span>({(() => {
                        const rating = product.seller.rating || 0;
                        return typeof rating === 'number' ? rating.toFixed(1) : '0.0';
                      })()})</span>
                    </SellerRating>
                  </SellerDetails>
                </SellerHeader>
                <ViewStoreButton onClick={() => navigate(`/seller/${product.seller.id}`)}>
                  Перейти в магазин
                </ViewStoreButton>
              </SellerInfo>
            </>
          )}
        </ProductInfo>
      </ProductContent>

      {/* Модальное окно подтверждения бронирования */}
      {showBookingModal && (
        <BookingModal onClick={() => setShowBookingModal(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalTitle>Подтверждение бронирования</ModalTitle>
            
            <BookingSummary>
              <SummaryRow>
                <span>Товар:</span>
                <span>{product.title}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Даты:</span>
                <span>{formatDateForDisplay(rentalData.startDate)} - {formatDateForDisplay(rentalData.endDate)}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Количество дней:</span>
                <span>{Math.ceil((new Date(rentalData.endDate) - new Date(rentalData.startDate)) / (1000 * 60 * 60 * 24))}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Количество:</span>
                <span>{rentalData.quantity}</span>
              </SummaryRow>
              <SummaryRow>
                <span>Стоимость за день:</span>
                <span>{product.price_per_day} ₽</span>
              </SummaryRow>
              <SummaryRow>
                <span>Способ получения:</span>
                <span>{rentalData.deliveryType === 'delivery' ? 'Доставка' : 'Самовывоз'}</span>
              </SummaryRow>
              {rentalData.deliveryType === 'delivery' && (
                <>
                  <SummaryRow>
                    <span>Адрес доставки:</span>
                    <span style={{ maxWidth: '200px', wordWrap: 'break-word' }}>{rentalData.deliveryAddress}</span>
                  </SummaryRow>
                  {product.delivery_cost > 0 && (
                    <SummaryRow>
                      <span>Стоимость доставки:</span>
                      <span>{product.delivery_cost} ₽</span>
                    </SummaryRow>
                  )}
                </>
              )}
              <SummaryRow>
                <span>Итого:</span>
                <span>{calculateTotalPrice()} ₽</span>
              </SummaryRow>
            </BookingSummary>

            <ButtonGroup>
              <ModalButton 
                className="secondary"
                onClick={() => setShowBookingModal(false)}
                disabled={bookingLoading}
              >
                Отмена
              </ModalButton>
              <ModalButton 
                className="primary"
                onClick={handleCreateBooking}
                disabled={bookingLoading}
              >
                {bookingLoading ? 'Создание...' : 'Создать бронирование'}
              </ModalButton>
            </ButtonGroup>
          </ModalContent>
        </BookingModal>
      )}

      {/* Карточка магазина */}
      {(product.seller || product.seller_id || product.user || product.owner || seller) && (
        <StorePreviewCard onClick={() => {
          const sellerId = product.seller?.id || product.seller_id || product.user?.id || product.owner?.id || seller?.id;
          navigate(`/seller/${sellerId}`);
        }}>
          <StorePreviewHeader>
            <StorePreviewTitle>
              <StorePreviewIcon>
                <FaStore />
              </StorePreviewIcon>
              Магазин
            </StorePreviewTitle>
          </StorePreviewHeader>
          
          <StorePreviewInfo>
            <StorePreviewName>
              {product.seller?.name || product.user?.name || product.owner?.name || seller?.name || 'Продавец'}
            </StorePreviewName>
            
            <StorePreviewLocation>
              <FaMapMarkerAlt />
              {product.seller?.location || product.user?.location || product.owner?.location || seller?.location || 'Локация не указана'}
            </StorePreviewLocation>
            
            <StorePreviewStats>
              <StoreStatCard>
                <StoreStatValue>
                  {(() => {
                    const rating = product.seller?.rating || product.user?.rating || product.owner?.rating || seller?.rating || 0;
                    return typeof rating === 'number' ? rating.toFixed(1) : '0.0';
                  })()}
                </StoreStatValue>
                <StoreStatLabel>Рейтинг</StoreStatLabel>
              </StoreStatCard>
              
              <StoreStatCard>
                <StoreStatValue>
                  {(() => {
                    const rating = product.seller?.rating || product.user?.rating || product.owner?.rating || seller?.rating || 0;
                    return typeof rating === 'number' ? rating : parseFloat(rating) || 0;
                  })()}
                </StoreStatValue>
                <StoreStatLabel>Звезды</StoreStatLabel>
                <div style={{ marginTop: '0.5rem' }}>
                  {renderStars((() => {
                    const rating = product.seller?.rating || product.user?.rating || product.owner?.rating || seller?.rating || 0;
                    return typeof rating === 'number' ? rating : parseFloat(rating) || 0;
                  })())}
                </div>
              </StoreStatCard>
              
              <StoreStatCard>
                <StoreStatValue>
                  {product.seller?.products_count || product.user?.products_count || product.owner?.products_count || seller?.products_count || '∞'}
                </StoreStatValue>
                <StoreStatLabel>Товаров</StoreStatLabel>
              </StoreStatCard>
              
              <StoreStatCard>
                <StoreStatValue>
                  {product.seller?.orders_count || product.user?.orders_count || product.owner?.orders_count || seller?.orders_count || '∞'}
                </StoreStatValue>
                <StoreStatLabel>Заказов</StoreStatLabel>
              </StoreStatCard>
            </StorePreviewStats>
            
            <StorePreviewAction>
              <span>Кликните для перехода в магазин</span>
              <FaArrowLeft style={{ transform: 'rotate(180deg)' }} />
            </StorePreviewAction>
          </StorePreviewInfo>
        </StorePreviewCard>
      )}
      
      {/* Если продавец не найден, показываем заглушку */}
      {!product.seller && !product.seller_id && !product.user && !product.owner && !seller && (
        <StorePreviewPlaceholder>
          <FaStore />
          <div>Информация о продавце загружается...</div>
        </StorePreviewPlaceholder>
      )}

      {/* Товары из этой же категории */}
      {product && product.category_id && (
        <RelatedProductsSection>
          <RelatedProductsHeader>
            <RelatedProductsTitle>
              🏷️ Товары из этой же категории
            </RelatedProductsTitle>
          </RelatedProductsHeader>
          
          {relatedProductsLoading ? (
            <RelatedProductsLoading>
              <div>Загрузка товаров из той же категории...</div>
            </RelatedProductsLoading>
          ) : relatedProductsError ? (
            <RelatedProductsEmpty>
              <div>⚠️</div>
              <div>{relatedProductsError}</div>
            </RelatedProductsEmpty>
          ) : relatedProducts.length > 0 ? (
            <RelatedProductsGrid>
              {relatedProducts.map((relatedProduct) => {
                console.log('🎯 Рендер карточки товара:', relatedProduct);
                console.log('🖼️ Структура изображений:', {
                  main_image: relatedProduct.main_image,
                  primary_image: relatedProduct.primary_image,
                  image: relatedProduct.image,
                  images: relatedProduct.images,
                  images_count: relatedProduct.images_count
                });
                return (
                  <RelatedProductCard 
                    key={relatedProduct.id}
                    onClick={() => navigate(`/product/${relatedProduct.id}`)}
                  >
                  <RelatedProductImage>
                    {(() => {
                      // Проверяем различные варианты изображений
                      let imageUrl = null;
                      
                      // Приоритет 1: main_image (если есть)
                      if (relatedProduct.main_image) {
                        imageUrl = relatedProduct.main_image;
                      }
                      // Приоритет 2: primary_image (если есть)
                      else if (relatedProduct.primary_image) {
                        imageUrl = relatedProduct.primary_image;
                      }
                      // Приоритет 3: image (если есть)
                      else if (relatedProduct.image) {
                        imageUrl = relatedProduct.image;
                      }
                      // Приоритет 4: первое изображение из массива images
                      else if (relatedProduct.images && relatedProduct.images.length > 0) {
                        const firstImage = relatedProduct.images[0];
                        // Проверяем различные поля в объекте изображения
                        imageUrl = firstImage.image_url || 
                                  firstImage.url || 
                                  firstImage.path || 
                                  firstImage.filename ||
                                  firstImage.id; // Используем id как fallback
                      }
                      
                      if (imageUrl) {
                        // Если это URL, используем как есть
                        if (imageUrl.startsWith('http')) {
                          return <img src={imageUrl} alt={relatedProduct.title} />;
                        }
                        // Если это путь, добавляем базовый URL API
                        else {
                          const fullUrl = `${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/${imageUrl.replace(/^\/+/, '')}`;
                          return <img src={fullUrl} alt={relatedProduct.title} />;
                        }
                      }
                      
                      return '🖼️';
                    })()}
                  </RelatedProductImage>
                  
                  <RelatedProductInfo>
                    <RelatedProductTitle>{relatedProduct.title}</RelatedProductTitle>
                    <RelatedProductPrice>{relatedProduct.price_per_day} ₽/день</RelatedProductPrice>
                    
                    {(relatedProduct.seller_city || relatedProduct.pickup_address) && (
                      <RelatedProductLocation>
                        <FaMapMarkerAlt />
                        {relatedProduct.seller_city || relatedProduct.pickup_address}
                      </RelatedProductLocation>
                    )}
                    
                    {(() => {
                      // Проверяем различные варианты рейтинга
                      let rating = null;
                      
                      // Приоритет 1: rating (может быть строкой или числом)
                      if (relatedProduct.rating !== undefined && relatedProduct.rating !== null) {
                        rating = parseFloat(relatedProduct.rating) || 0;
                      }
                      // Приоритет 2: avg_rating
                      else if (relatedProduct.avg_rating !== undefined && relatedProduct.avg_rating !== null) {
                        rating = parseFloat(relatedProduct.avg_rating) || 0;
                      }
                      // Приоритет 3: average_rating
                      else if (relatedProduct.average_rating !== undefined && relatedProduct.average_rating !== null) {
                        rating = parseFloat(relatedProduct.average_rating) || 0;
                      }
                      // Приоритет 4: вычисление из reviews
                      else if (relatedProduct.reviews && relatedProduct.reviews.length > 0) {
                        rating = relatedProduct.reviews.reduce((sum, review) => sum + (parseFloat(review.rating) || 0), 0) / relatedProduct.reviews.length;
                      }
                      
                      if (rating && rating > 0) {
                        return (
                          <RelatedProductRating>
                            <div style={{ display: 'flex', gap: '0.25rem' }}>
                              {renderStars(rating)}
                            </div>
                            <span>({rating.toFixed(1)})</span>
                            {(() => {
                              // Показываем количество отзывов, если доступно
                              const reviewsCount = relatedProduct.reviews_count || 
                                                 relatedProduct.reviews?.length || 
                                                 relatedProduct.total_reviews;
                              if (reviewsCount && reviewsCount > 0) {
                                return <span style={{ marginLeft: '0.5rem', color: '#6b7280' }}>• {reviewsCount} отзывов</span>;
                              }
                              return null;
                            })()}
                          </RelatedProductRating>
                        );
                      }
                      return null;
                    })()}
                  </RelatedProductInfo>
                </RelatedProductCard>
              );
            })}
            </RelatedProductsGrid>
          ) : (
            <RelatedProductsEmpty>
              <div>📦</div>
              <div>В этой категории пока нет других товаров</div>
            </RelatedProductsEmpty>
          )}
        </RelatedProductsSection>
      )}

      {/* Отзывы о товаре */}
      <ProductReviews productId={id} productTitle={product.title} />
      
      {/* Модальное окно с картой адреса */}
      <FreeAddressMapModal
        isOpen={showMapModal}
        onClose={() => setShowMapModal(false)}
        address={product?.pickup_address}
        productTitle={product?.title}
      />

      {/* Модальное окно чата */}
      <ChatModal
        isOpen={showChatModal}
        onClose={() => setShowChatModal(false)}
        productId={id}
        sellerInfo={seller}
        onStoreClick={handleStoreClick}
      />
    </ProductContainer>
  );
}

export default ProductPage; 