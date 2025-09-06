import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import styled from 'styled-components';

// Контексты
import { AuthProvider } from './utils/authContext';
import { CartProvider } from './utils/cartContext';
import { CityProvider } from './utils/cityContext';
import { ThemeProvider } from './utils/themeContext';

// Стили
import { GlobalStyle } from './styles/globalStyles';

// Компоненты страниц
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import SellerStorePage from './pages/SellerStorePage';
import ProfilePage from './pages/ProfilePage';
import FavoritesPage from './pages/FavoritesPage';
import NotificationsPage from './pages/NotificationsPage';
import ClientDashboard from './pages/ClientDashboard';
import SellerDashboard from './pages/SellerDashboard';
import SellerSettingsPage from './pages/SellerSettingsPage';
import AdminDashboard from './pages/AdminDashboard';
import EmailCampaignsPage from './pages/admin/EmailCampaignsPage';
import TelegramCampaignsPage from './pages/admin/TelegramCampaignsPage';
import NewsManagement from './components/admin/NewsManagement';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import EmailVerificationPage from './pages/EmailVerificationPage';
import PDFTestPage from './pages/PDFTestPage';
import CategoriesPage from './pages/CategoriesPage';
import AboutPage from './pages/AboutPage';
import SearchPage from './pages/SearchPage';
import SellersPage from './pages/SellersPage';
import PromotionPage from './pages/PromotionPage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';

// Компоненты
import Header from './components/Header';
import Footer from './components/Footer';
import ApiTest from './components/ApiTest';
import LogoutTest from './components/LogoutTest';
import MenuTest from './components/MenuTest';
import AuthTest from './components/AuthTest';
import AuthDebug from './components/AuthDebug';
import ChatPage from './pages/ChatPage';
import BookingsPage from './pages/BookingsPage';
import CreateTestBooking from './pages/CreateTestBooking';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Создание клиента для React Query
const queryClient = new QueryClient();



const AppContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-primary);
  color: var(--text-primary);
`;

const MainContent = styled.main`
  flex: 1;
  padding-top: 80px; // Отступ для фиксированного header
  display: flex;
  flex-direction: column;
  min-height: 0; // Important for flexbox behavior
  background-color: var(--bg-primary);
`;

// Компонент для условного отображения Footer
const ConditionalFooter = () => {
  const location = useLocation();
  const hideFooterRoutes = ['/chat'];
  
  if (hideFooterRoutes.includes(location.pathname)) {
    return null;
  }
  
  return <Footer />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <CityProvider>
              <GlobalStyle />
              <Router>
                <AppContainer>
                  <Header />
                  <MainContent>
                <Routes>
                {/* Публичные маршруты */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/sellers" element={<SellersPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/categories/:categoryId" element={<CategoriesPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/promotion/:id" element={<PromotionPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/news/:slug" element={<NewsDetailPage />} />
                {/* <Route path="/cart" element={<CartPage />} /> - Корзина скрыта */}
                <Route path="/seller/:sellerId" element={<SellerStorePage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/api-test" element={<ApiTest />} />
                        <Route path="/logout-test" element={<LogoutTest />} />
        <Route path="/menu-test" element={<MenuTest />} />
        <Route path="/auth-test" element={<AuthTest />} />
        <Route path="/auth-debug" element={<AuthDebug />} />
        <Route path="/pdf-test" element={<PDFTestPage />} />
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
                        <Route path="/bookings" element={<ProtectedRoute><BookingsPage /></ProtectedRoute>} />
                <Route path="/create-booking" element={<ProtectedRoute><CreateTestBooking /></ProtectedRoute>} />
                
                {/* Маршруты аутентификации */}
                <Route path="/login" element={
                  <ProtectedRoute requireAuth={false}>
                    <LoginPage />
                  </ProtectedRoute>
                } />
                <Route path="/register" element={
                  <ProtectedRoute requireAuth={false}>
                    <RegisterPage />
                  </ProtectedRoute>
                } />
                <Route path="/forgot-password" element={
                  <ProtectedRoute requireAuth={false}>
                    <ForgotPasswordPage />
                  </ProtectedRoute>
                } />
                <Route path="/reset-password/:token" element={
                  <ProtectedRoute requireAuth={false}>
                    <ResetPasswordPage />
                  </ProtectedRoute>
                } />
                <Route path="/verify-email/:token" element={
                  <ProtectedRoute requireAuth={false}>
                    <EmailVerificationPage />
                  </ProtectedRoute>
                } />
                
                {/* Защищенные маршруты */}
                <Route path="/client" element={
                  <ProtectedRoute roles={['client']}>
                    <ClientDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/seller" element={
                  <ProtectedRoute roles={['seller']}>
                    <SellerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                
                {/* Маршруты профиля */}
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } />
                
                {/* Дополнительные маршруты для продавцов */}
                <Route path="/seller/products" element={
                  <ProtectedRoute roles={['seller']}>
                    <SellerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/seller/orders" element={
                  <ProtectedRoute roles={['seller']}>
                    <SellerDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/seller/settings" element={
                  <ProtectedRoute roles={['seller']}>
                    <SellerSettingsPage />
                  </ProtectedRoute>
                } />
                
                {/* Дополнительные маршруты для клиентов */}
                <Route path="/client/bookings" element={
                  <ProtectedRoute roles={['client']}>
                    <ClientDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/client/favorites" element={
                  <ProtectedRoute roles={['client']}>
                    <ClientDashboard />
                  </ProtectedRoute>
                } />
                
                {/* Дополнительные маршруты для админов */}
                <Route path="/admin/users" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/products" element={
                  <ProtectedRoute roles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/admin/email-campaigns" element={
                  <ProtectedRoute roles={['admin']}>
                    <EmailCampaignsPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/telegram-campaigns" element={
                  <ProtectedRoute roles={['admin']}>
                    <TelegramCampaignsPage />
                  </ProtectedRoute>
                } />
                <Route path="/admin/news" element={
                  <ProtectedRoute roles={['admin']}>
                    <NewsManagement />
                  </ProtectedRoute>
                } />
                <Route path="/admin/news/create" element={
                  <ProtectedRoute roles={['admin']}>
                    <NewsManagement />
                  </ProtectedRoute>
                } />
              </Routes>
            </MainContent>
            <ConditionalFooter />
          </AppContainer>
        </Router>
        </CityProvider>
        </CartProvider>
      </AuthProvider>
        </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App; 