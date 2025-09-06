import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  FaSearch, 
  FaUser, 
  FaBars, 
  FaTimes, 
  FaHeart, 
  FaShoppingCart,
  FaBell,
  FaSignOutAlt,
  FaCog,
  FaHome,
  FaThLarge,
  FaInfoCircle,
  FaEnvelope,
  FaCalendarAlt,
  FaStar,
  FaComments
} from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { useCart } from '../utils/cartContext';
import { useCity } from '../utils/cityContext';
import { categoriesAPI } from '../utils/api';
import UnreadMessagesBadge from './UnreadMessagesBadge';
import UnreadNotificationsBadge from './UnreadNotificationsBadge';
import ThemeToggle from './ThemeToggle';
import SearchDropdown from './SearchDropdown';
import CitySelector from './CitySelector';

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, rgba(var(--bg-primary-rgb), 0.98) 0%, rgba(var(--bg-secondary-rgb), 0.95) 100%);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(var(--border-primary-rgb), 0.2);
  z-index: 1000;
  padding: 0 2rem;
  height: 85px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);

  @media (max-width: 768px) {
    padding: 0 1rem;
    height: 75px;
  }
`;

const Logo = styled(Link)`
  font-size: 2rem;
  font-weight: 800;
  color: var(--accent-warning);
  text-decoration: none;
  background: linear-gradient(135deg, var(--accent-warning) 0%, var(--accent-primary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0 2px 4px rgba(var(--accent-warning-rgb), 0.3));
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    transform: translateY(-2px);
    filter: drop-shadow(0 4px 8px rgba(var(--accent-warning-rgb), 0.4));
  }

  @media (max-width: 768px) {
    font-size: 1.6rem;
  }
