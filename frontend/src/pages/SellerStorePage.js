import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaStar, FaMapMarkerAlt, FaEnvelope, FaClock, FaTruck, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { sellersAPI, reviewsAPI, promotionsAPI } from '../utils/api';
import SellerReviews from '../components/SellerReviews';
import { useCart } from '../utils/cartContext';
import { getBannerUrl, getProductImageUrl } from '../utils/imageUtils';

const StoreContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const StoreHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20px;
  padding: 3rem 2rem;
  margin-bottom: 3rem;
  text-align: center;
  position: relative;
  overflow: hidden;
`;

const BannerBackground = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0.8;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(118, 75, 162, 0.3) 100%);
  }
`;

const SellerAvatar = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  margin: 0 auto 1.5rem;
  border: 4px solid rgba(255, 255, 255, 0.3);
`;

const SellerName = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
`;

const SellerLocation = styled.div`
  font-size: 1.1rem;
  opacity: 0.9;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
`;

const SellerRating = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  
  .stars {
    display: flex;
    gap: 0.25rem;
  }
  
  .star {
    color: #ffd700;
  }
`;

const SellerStats = styled.div`
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-top: 1.5rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
  }
`;

const StatItem = styled.div`
  text-align: center;
  
  .number {
    font-size: 1.5rem;
    font-weight: 700;
    display: block;
  }
  
  .label {
    font-size: 0.9rem;
    opacity: 0.8;
  }
`;

const StoreInfo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 3rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const InfoCard = styled.div`
  background: white;
  border-radius: 15px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 100%;
`;

const InfoTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1f2937;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const InfoContent = styled.div`
  color: #6b7280;
  line-height: 1.6;
`;

const ToggleButton = styled.button`
  background: none;
  border: none;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
`;

const ContactInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  
  .contact-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem 0;
    
    .icon {
      color: #667eea;
      width: 20px;
    }
  }
`;

// ===== Стильные компоненты для акций в стиле Pinterest =====
const PromotionsSection = styled.div`
  margin: 3rem 0;
  padding: 2rem 0;
`;

const PromotionsHeader = styled.div`
  text-align: center;
  margin-bottom: 3rem;
  position: relative;
  
  h2 {
    font-size: 2.5rem;
    font-weight: 700;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 1rem;
    position: relative;
    z-index: 2;
  }
  
  p {
    font-size: 1.1rem;
    color: #6b7280;
    max-width: 600px;
    margin: 0 auto;
    line-height: 1.6;
    position: relative;
    z-index: 2;
  }
  
  /* Добавляем декоративный фон */
  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%);
    border-radius: 50%;
    z-index: 1;
  }
`;

const PromotionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 2rem;
  padding: 0 1rem;
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 1.5rem;
    padding: 0 0.5rem;
  }
`;

const PromotionCard = styled(motion.div)`
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #ff6b6b, #4ecdc4, #45b7d1, #96ceb4, #feca57);
    z-index: 2;
  }
  
  /* Добавляем внутреннюю тень для глубины */
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 20px;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2);
    pointer-events: none;
  }
  
  /* Анимация появления */
  animation: fadeInUp 0.6s ease forwards;
  opacity: 0;
  transform: translateY(30px);
  
  &:nth-child(1) { animation-delay: 0.1s; }
  &:nth-child(2) { animation-delay: 0.2s; }
  &:nth-child(3) { animation-delay: 0.3s; }
  &:nth-child(4) { animation-delay: 0.4s; }
  &:nth-child(5) { animation-delay: 0.5s; }
  &:nth-child(6) { animation-delay: 0.6s; }
  
  @keyframes fadeInUp {
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const PromotionImageContainer = styled.div`
  position: relative;
  height: 200px;
  overflow: hidden;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
    filter: brightness(0.95);
  }
  
  /* Добавляем градиентный оверлей */
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.3));
    pointer-events: none;
  }
`;

const PromotionBadge = styled.div`
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, #ff6b6b, #ee5a24);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  z-index: 3;
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: pulse 2s infinite;
  
  @keyframes pulse {
    0% {
      box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
    }
    50% {
      box-shadow: 0 4px 20px rgba(255, 107, 107, 0.5);
    }
    100% {
      box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
    }
  }
`;

const PromotionContent = styled.div`
  padding: 1.5rem;
`;

const PromotionTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.75rem;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  position: relative;
  
  /* Добавляем подчеркивание при hover */
  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 2px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    transition: width 0.3s ease;
  }
`;

const PromotionDescription = styled.p`
  color: #6b7280;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding: 8px 0;
  border-left: 3px solid transparent;
  padding-left: 12px;
  transition: all 0.3s ease;
