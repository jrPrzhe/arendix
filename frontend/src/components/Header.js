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
import { categoriesAPI } from '../utils/api';
import UnreadMessagesBadge from './UnreadMessagesBadge';
import UnreadNotificationsBadge from './UnreadNotificationsBadge';
import ThemeToggle from './ThemeToggle';

const HeaderContainer = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(var(--bg-primary-rgb), 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border-primary);
  z-index: 1000;
  padding: 0 2rem;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  @media (max-width: 768px) {
    padding: 0 1rem;
  }
`;

const Logo = styled(Link)`
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--accent-primary);
  text-decoration: none;
  
  &:hover {
    color: var(--accent-primary);
    opacity: 0.8;
  }
`;

const SearchContainer = styled.div`
  flex: 1;
  max-width: 500px;
  margin: 0 2rem;
  position: relative;

  @media (max-width: 768px) {
    display: none;
  }
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 2px solid var(--border-primary);
  border-radius: 25px;
  font-size: 1rem;
  background: var(--bg-card);
  color: var(--text-primary);
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px rgba(var(--accent-primary-rgb), 0.1);
  }

  &::placeholder {
    color: var(--text-muted);
  }
`;

const SearchIcon = styled(FaSearch)`
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-secondary);
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 1.5rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(Link)`
  color: var(--text-primary);
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    background: var(--bg-secondary);
    color: var(--accent-primary);
  }
`;

const CategoriesDropdown = styled.div`
  position: relative;
  display: inline-block;
`;

const CategoriesButton = styled.button`
  color: var(--text-primary);
  font-weight: 500;
  padding: 0.5rem 1rem;
  border: none;
  background: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    background: var(--bg-secondary);
    color: var(--accent-primary);
  }
`;

const CategoriesMenu = styled(motion.div)`
  position: absolute;
  top: 100%;
  left: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  min-width: 200px;
  z-index: 1001;
  overflow: hidden;
  margin-top: 0.5rem;
`;

const CategoryItem = styled(Link)`
  display: block;
  padding: 0.75rem 1rem;
  color: var(--text-primary);
  text-decoration: none;
  transition: background-color 0.2s;

  &:hover {
    background: var(--bg-secondary);
    color: var(--accent-primary);
  }

  &:not(:last-child) {
    border-bottom: 1px solid var(--border-secondary);
  }
`;

const UserActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const IconButton = styled(motion.button)`
  background: none;
  border: none;
  padding: 0.5rem;
  border-radius: 50%;
  color: var(--text-secondary);
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;

  &:hover {
    background: var(--bg-secondary);
    color: var(--accent-primary);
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
    background: var(--accent-primary);
    color: var(--text-inverse);

    &:hover {
      background: var(--accent-primary);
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
    color: var(--accent-primary);
  }
`;

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCategoriesMenuOpen, setIsCategoriesMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const userMenuRef = useRef(null);
  const userMenuContainerRef = useRef(null);
  const categoriesMenuRef = useRef(null);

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
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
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
        <Logo to="/">Arenda</Logo>
        
        <SearchContainer>
          <form onSubmit={handleSearch}>
            <SearchInput
              type="text"
              placeholder="Поиск декоративных элементов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <SearchIcon />
          </form>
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
          <NavLink to="/about">О нас</NavLink>
          <NavLink to="/contact">Контакты</NavLink>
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
              
              <IconButton
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/cart')}
              >
                <FaShoppingCart />
                {itemCount > 0 && <Badge>{itemCount}</Badge>}
              </IconButton>
              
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
                 <MobileNavLink to="/cart" onClick={() => handleMobileNavigation('/cart')}>
                   <FaShoppingCart style={{ marginRight: '0.5rem' }} />
                   Корзина
                 </MobileNavLink>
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