`;

const SearchContainer = styled.div`
  flex: 1;
  max-width: 700px;
  margin: 0 2.5rem;
  position: relative;

  @media (max-width: 1400px) {
    max-width: 600px;
    margin: 0 2rem;
  }

  @media (max-width: 1200px) {
    max-width: 500px;
    margin: 0 1.5rem;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 1.1rem 1.2rem 1.1rem 4rem;
  border: 2px solid rgba(var(--border-primary-rgb), 0.3);
  border-radius: 35px;
  font-size: 1.05rem;
  background: linear-gradient(135deg, rgba(var(--bg-card-rgb), 0.8) 0%, rgba(var(--bg-secondary-rgb), 0.6) 100%);
  color: var(--text-primary);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(15px);

  &:focus {
    outline: none;
    border-color: var(--accent-warning);
    box-shadow: 0 0 0 4px rgba(var(--accent-warning-rgb), 0.15), 0 12px 40px rgba(0, 0, 0, 0.12);
    transform: translateY(-3px);
    background: linear-gradient(135deg, rgba(var(--bg-primary-rgb), 0.9) 0%, rgba(var(--bg-card-rgb), 0.8) 100%);
  }

  &::placeholder {
    color: var(--text-muted);
    font-weight: 500;
    opacity: 0.8;
  }

  &:hover {
    border-color: rgba(var(--accent-warning-rgb), 0.5);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
`;

const SearchIcon = styled(FaSearch)`
  position: absolute;
  left: 1.5rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--accent-warning);
  font-size: 1.2rem;
  filter: drop-shadow(0 2px 4px rgba(var(--accent-warning-rgb), 0.4));
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  pointer-events: none;

  ${SearchInput}:focus + & {
    color: var(--accent-warning);
    transform: translateY(-50%) scale(1.15);
    filter: drop-shadow(0 4px 8px rgba(var(--accent-warning-rgb), 0.6));
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-left: 1rem;

  @media (max-width: 1200px) {
    gap: 1.5rem;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  color: var(--text-primary);
  font-weight: 600;
  font-size: 1rem;
  padding: 0.75rem 1.25rem;
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-decoration: none;
  position: relative;
  background: transparent;

  &:hover {
    background: linear-gradient(135deg, rgba(var(--accent-warning-rgb), 0.1) 0%, rgba(var(--accent-warning-rgb), 0.05) 100%);
    color: var(--accent-warning);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(var(--accent-warning-rgb), 0.15);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 1200px) {
    padding: 0.6rem 1rem;
    font-size: 0.95rem;
  }
`;

const CategoriesDropdown = styled.div`
  position: relative;
  display: inline-block;
`;

const CategoriesButton = styled.button`
  color: var(--text-primary);
  font-weight: 600;
  font-size: 1rem;
  padding: 0.75rem 1.25rem;
  border: none;
  background: transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;

  &:hover {
    background: linear-gradient(135deg, rgba(var(--accent-warning-rgb), 0.1) 0%, rgba(var(--accent-warning-rgb), 0.05) 100%);
    color: var(--accent-warning);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(var(--accent-warning-rgb), 0.15);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 1200px) {
    padding: 0.6rem 1rem;
    font-size: 0.95rem;
  }
`;

const CategoriesMenu = styled(motion.div)`
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  background: linear-gradient(135deg, var(--bg-card) 0%, var(--bg-secondary) 100%);
  border: 1px solid rgba(var(--border-primary-rgb), 0.2);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
  min-width: 220px;
  z-index: 1001;
  overflow: hidden;
  backdrop-filter: blur(20px);
`;

const CategoryItem = styled(Link)`
  display: block;
  padding: 1rem 1.5rem;
  color: var(--text-primary);
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;

  &:hover {
    background: linear-gradient(135deg, rgba(var(--accent-warning-rgb), 0.1) 0%, rgba(var(--accent-warning-rgb), 0.05) 100%);
    color: var(--accent-warning);
    transform: translateX(4px);
  }

  &:not(:last-child) {
    border-bottom: 1px solid rgba(var(--border-secondary-rgb), 0.3);
  }
`;

const UserActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-left: 1rem;

  @media (max-width: 1200px) {
    gap: 1rem;
  }
`;

const IconButton = styled(motion.button)`
  background: linear-gradient(135deg, rgba(var(--bg-card-rgb), 0.8) 0%, rgba(var(--bg-secondary-rgb), 0.6) 100%);
  border: 2px solid rgba(var(--border-primary-rgb), 0.3);
  padding: 0.75rem;
  border-radius: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);

  &:hover {
    background: linear-gradient(135deg, rgba(var(--accent-warning-rgb), 0.1) 0%, rgba(var(--accent-warning-rgb), 0.05) 100%);
    border-color: var(--accent-warning);
    color: var(--accent-warning);
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(var(--accent-warning-rgb), 0.15);
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 1200px) {
    padding: 0.6rem;
  }
`;

const Badge = styled.span`
  position: absolute;
  top: -5px;
  right: -5px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const UserMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  right: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  min-width: 200px;
  z-index: 1001;
  overflow: hidden;
`;

const UserMenuItem = styled.div`
  padding: 0.75rem 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-primary);
  transition: background-color 0.2s;

  &:hover {
    background: var(--bg-secondary);
  }

  &:not(:last-child) {
    border-bottom: 1px solid var(--border-secondary);
  }
`;

const UserInfo = styled.div`
  padding: 1rem;
  border-bottom: 1px solid var(--border-primary);
  background: var(--bg-secondary);
`;

const UserName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
`;

const UserEmail = styled.div`
  font-size: 0.875rem;
  color: var(--text-secondary);
`;

const AuthButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

const AuthButton = styled(Link)`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 500;
  text-decoration: none;
  transition: all 0.2s;

  &.primary {
    background: var(--accent-warning);
    color: var(--text-inverse);

    &:hover {
      background: var(--accent-warning);
      opacity: 0.9;
    }
  }

  &.secondary {
    background: transparent;
    color: var(--text-primary);
    border: 1px solid var(--border-primary);

    &:hover {
      background: var(--bg-secondary);
    }
  }
`;

const SellersButton = styled(Link)`
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, var(--accent-warning) 0%, var(--accent-primary) 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(var(--accent-warning-rgb), 0.3);

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 25px rgba(var(--accent-warning-rgb), 0.4);
    background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-warning) 100%);
  }

  &:active {
    transform: translateY(-1px);
  }

  @media (max-width: 1200px) {
    padding: 0.6rem 1.2rem;
    font-size: 0.95rem;
  }
`;

const MobileMenuButton = styled.button`
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-secondary);
  cursor: pointer;

  @media (max-width: 768px) {
    display: block;
  }
`;

const MobileMenu = styled(motion.div)`
  position: fixed;
  top: 80px;
  left: 0;
  right: 0;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-primary);
  padding: 1rem;
  display: none;

  @media (max-width: 768px) {
    display: block;
  }
`;

const MobileSearch = styled.div`
  margin-bottom: 1rem;
  position: relative;
`;

const MobileSearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 2px solid var(--border-primary);
  border-radius: 25px;
  font-size: 1rem;
  background: var(--bg-card);
  color: var(--text-primary);

  &::placeholder {
    color: var(--text-muted);
  }
`;