`;

const PromotionPrice = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #10b981;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 8px 12px;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%);
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  
  .currency {
    font-size: 1rem;
    color: #6b7280;
    font-weight: 500;
  }
`;

const PromotionPeriod = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #9ca3af;
  font-size: 0.85rem;
  margin-bottom: 1.5rem;
  padding: 6px 10px;
  background: rgba(245, 158, 11, 0.1);
  border-radius: 6px;
  border: 1px solid rgba(245, 158, 11, 0.2);
  
  .icon {
    color: #f59e0b;
    font-size: 1rem;
  }
`;

const PromotionButton = styled.button`
  width: 100%;
  padding: 12px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }
  
  &:hover::before {
    left: 100%;
  }
  
  /* Добавляем иконку стрелки */
  &::after {
    content: '→';
    position: absolute;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    transition: transform 0.3s ease;
  }
  
  &:hover::after {
    transform: translateY(-50%) translateX(4px);
  }
`;

const PromotionsEmpty = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #9ca3af;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
  border-radius: 20px;
  border: 2px dashed rgba(102, 126, 234, 0.2);
  
  .icon {
    font-size: 4rem;
    margin-bottom: 1rem;
    opacity: 0.5;
    animation: bounce 2s infinite;
  }
  
  h3 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
    color: #6b7280;
    font-weight: 600;
  }
  
  p {
    font-size: 1rem;
    line-height: 1.6;
    max-width: 400px;
    margin: 0 auto;
  }
  
  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-10px);
    }
    60% {
      transform: translateY(-5px);
    }
  }
`;

// ===== Дополнительные hover эффекты для акций =====
const PromotionCardWithHover = styled(PromotionCard)`
  &:hover ${PromotionImageContainer} img {
    transform: scale(1.05);
    filter: brightness(1.05);
  }
  
  &:hover ${PromotionTitle}::after {
    width: 100%;
  }
  
  &:hover ${PromotionDescription} {
    border-left-color: #667eea;
    padding-left: 16px;
    color: #374151;
  }
`;



const ProductCard = styled(motion.div)`
  border-radius: 8px;
  padding: 16px;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 300px;
  
  &:hover {
    transform: scale(1.02);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: #cbd5e0;
  }
`;

const ProductImage = styled.div`
  width: 300px;
  height: 150px;
  border-radius: 8px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 16px;
  overflow: hidden;
  position: relative;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProductInfo = styled.div`
  width: 100%;
  text-align: left;
`;

const ProductTitle = styled.h3`
  margin: 0 0 8px 0;
  color: #2d3748;
  font-size: 16px;
  font-weight: bold;
  text-align: left;
  width: 100%;
  line-height: 1.4;
`;

const ProductDescription = styled.p`
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 1rem;
  line-height: 1.5;
  text-align: left;
`;

const ProductPrice = styled.div`
  font-size: 1.25rem;
  font-weight: 600;
  color: #2563eb;
  margin-bottom: 1rem;
  text-align: left;
`;

const ProductLocation = styled.div`
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-align: left;
`;

const ProductStats = styled.div`
  display: flex;
  gap: 16px;
  margin: 8px 0;
  font-size: 12px;
  color: #999999;
  justify-content: flex-start;
  width: 100%;
`;

const ProductStatItem = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const ProductRating = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  font-size: 16px;
  font-weight: bold;
  color: #2d3748;
  justify-content: flex-end;
  width: 100%;
`;

const Stars = styled.div`
  color: #fbbf24;
  font-size: 14px;
`;



const ActionButton = styled.button`
  background: transparent;
  color: #2d3748;
  border: 1px solid #cccccc;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: normal;
  font-size: 14px;
  transition: all 0.3s ease;
  width: 100%;
  margin-top: 16px;
  
  &:hover {
    background: #cccccc;
    color: #2d3748;
  }
`;

const ReviewsSection = styled.div`
  margin-bottom: 3rem;
`;

const ReviewCard = styled.div`
  background: white;
  border-radius: 15px;
  padding: 1.5rem;
  margin-bottom: 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const ReviewerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ReviewerAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #667eea;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
`;

const ReviewRating = styled.div`
  display: flex;
  gap: 0.25rem;
  
  .star {
    color: #ffd700;
  }
`;

const ReviewDate = styled.div`
  color: #6b7280;
  font-size: 0.9rem;
`;

const ReviewText = styled.div`
  color: #374151;
  line-height: 1.6;
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const StoreLayout = styled.div`
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const CategoriesSidebar = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 2rem;
`;

const CategoriesTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #1f2937;
`;

const CategoryItem = styled.div`
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #4b5563;
  font-weight: 500;
  
  &:hover {
    color: #2563eb;
  }
  
  &.active {
    color: #2563eb;
    font-weight: 600;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const CategorySection = styled.div`
  margin-bottom: 3rem;
`;

const CategoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #e5e7eb;
`;

const CategoryTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #4b5563;
`;

const CategoryProductCount = styled.span`
  font-size: 0.875rem;
  color: #6b7280;
  background: #f3f4f6;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
`;

const ExpandButton = styled.button`
  background: none;
  border: none;
  color: #2563eb;
  font-size: 0.875rem;
  cursor: pointer;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
  }
`;

const ProductsGrid4x3 = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  
  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, 1fr);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const StoreBanner = styled.div`
  width: 100%;
  height: 360px;
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  margin-bottom: 3rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const BannerContent = styled.div`
  position: relative;
  z-index: 10;
  text-align: center;
  margin-bottom: 2rem;
  color: white;
`;

const BannerTitle = styled.h1`
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const BannerSubtitle = styled.p`
  font-size: 1.25rem;
  margin-bottom: 2rem;
  opacity: 0.9;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
  
  @media (max-width: 768px) {
    font-size: 1rem;
  }
`;

const BannerButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid white;
  padding: 1rem 2rem;
  border-radius: 50px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: white;
    color: #667eea;
    transform: translateY(-2px);
  }
`;

const ScheduleInfo = styled.div`
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  position: relative;
`;

const ScheduleTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ScheduleDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: #f3f4f6;
  }
`;

const TodaySchedule = styled.span`
  font-weight: 500;
  color: ${props => props.isOpen ? '#10b981' : props.isWorking ? '#f59e0b' : '#ef4444'};
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatusIndicator = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.isOpen ? '#10b981' : props.isWorking ? '#f59e0b' : '#ef4444'};
`;

const ScheduleIcon = styled.div`
  position: relative;
  color: #6b7280;
  cursor: pointer;
  
  &:hover {
    color: #374151;
  }
`;

const ScheduleTooltip = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  min-width: 300px;
  display: ${props => props.show ? 'block' : 'none'};
`;

const ScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const ScheduleDay = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 8px;
  
  .day-name {
    font-weight: 500;
    color: #374151;
  }
  
  .time {
    color: #6b7280;
    font-size: 0.875rem;
  }
  
  .closed {
    color: #ef4444;
    font-weight: 500;
  }
  
  &.today {
    background: #dbeafe;
    border: 1px solid #3b82f6;
  }