const MobileNav = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const MobileNavLink = styled(Link)`
  padding: 0.75rem 1rem;
  color: var(--text-primary);
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    background: var(--bg-secondary);
    color: var(--accent-warning);
  }
`;

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchDropdownVisible, setIsSearchDropdownVisible] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCategoriesMenuOpen, setIsCategoriesMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { selectedCity, updateSelectedCity } = useCity();
  const userMenuRef = useRef(null);
  const userMenuContainerRef = useRef(null);
  const categoriesMenuRef = useRef(null);

  // Отладочная информация
  useEffect(() => {
    console.log('🔍 Header - Состояние пользователя:', {
      user: user ? {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name
      } : null,
      token: localStorage.getItem('token') ? 'Присутствует' : 'Отсутствует',
      tokenPreview: localStorage.getItem('token') ? 
        localStorage.getItem('token').substring(0, 20) + '...' : 'Нет'
    });
  }, [user]);

  const loadCategories = React.useCallback(async () => {
    try {
      const response = await categoriesAPI.getCategories();
      if (response.data.success) {
        setCategories(response.data.categories);
      }
    } catch (error) {
      console.error('Ошибка загрузки категорий:', error);
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchDropdownVisible(false);
    }
  };

  const handleSearchInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsSearchDropdownVisible(value.trim().length >= 2);
  };

  const handleSearchInputFocus = () => {
    if (searchQuery.trim().length >= 2) {
      setIsSearchDropdownVisible(true);
    }
  };

  const closeSearchDropdown = () => {
    setIsSearchDropdownVisible(false);
  };

  const handleSearchResultClick = () => {
    setIsSearchDropdownVisible(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const toggleCategoriesMenu = () => {
    setIsCategoriesMenuOpen(!isCategoriesMenuOpen);
  };

  const handleCategoryClick = (categoryId) => {
    navigate(`/?category=${categoryId}`);
    setIsCategoriesMenuOpen(false);
  };

  const handleLogout = async () => {
    console.log('🔐 Выход из системы...');
    await logout();
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const handleMobileNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  // Загрузка категорий
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Закрытие меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Проверяем, что клик не на кнопке пользователя и не внутри меню
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        // Проверяем, что клик не внутри контейнера меню
        if (userMenuContainerRef.current && !userMenuContainerRef.current.contains(event.target)) {
          setIsUserMenuOpen(false);
        }
      }

      // Проверяем, что клик не на кнопке категорий и не внутри меню категорий
      if (categoriesMenuRef.current && !categoriesMenuRef.current.contains(event.target)) {
        setIsCategoriesMenuOpen(false);
      }
    };

    if (isUserMenuOpen || isCategoriesMenuOpen) {
      // Добавляем небольшую задержку, чтобы избежать немедленного закрытия
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 150);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen, isCategoriesMenuOpen]);

  return (
    <>
      <HeaderContainer>
        <Logo to="/">Arendix</Logo>
        
        <CitySelector 
          selectedCity={selectedCity}
          onCityChange={updateSelectedCity}
        />
        
        <SearchContainer>
          <form onSubmit={handleSearch}>
            <SearchInput
              type="text"
              placeholder="Поиск товаров, магазинов, категорий..."
              value={searchQuery}
              onChange={handleSearchInputChange}
              onFocus={handleSearchInputFocus}
            />
            <SearchIcon />
          </form>
          <SearchDropdown
            searchQuery={searchQuery}
            isVisible={isSearchDropdownVisible}
            onClose={closeSearchDropdown}
            onResultClick={handleSearchResultClick}
          />
        </SearchContainer>

        <Nav>
          <NavLink to="/">Главная</NavLink>
          <CategoriesDropdown ref={categoriesMenuRef}>
            <CategoriesButton onClick={toggleCategoriesMenu}>
              Категории
              <span style={{ fontSize: '0.8rem' }}>▼</span>
            </CategoriesButton>
            {isCategoriesMenuOpen && (
              <CategoriesMenu
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <CategoryItem
                  to="/categories"
                  onClick={() => setIsCategoriesMenuOpen(false)}
                >
                  Все категории
                </CategoryItem>
                {categories.map((category) => (
                  <CategoryItem
                    key={category.id}
                    to={`/categories/${category.id}`}
                    onClick={() => setIsCategoriesMenuOpen(false)}
                  >
                    {category.name}
                  </CategoryItem>
                ))}
              </CategoriesMenu>
            )}
          </CategoriesDropdown>
          <NavLink to="/news">Новости</NavLink>
          <NavLink to="/about">О нас</NavLink>
          <SellersButton to="/sellers">
            Продавцам
          </SellersButton>
        </Nav>

        <UserActions>
          <ThemeToggle />
          {user ? (
            <>
              <IconButton
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/favorites')}
              >
                <FaHeart />
              </IconButton>
              
              {/* Корзина скрыта
              <IconButton
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/cart')}
              >
                <FaShoppingCart />
                {itemCount > 0 && <Badge>{itemCount}</Badge>}
              </IconButton>
              */}
              
              <UnreadMessagesBadge>
                <IconButton
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/chat')}
                >
                  <FaComments />
                </IconButton>
              </UnreadMessagesBadge>
              
              <UnreadNotificationsBadge>
                <IconButton
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/notifications')}
                >
                  <FaBell />
                </IconButton>
              </UnreadNotificationsBadge>
              
              <IconButton
                ref={userMenuRef}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleUserMenu}
              >
                <FaUser />
              </IconButton>
              
              {isUserMenuOpen && (
                <UserMenu
                  ref={userMenuContainerRef}
                  data-user-menu
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <UserInfo>
                    <UserName>{user.first_name} {user.last_name}</UserName>
                    <UserEmail>{user.email}</UserEmail>
                  </UserInfo>
                  
                  <UserMenuItem onClick={() => {
                    console.log('👤 Переход в профиль...');
                    navigate('/profile');
                    setIsUserMenuOpen(false);
                  }}>
                    <FaUser />
                    Профиль
                  </UserMenuItem>
                  
                  {user.role === 'seller' && (
                    <>
                      <UserMenuItem onClick={() => {
                        navigate('/seller');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaCog />
                        Панель продавца
                      </UserMenuItem>
                      <UserMenuItem onClick={() => {
                        navigate('/seller/products');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaShoppingCart />
                        Мои товары
                      </UserMenuItem>
                      <UserMenuItem onClick={() => {
                        navigate('/seller/orders');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaBell />
                        Заказы
                      </UserMenuItem>
                      <UserMenuItem onClick={() => {
                        console.log('🔍 Переход в редактор магазина...');
                        console.log('👤 Пользователь:', user);
                        console.log('🔑 Токен:', localStorage.getItem('token') ? 'Присутствует' : 'Отсутствует');
                        console.log('🎯 Роль:', user?.role);
                        navigate('/seller/settings');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaCog />
                        Редактор магазина
                      </UserMenuItem>
                    </>
                  )}
                  
                  {user.role === 'client' && (
                    <>
                      <UserMenuItem onClick={() => {
                        navigate('/client');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaCog />
                        Личный кабинет
                      </UserMenuItem>
                      <UserMenuItem onClick={() => {
                        navigate('/client/bookings');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaShoppingCart />
                        Мои бронирования
                      </UserMenuItem>
                      <UserMenuItem onClick={() => {
                        navigate('/client/favorites');
                        setIsUserMenuOpen(false);
                      }}>
                        <FaHeart />
                        Избранное
                      </UserMenuItem>
                    </>
                  )}
                  
                  {user.role === 'admin' && (
                    <UserMenuItem onClick={() => {
                      console.log('👨‍💼 Переход в админ панель...');
                      navigate('/admin');
                      setIsUserMenuOpen(false);
                    }}>
                      <FaCog />
                      Админ панель
                    </UserMenuItem>
                  )}
                  
                  <UserMenuItem onClick={() => {
                    navigate('/bookings');
                    setIsUserMenuOpen(false);
                  }}>
                    <FaCalendarAlt />
                    Бронирования
                  </UserMenuItem>
                  
                  <UserMenuItem onClick={handleLogout}>
                    <FaSignOutAlt />
                    Выйти
                  </UserMenuItem>
                </UserMenu>
              )}
            </>
          ) : (
            <AuthButtons>
              <AuthButton to="/login" className="secondary">
                Войти
              </AuthButton>
              <AuthButton to="/register" className="primary">
                Регистрация
              </AuthButton>
            </AuthButtons>
          )}
        </UserActions>

        <MobileMenuButton onClick={toggleMobileMenu}>
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </MobileMenuButton>
      </HeaderContainer>

      {isMobileMenuOpen && (
        <MobileMenu
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <MobileSearch>
            <form onSubmit={handleSearch}>
              <MobileSearchInput
                type="text"
                placeholder="Поиск..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <SearchIcon />
            </form>
          </MobileSearch>
          
                     <MobileNav>
             {user && (
               <div style={{ 
                 padding: '1rem', 
                 borderBottom: '1px solid var(--border-primary)', 
                 marginBottom: '1rem',
                 background: 'var(--bg-secondary)',
                 borderRadius: '8px'
               }}>
                 <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                   {user.first_name} {user.last_name}
                 </div>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                   {user.email}
                 </div>
               </div>
             )}
             
             <MobileNavLink to="/" onClick={() => handleMobileNavigation('/')}>
               <FaHome style={{ marginRight: '0.5rem' }} />
               Главная
             </MobileNavLink>
             <MobileNavLink to="/categories" onClick={() => handleMobileNavigation('/categories')}>
               <FaThLarge style={{ marginRight: '0.5rem' }} />
               Категории
             </MobileNavLink>
             <MobileNavLink to="/about" onClick={() => handleMobileNavigation('/about')}>
               <FaInfoCircle style={{ marginRight: '0.5rem' }} />
               О нас
             </MobileNavLink>
             <MobileNavLink to="/contact" onClick={() => handleMobileNavigation('/contact')}>
               <FaEnvelope style={{ marginRight: '0.5rem' }} />
               Контакты
             </MobileNavLink>
            
                         {user ? (
               <>
                 <MobileNavLink to="/profile" onClick={() => handleMobileNavigation('/profile')}>
                   <FaUser style={{ marginRight: '0.5rem' }} />
                   Профиль
                 </MobileNavLink>
                 
                 {user.role === 'seller' && (
                   <>
                     <MobileNavLink to="/seller" onClick={() => handleMobileNavigation('/seller')}>
                       <FaCog style={{ marginRight: '0.5rem' }} />
                       Панель продавца
                     </MobileNavLink>
                     <MobileNavLink to="/seller/products" onClick={() => handleMobileNavigation('/seller/products')}>
                       <FaShoppingCart style={{ marginRight: '0.5rem' }} />
                       Мои товары
                     </MobileNavLink>
                     <MobileNavLink to="/seller/orders" onClick={() => handleMobileNavigation('/seller/orders')}>
                       <FaBell style={{ marginRight: '0.5rem' }} />
                       Заказы
                     </MobileNavLink>
                     <MobileNavLink to="/seller/settings" onClick={() => handleMobileNavigation('/seller/settings')}>
                       <FaCog style={{ marginRight: '0.5rem' }} />
                       Редактор магазина
                     </MobileNavLink>
                   </>
                 )}
                 
                 {user.role === 'client' && (
                   <>
                     <MobileNavLink to="/client" onClick={() => handleMobileNavigation('/client')}>
                       <FaCog style={{ marginRight: '0.5rem' }} />
                       Личный кабинет
                     </MobileNavLink>
                     <MobileNavLink to="/client/bookings" onClick={() => handleMobileNavigation('/client/bookings')}>
                       <FaCalendarAlt style={{ marginRight: '0.5rem' }} />
                       Мои бронирования
                     </MobileNavLink>
                     <MobileNavLink to="/client/favorites" onClick={() => handleMobileNavigation('/client/favorites')}>
                       <FaStar style={{ marginRight: '0.5rem' }} />
                       Избранное
                     </MobileNavLink>
                   </>
                 )}
                 
                 {user.role === 'admin' && (
                   <MobileNavLink to="/admin" onClick={() => handleMobileNavigation('/admin')}>
                     <FaCog style={{ marginRight: '0.5rem' }} />
                     Админ панель
                   </MobileNavLink>
                 )}
                 
                 <MobileNavLink to="/favorites" onClick={() => handleMobileNavigation('/favorites')}>
                   <FaHeart style={{ marginRight: '0.5rem' }} />
                   Избранное
                 </MobileNavLink>
                 {/* Корзина скрыта
                 <MobileNavLink to="/cart" onClick={() => handleMobileNavigation('/cart')}>
                   <FaShoppingCart style={{ marginRight: '0.5rem' }} />
                   Корзина
                 </MobileNavLink>
                 */}
                 <MobileNavLink to="/" onClick={handleLogout}>
                   <FaSignOutAlt style={{ marginRight: '0.5rem' }} />
                   Выйти
                 </MobileNavLink>
               </>
                          ) : (
               <>
                 <MobileNavLink to="/login" onClick={() => handleMobileNavigation('/login')}>
                   <FaUser style={{ marginRight: '0.5rem' }} />
                   Войти
                 </MobileNavLink>
                 <MobileNavLink to="/register" onClick={() => handleMobileNavigation('/register')}>
                   <FaUser style={{ marginRight: '0.5rem' }} />
                   Регистрация
                 </MobileNavLink>
               </>
             )}
          </MobileNav>
        </MobileMenu>
      )}
    </>
  );
}

export default Header; 