`;

function SellerStorePage() {
  const { sellerId } = useParams();
  const navigate = useNavigate();
  const [seller, setSeller] = useState(null);
  const [categories, setCategories] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [storeSettings, setStoreSettings] = useState(null);
  const [showScheduleTooltip, setShowScheduleTooltip] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const { addToCart } = useCart();

  // Decode the seller ID from URL
  const decodedSellerId = sellerId ? decodeURIComponent(sellerId) : null;

  useEffect(() => {
    if (decodedSellerId) {
      console.log('🚀 useEffect: Загружаем данные для продавца:', decodedSellerId);
      loadSellerData();
      loadSellerProducts();
      loadSellerReviews();
      loadStoreSettings();
      loadSellerPromotions();
    }
  }, [decodedSellerId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadSellerData = async () => {
    try {
      const response = await sellersAPI.getSeller(decodedSellerId);
      if (response.data.success) {
        setSeller(response.data.seller);
      } else {
        setError('Не удалось загрузить данные продавца');
      }
    } catch (error) {
      console.error('Ошибка загрузки данных продавца:', error);
      setError('Ошибка загрузки данных продавца');
      
      // Fallback to mock data for development
      setSeller({
        id: decodedSellerId,
        name: "Магазин декоративных элементов",
        store_name: "Магазин декоративных элементов",
        email: decodedSellerId.includes('@') ? decodedSellerId : "seller@example.com",
        phone: "+7 (999) 123-45-67",
        location: "Москва, Россия",
        rating: 4.8,
        totalReviews: 127,
        totalProducts: 45,
        totalOrders: 892,
        description: "Профессиональный магазин декоративных элементов для мероприятий. Мы предлагаем широкий ассортимент качественных товаров для украшения любых событий.",
        workingHours: "Пн-Пт: 9:00-18:00, Сб-Вс: 10:00-16:00",
        deliveryInfo: "Доставка по Москве в течение 24 часов. Самовывоз доступен.",
        avatar: "🏪"
      });
    }
  };

  const loadSellerProducts = async () => {
    try {
      console.log('Загружаем товары продавца с ID:', decodedSellerId);
      
      // Используем правильный API endpoint для получения товаров продавца
      const response = await sellersAPI.getSellerProducts(decodedSellerId, {
        status: 'active'
      });
      
      console.log('Ответ API товаров продавца:', response.data);
      
      if (response.data.success) {
        // Преобразуем товары в формат категорий для отображения
        const products = response.data.products || [];
        const categoriesMap = {};
        
        // Группируем товары по категориям
        products.forEach(product => {
          const categoryId = product.category_id || 'uncategorized';
          const categoryName = product.category_name || 'Без категории';
          
          if (!categoriesMap[categoryId]) {
            categoriesMap[categoryId] = {
              id: categoryId,
              name: categoryName,
              products: []
            };
          }
          
          categoriesMap[categoryId].products.push(product);
        });
        
        const categories = Object.values(categoriesMap);
        setCategories(categories);
        
        console.log('Установлено категорий:', categories.length);
        console.log('Общее количество товаров:', products.length);
        console.log('Товары по категориям:', categories);
      } else {
        console.error('API вернул ошибку:', response.data);
        setCategories([]);
      }
    } catch (error) {
      console.error('Ошибка загрузки товаров продавца:', error);
      setCategories([]);
    }
  };

  const loadSellerPromotions = async () => {
    try {
      const res = await promotionsAPI.getSellerPublicPromotions(decodedSellerId);
      if (res.data.success) setPromotions(res.data.promotions || []);
    } catch (e) {
      console.error('Ошибка загрузки акций продавца:', e);
    }
  };

  const loadSellerReviews = async () => {
    try {
      const response = await reviewsAPI.getSellerReviews(decodedSellerId);
      if (response.data.success) {
        setReviews(response.data.reviews);
      } else {
        // Fallback to mock data
        setReviews([
          {
            id: 1,
            reviewer: "Анна К.",
            rating: 5,
            text: "Отличный магазин! Товары качественные, доставка быстрая. Очень довольна покупкой.",
            date: "2024-01-15"
          },
          {
            id: 2,
            reviewer: "Михаил П.",
            rating: 4,
            text: "Хороший ассортимент, цены приемлемые. Рекомендую!",
            date: "2024-01-10"
          },
          {
            id: 3,
            reviewer: "Елена С.",
            rating: 5,
            text: "Профессиональный подход, все товары как на фото. Спасибо!",
            date: "2024-01-05"
          }
        ]);
      }
    } catch (error) {
      console.error('Ошибка загрузки отзывов:', error);
      // Use mock data as fallback
      setReviews([
        {
          id: 1,
          reviewer: "Анна К.",
          rating: 5,
          text: "Отличный магазин! Товары качественные, доставка быстрая. Очень довольна покупкой.",
          date: "2024-01-15"
        },
        {
          id: 2,
          reviewer: "Михаил П.",
          rating: 4,
          text: "Хороший ассортимент, цены приемлемые. Рекомендую!",
          date: "2024-01-10"
        },
        {
          id: 3,
          reviewer: "Елена С.",
          rating: 5,
          text: "Профессиональный подход, все товары как на фото. Спасибо!",
          date: "2024-01-05"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    addToCart(product, 1, startDate, endDate);
  };



  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar key={i} className={`star ${i < rating ? 'filled' : ''}`} />
    ));
  };

  const toggleCategoryExpansion = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const getVisibleProducts = (products, categoryId) => {
    const isExpanded = expandedCategories[categoryId];
    return isExpanded ? products : products.slice(0, 12); // 4x3 = 12 товаров
  };

  const getTotalProducts = () => {
    return categories.reduce((total, category) => total + category.products.length, 0);
  };

  const loadStoreSettings = async () => {
    try {
      console.log('🔍 Загружаем настройки магазина для продавца:', decodedSellerId);
      const response = await sellersAPI.getPublicSettings(decodedSellerId);
      console.log('📋 Ответ API настроек:', response.data);
      
      if (response.data.success) {
        setStoreSettings(response.data);
        console.log('✅ Настройки магазина загружены:', response.data);
      } else {
        console.error('❌ API вернул ошибку:', response.data);
      }
    } catch (error) {
      console.error('❌ Ошибка загрузки настроек магазина:', error);
      if (error.response) {
        console.error('❌ Детали ошибки:', {
          status: error.response.status,
          data: error.response.data
        });
      }
    }
  };

  // Функции для работы с расписанием
  const getTodaySchedule = () => {
    if (!storeSettings?.schedule) return null;
    
    const today = new Date().getDay(); // 0 = воскресенье, 1 = понедельник, etc.
    const todaySchedule = storeSettings.schedule.find(day => day.day_of_week === today);
    
    if (!todaySchedule || !todaySchedule.is_working_day) {
      return { isWorking: false };
    }
    
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    
    // Проверяем, открыт ли магазин сейчас
    const isOpenNow = currentTime >= todaySchedule.open_time && currentTime <= todaySchedule.close_time;
    
    return {
      isWorking: true,
      openTime: todaySchedule.open_time,
      closeTime: todaySchedule.close_time,
      isOpenNow
    };
  };

  const formatTime = (time) => {
    if (!time) return '';
    return time.substring(0, 5); // Убираем секунды, если есть
  };

  const getDayName = (dayOfWeek) => {
    const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    return days[dayOfWeek];
  };

  const isToday = (dayOfWeek) => {
    return new Date().getDay() === dayOfWeek;
  };

  if (loading) {
    return <LoadingSpinner>Загрузка магазина...</LoadingSpinner>;
  }

  if (error && !seller) {
    return <EmptyState>{error}</EmptyState>;
  }

  if (!seller) {
    return <EmptyState>Магазин не найден</EmptyState>;
  }

  // Отладочное логирование
  console.log('🔍 Состояние компонента:', {
    seller: seller ? { id: seller.id, name: seller.name, banner_image_url: seller.banner_image_url } : null,
    storeSettings: storeSettings ? { 
      banner: storeSettings.banner,
      hasBanner: !!storeSettings.banner?.banner_image_url,
      fullSettings: storeSettings
    } : null,
    bannerCondition: !!(seller?.banner_image_url || storeSettings?.banner?.banner_image_url),
    decodedSellerId
  });

  return (
    <StoreContainer>
      <StoreHeader>
        {/* Баннер магазина как фон */}
        {(() => {
          const hasBanner = !!(seller?.banner_image_url || storeSettings?.banner?.banner_image_url);
          console.log('🔍 Проверка отображения баннера:', {
            seller_banner: seller?.banner_image_url,
            store_banner: storeSettings?.banner?.banner_image_url,
            hasBanner,
            willRender: hasBanner
          });
          return hasBanner;
        })() && (
          <BannerBackground>
            {(() => {
              const bannerUrl = seller?.banner_image_url || storeSettings?.banner?.banner_image_url;
              const fullBannerUrl = getBannerUrl(bannerUrl);
              console.log('🔍 Формирование URL баннера:', {
                seller_banner: seller?.banner_image_url,
                store_banner: storeSettings?.banner?.banner_image_url,
                selected_banner: bannerUrl,
                finalUrl: fullBannerUrl
              });
              return (
                <img 
                  src={fullBannerUrl}
                  alt="Баннер магазина" 
                  onError={(e) => {
                    console.error('❌ Ошибка загрузки баннера:', e.target.src);
                    console.error('❌ Детали ошибки:', {
                      src: e.target.src,
                      naturalWidth: e.target.naturalWidth,
                      naturalHeight: e.target.naturalHeight,
                      complete: e.target.complete
                    });
                    e.target.style.display = 'none';
                    // Показываем fallback
                    e.target.nextSibling.style.display = 'block';
                  }}
                  onLoad={(e) => {
                    console.log('✅ Баннер успешно загружен:', fullBannerUrl);
                    console.log('✅ Детали изображения:', {
                      src: fullBannerUrl,
                      naturalWidth: e.target.naturalWidth,
                      naturalHeight: e.target.naturalHeight,
                      complete: e.target.complete
                    });
                  }}
                />
              );
            })()}
            {/* Fallback если баннер не загрузился */}
            <div style={{ 
              display: 'none',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%)',
              zIndex: 1
            }} />
          </BannerBackground>
        )}
        
        {/* Основной контент магазина */}
        <div style={{ position: 'relative', zIndex: 10 }}>
          <SellerAvatar>{seller.avatar}</SellerAvatar>
        <SellerName>{seller.store_name || seller.name}</SellerName>
        <SellerLocation>
          <FaMapMarkerAlt />
          {seller.location}
        </SellerLocation>
        <SellerRating>
          <div className="stars">
            {renderStars(Math.floor(seller.rating))}
          </div>
          <span>{seller.rating} ({seller.totalReviews} отзывов)</span>
        </SellerRating>
        <SellerStats>
          <StatItem>
            <span className="number">{seller.totalProducts}</span>
            <span className="label">Товаров</span>
          </StatItem>
          <StatItem>
            <span className="number">{seller.totalOrders}</span>
            <span className="label">Заказов</span>
          </StatItem>
          <StatItem>
            <span className="number">{seller.totalReviews}</span>
            <span className="label">Отзывов</span>
          </StatItem>
        </SellerStats>
        </div>
      </StoreHeader>

      <StoreInfo>
        <InfoCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <InfoTitle>
              <FaClock />
              О магазине
            </InfoTitle>
            <ToggleButton onClick={() => setAboutExpanded(prev => !prev)} aria-label="Переключить описание">
              {aboutExpanded ? <FaChevronUp /> : <FaChevronDown />}
            </ToggleButton>
          </div>
          <motion.div
            initial={false}
            animate={{ height: aboutExpanded ? 'auto' : 0, opacity: aboutExpanded ? 1 : 0 }}
            style={{ overflow: 'hidden' }}
          >
            <InfoContent>
              <p>{seller.description}</p>
              
              <br />
              <InfoTitle style={{ marginTop: '1rem' }}>
                <FaTruck />
                Контакты и доставка
              </InfoTitle>
              <ContactInfo>
                <div className="contact-item">
                  <FaEnvelope className="icon" />
                  <span>{seller.email}</span>
                </div>
                <div className="contact-item">
                  <FaMapMarkerAlt className="icon" />
                  <span>{storeSettings?.location?.address || seller.location}</span>
                </div>
              </ContactInfo>
              <div style={{ marginTop: '1rem' }}>
                <strong>Точки самовывоза продавца:</strong><br />
                {storeSettings?.addresses && storeSettings.addresses.length > 0 ? (
                  <div>
                    {storeSettings.addresses.map((addr) => (
                      <div key={addr.id} style={{ marginTop: '0.25rem' }}>
                        {addr.name ? `${addr.name}: ` : ''}{addr.address}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span>Информация об адресах не указана</span>
                )}
              </div>
            </InfoContent>
          </motion.div>
        </InfoCard>
        
        {/* Правая колонка с режимом работы */}
        <InfoCard>
          <InfoTitle>
            <FaClock />
            Режим работы
          </InfoTitle>
          <InfoContent>
            {storeSettings?.schedule && storeSettings.schedule.length > 0 ? (
              <div>
                <ScheduleDisplay
                  onMouseEnter={() => setShowScheduleTooltip(true)}
                  onMouseLeave={() => setShowScheduleTooltip(false)}
                >
                  <TodaySchedule
                    isOpen={(() => {
                      const todaySchedule = getTodaySchedule();
                      return todaySchedule?.isOpenNow || false;
                    })()}
                    isWorking={(() => {
                      const todaySchedule = getTodaySchedule();
                      return todaySchedule?.isWorking || false;
                    })()}
                  >
                    <StatusIndicator
                      isOpen={(() => {
                        const todaySchedule = getTodaySchedule();
                        return todaySchedule?.isOpenNow || false;
                      })()}
                      isWorking={(() => {
                        const todaySchedule = getTodaySchedule();
                        return todaySchedule?.isWorking || false;
                      })()}
                    />
                    {(() => {
                      const todaySchedule = getTodaySchedule();
                      if (!todaySchedule || !todaySchedule.isWorking) return 'Сегодня выходной';
                      if (todaySchedule.isOpenNow) return `Открыто до ${formatTime(todaySchedule.closeTime)}`;
                      return `Сегодня до ${formatTime(todaySchedule.closeTime)}`;
                    })()}
                  </TodaySchedule>
                  <ScheduleIcon>
                    <FaClock />
                    <ScheduleTooltip show={showScheduleTooltip}>
                      <ScheduleTitle>
                        <FaClock />
                        Полное расписание
                      </ScheduleTitle>
                      <ScheduleGrid>
                        {storeSettings.schedule.map((day) => (
                          <ScheduleDay 
                            key={day.day_of_week}
                            className={isToday(day.day_of_week) ? 'today' : ''}
                          >
                            <span className="day-name">{getDayName(day.day_of_week)}</span>
                            {day.is_working_day ? (
                              <span className="time">{formatTime(day.open_time)} - {formatTime(day.close_time)}</span>
                            ) : (
                              <span className="closed">Выходной</span>
                            )}
                          </ScheduleDay>
                        ))}
                      </ScheduleGrid>
                    </ScheduleTooltip>
                  </ScheduleIcon>
                </ScheduleDisplay>
              </div>
            ) : (
              <div style={{ marginTop: '0.5rem' }}>—</div>
            )}
          </InfoContent>
        </InfoCard>
      </StoreInfo>

      {/* Акции продавца */}
      {promotions && promotions.length > 0 && (
        <PromotionsSection>
          <PromotionsHeader>
            <h2>🎉 Специальные предложения</h2>
            <p>Уникальные комплекты товаров по выгодным ценам для ваших мероприятий</p>
          </PromotionsHeader>
          
          <PromotionsGrid>
            {promotions.map((promotion, index) => (
              <PromotionCardWithHover
                key={promotion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/promotion/${promotion.id}`)}
              >
                <PromotionImageContainer>
                  {promotion.cover_image_url ? (
                    <img 
                      alt={promotion.title} 
                      src={getProductImageUrl(promotion.cover_image_url)}
                    />
                  ) : (
                    <div style={{ 
                      width: '100%', 
                      height: '100%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      color: 'white',
                      fontSize: '3rem',
                      fontWeight: 'bold',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      🎉
                    </div>
                  )}
                  
                  <PromotionBadge>
                    {promotion.featured ? '⭐ Рекомендуем' : '🔥 Акция'}
                  </PromotionBadge>
                  
                  {/* Уведомление о тестировании */}
                  <div style={{
                    position: 'absolute',
                    bottom: '8px',
                    left: '8px',
                    background: 'rgba(251, 191, 36, 0.9)',
                    color: '#92400e',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.7rem',
                    fontWeight: '600',
                    backdropFilter: 'blur(4px)',
                    border: '1px solid rgba(251, 191, 36, 0.3)'
                  }}>
                    🧪 Тест
                  </div>
                </PromotionImageContainer>
                
                <PromotionContent>
                  <PromotionTitle>{promotion.title}</PromotionTitle>
                  
                  {promotion.description && (
                    <PromotionDescription>{promotion.description}</PromotionDescription>
                  )}
                  
                  {/* Уведомление о тестировании в контенте */}
                  <div style={{
                    marginBottom: '1rem',
                    padding: '8px 12px',
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    border: '1px solid #f59e0b',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    color: '#92400e',
                    textAlign: 'center',
                    fontWeight: '500'
                  }}>
                    🧪 Раздел в разработке
                  </div>
                  
                  <PromotionPrice>
                    {promotion.price}
                    <span className="currency">₽</span>
                  </PromotionPrice>
                  
                  <PromotionPeriod>
                    <span className="icon">⏰</span>
                    {promotion.starts_at ? new Date(promotion.starts_at).toLocaleDateString('ru-RU') : 'Действует'}
                    {promotion.ends_at && ` — ${new Date(promotion.ends_at).toLocaleDateString('ru-RU')}`}
                  </PromotionPeriod>
                  
                  <PromotionButton onClick={() => navigate(`/promotion/${promotion.id}`)}>
                    Перейти к акции →
                  </PromotionButton>
                </PromotionContent>
              </PromotionCardWithHover>
            ))}
          </PromotionsGrid>
        </PromotionsSection>
      )}
      
      {promotions && promotions.length === 0 && (
        <PromotionsSection>
          <PromotionsEmpty>
            <div className="icon">🎯</div>
            <h3>Пока нет активных акций</h3>
            <p>Следите за обновлениями! Скоро появятся специальные предложения и комплекты товаров.</p>
          </PromotionsEmpty>
        </PromotionsSection>
      )}

      <StoreLayout>
        <CategoriesSidebar>
          <CategoriesTitle>Категории</CategoriesTitle>
          <CategoryItem 
            className={selectedCategory === 'all' ? 'active' : ''}
            onClick={() => setSelectedCategory('all')}
          >
            Все товары ({getTotalProducts()})
          </CategoryItem>
          {categories.map((category) => (
            <CategoryItem
              key={category.id}
              className={selectedCategory === category.id ? 'active' : ''}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name} ({category.products.length})
            </CategoryItem>
          ))}
        </CategoriesSidebar>

        <div>
          {selectedCategory === 'all' ? (
            // Показываем все категории
            categories.map((category, index) => (
              <CategorySection key={category.id}>
                <CategoryHeader>
                  <div>
                    <CategoryTitle>{index + 1}. {category.name}</CategoryTitle>
                    <CategoryProductCount>{category.products.length} товаров</CategoryProductCount>
                  </div>
                  {category.products.length > 12 && (
                    <ExpandButton onClick={() => toggleCategoryExpansion(category.id)}>
                      {expandedCategories[category.id] ? 'Свернуть' : 'Показать все'}
                    </ExpandButton>
                  )}
                </CategoryHeader>
                
                <ProductsGrid4x3>
                  {getVisibleProducts(category.products, category.id).map((product) => {
                    const initials = product.title.substring(0, 2).toUpperCase();
                    const numericRating = typeof product.rating === 'number' ? product.rating : parseFloat(product.rating) || 0;
                    
                    return (
                      <ProductCard
                        key={product.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => navigate(`/product/${product.id}`)}
                      >
                        <ProductImage>
                          {(product.primary_image || product.main_image) ? (
                            <img 
                              src={getProductImageUrl(product.primary_image || product.main_image)} 
                              alt={product.title}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div style={{ 
                            display: (product.primary_image || product.main_image) ? 'none' : 'flex',
                            width: '100%', 
                            height: '100%', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
                            color: 'white',
                            fontSize: '2rem',
                            fontWeight: 'bold'
                          }}>
                            {initials}
                          </div>
                        </ProductImage>
                        
                        <ProductInfo>
                          <ProductTitle>{product.title}</ProductTitle>
                          
                          {numericRating > 0 && (
                            <ProductRating>
                              <Stars>{renderStars(numericRating)}</Stars>
                              <span>{numericRating.toFixed(1)}</span>
                            </ProductRating>
                          )}
                          
                          <ProductStats>
                            <ProductStatItem>
                              <span>💰</span>
                              <span>{product.price_per_day} ₽/день</span>
                            </ProductStatItem>
                            <ProductStatItem>
                              <span>📍</span>
                              <span>{product.pickup_address ? 'Самовывоз' : 'Доставка'}</span>
                            </ProductStatItem>
                            {product.images_count > 0 && (
                              <ProductStatItem>
                                <span>📷</span>
                                <span>{product.images_count} фото</span>
                              </ProductStatItem>
                            )}
                          </ProductStats>
                          
                          <ProductDescription>
                            {product.description ? 
                              (product.description.length > 80 ? 
                                product.description.substring(0, 80) + '...' : 
                                product.description
                              ) : 
                              'Описание товара не указано'
                            }
                          </ProductDescription>
                          
                          <ActionButton
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAddToCart(product);
                            }}
                          >
                            + В корзину
                          </ActionButton>
                        </ProductInfo>
                      </ProductCard>
                    );
                  })}
                </ProductsGrid4x3>
              </CategorySection>
            ))
          ) : (
            // Показываем товары выбранной категории
            (() => {
              const category = categories.find(c => c.id === selectedCategory);
              if (!category) return <EmptyState>Категория не найдена</EmptyState>;
              
              return (
                <CategorySection>
                  <CategoryHeader>
                    <div>
                      <CategoryTitle>{category.name}</CategoryTitle>
                      <CategoryProductCount>{category.products.length} товаров</CategoryProductCount>
                    </div>
                  </CategoryHeader>
                  
                  <ProductsGrid4x3>
                    {category.products.map((product) => {
                      const initials = product.title.substring(0, 2).toUpperCase();
                      const numericRating = typeof product.rating === 'number' ? product.rating : parseFloat(product.rating) || 0;
                      
                      return (
                        <ProductCard
                          key={product.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => navigate(`/product/${product.id}`)}
                        >
                                                  <ProductImage>
                          {(product.primary_image || product.main_image) ? (
                            <img 
                              src={getProductImageUrl(product.primary_image || product.main_image)} 
                              alt={product.title}
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div style={{ 
                            display: (product.primary_image || product.main_image) ? 'none' : 'flex',
                            width: '100%', 
                            height: '100%', 
                            justifyContent: 'center',
                            background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
                            color: 'white',
                            fontSize: '2rem',
                            fontWeight: 'bold'
                          }}>
                            {initials}
                          </div>
                        </ProductImage>
                          
                          <ProductInfo>
                            <ProductTitle>{product.title}</ProductTitle>
                            
                            {numericRating > 0 && (
                              <ProductRating>
                                <Stars>{renderStars(numericRating)}</Stars>
                                <span>{numericRating.toFixed(1)}</span>
                              </ProductRating>
                            )}
                            
                            <ProductStats>
                              <ProductStatItem>
                                <span>💰</span>
                                <span>{product.price_per_day} ₽/день</span>
                              </ProductStatItem>
                              <ProductStatItem>
                                <span>📍</span>
                                <span>{product.pickup_address ? 'Самовывоз' : 'Доставка'}</span>
                              </ProductStatItem>
                              {product.images_count > 0 && (
                                <ProductStatItem>
                                  <span>📷</span>
                                  <span>{product.images_count} фото</span>
                                </ProductStatItem>
                              )}
                            </ProductStats>
                            
                            <ProductDescription>
                              {product.description ? 
                                (product.description.length > 80 ? 
                                  product.description.substring(0, 80) + '...' : 
                                  product.description
                                ) : 
                                'Описание товара не указано'
                              }
                            </ProductDescription>
                            
                            <ActionButton
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddToCart(product);
                              }}
                            >
                              + В корзину
                            </ActionButton>
                          </ProductInfo>
                        </ProductCard>
                      );
                    })}
                  </ProductsGrid4x3>
                </CategorySection>
              );
            })()
          )}
          
          {categories.length === 0 && (
            <EmptyState>
              <h3>Товары не найдены</h3>
              <p>У этого продавца пока нет товаров</p>
            </EmptyState>
          )}
        </div>
      </StoreLayout>

      {/* Отзывы о продавце */}
      <SellerReviews sellerId={decodedSellerId} />
    </StoreContainer>
  );
}

export default SellerStorePage; 