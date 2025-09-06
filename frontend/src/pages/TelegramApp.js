import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaTelegram, FaSignInAlt, FaExclamationTriangle, FaSpinner } from 'react-icons/fa';
import { api } from '../utils/api';

const TelegramApp = () => {
    const [isInitialized, setIsInitialized] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [initData, setInitData] = useState(null);

    useEffect(() => {
        initializeTelegramApp();
    }, []);

    const initializeTelegramApp = async () => {
        try {
            // Проверяем, запущено ли приложение в Telegram
            if (window.Telegram && window.Telegram.WebApp) {
                const tg = window.Telegram.WebApp;
                
                // Инициализируем приложение
                tg.ready();
                tg.expand();
                
                // Получаем данные инициализации
                const data = tg.initData;
                setInitData(data);
                
                // Авторизуемся через Telegram
                await authenticateWithTelegram(data);
            } else {
                setError('Это приложение должно быть запущено из Telegram');
                setLoading(false);
            }
        } catch (error) {
            console.error('Ошибка инициализации Telegram Web App:', error);
            setError('Ошибка инициализации приложения');
            setLoading(false);
        }
    };

    const authenticateWithTelegram = async (data) => {
        try {
            const response = await api.post('/telegram/webapp/auth', {
                initData: data
            });

            if (response.data.success) {
                setUser(response.data.user);
                // Сохраняем токен
                localStorage.setItem('telegram_token', response.data.token);
                // Устанавливаем заголовок авторизации для API
                api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
            } else {
                setError(response.data.message);
            }
        } catch (error) {
            if (error.response?.status === 404) {
                setError('Аккаунт не найден. Необходимо привязать Telegram-аккаунт в личном кабинете.');
            } else {
                setError('Ошибка авторизации через Telegram');
            }
        } finally {
            setLoading(false);
            setIsInitialized(true);
        }
    };

    const openMainSite = () => {
        window.open('https://your-site.com', '_blank');
    };

    if (loading) {
        return (
            <LoadingContainer>
                <LoadingSpinner>
                    <FaSpinner />
                </LoadingSpinner>
                <LoadingText>Инициализация приложения...</LoadingText>
            </LoadingContainer>
        );
    }

    if (error) {
        return (
            <ErrorContainer>
                <ErrorIcon>
                    <FaExclamationTriangle />
                </ErrorIcon>
                <ErrorTitle>Ошибка инициализации</ErrorTitle>
                <ErrorMessage>{error}</ErrorMessage>
                <ActionButton onClick={openMainSite}>
                    Открыть основной сайт
                </ActionButton>
            </ErrorContainer>
        );
    }

    if (!user) {
        return (
            <UnauthorizedContainer>
                <TelegramIcon>
                    <FaTelegram />
                </TelegramIcon>
                <UnauthorizedTitle>Требуется авторизация</UnauthorizedTitle>
                <UnauthorizedMessage>
                    Для использования приложения необходимо привязать Telegram-аккаунт 
                    в личном кабинете на основном сайте.
                </UnauthorizedMessage>
                <ActionButton onClick={openMainSite}>
                    <FaSignInAlt />
                    Перейти в личный кабинет
                </ActionButton>
            </UnauthorizedContainer>
        );
    }

    return (
        <AppContainer>
            <Header>
                <UserInfo>
                    <Avatar src={user.avatarUrl || '/default-avatar.png'} alt="Avatar" />
                    <UserDetails>
                        <UserName>{user.firstName} {user.lastName}</UserName>
                        <UserRole>Продавец</UserRole>
                        {user.storeName && <StoreName>{user.storeName}</StoreName>}
                    </UserDetails>
                </UserInfo>
                <TelegramBadge>
                    <FaTelegram />
                    Telegram
                </TelegramBadge>
            </Header>

            <Content>
                <WelcomeSection>
                    <WelcomeTitle>Добро пожаловать в Telegram Web App!</WelcomeTitle>
                    <WelcomeMessage>
                        Здесь вы можете управлять заказами и получать уведомления прямо из Telegram.
                    </WelcomeMessage>
                </WelcomeSection>

                <QuickActions>
                    <ActionCard>
                        <ActionIcon>📋</ActionIcon>
                        <ActionTitle>Мои заказы</ActionTitle>
                        <ActionDescription>Просмотр и управление заказами</ActionDescription>
                    </ActionCard>
                    
                    <ActionCard>
                        <ActionIcon>💬</ActionIcon>
                        <ActionTitle>Сообщения</ActionTitle>
                        <ActionDescription>Чат с клиентами</ActionDescription>
                    </ActionCard>
                    
                    <ActionCard>
                        <ActionIcon>📊</ActionIcon>
                        <ActionTitle>Статистика</ActionTitle>
                        <ActionDescription>Аналитика продаж</ActionDescription>
                    </ActionCard>
                    
                    <ActionCard>
                        <ActionIcon>⚙️</ActionIcon>
                        <ActionTitle>Настройки</ActionTitle>
                        <ActionDescription>Управление профилем</ActionDescription>
                    </ActionCard>
                </QuickActions>

                <InfoSection>
                    <InfoTitle>О приложении</InfoTitle>
                    <InfoText>
                        Это облегченная версия личного кабинета продавца, 
                        оптимизированная для использования в Telegram. 
                        Для полного функционала используйте основной сайт.
                    </InfoText>
                </InfoSection>
            </Content>
        </AppContainer>
    );
};

const AppContainer = styled.div`
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
`;

const Header = styled.header`
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
`;

const UserInfo = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
`;

const Avatar = styled.img`
    width: 48px;
    height: 48px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #667eea;
`;

const UserDetails = styled.div`
    display: flex;
    flex-direction: column;
`;

const UserName = styled.h2`
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #333;
`;

const UserRole = styled.span`
    font-size: 14px;
    color: #667eea;
    font-weight: 500;
`;

const StoreName = styled.span`
    font-size: 12px;
    color: #666;
    font-style: italic;
`;

const TelegramBadge = styled.div`
    background: #0088cc;
    color: white;
    padding: 8px 16px;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 8px;
    
    svg {
        font-size: 16px;
    }
`;

const Content = styled.main`
    padding: 24px 20px;
    max-width: 600px;
    margin: 0 auto;
`;

const WelcomeSection = styled.section`
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 24px;
    margin-bottom: 24px;
    text-align: center;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const WelcomeTitle = styled.h1`
    margin: 0 0 16px 0;
    font-size: 24px;
    font-weight: 700;
    color: #333;
`;

const WelcomeMessage = styled.p`
    margin: 0;
    color: #666;
    line-height: 1.6;
    font-size: 16px;
`;

const QuickActions = styled.div`
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 24px;
`;

const ActionCard = styled.div`
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 20px;
    text-align: center;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s, box-shadow 0.2s;
    
    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
    }
`;

const ActionIcon = styled.div`
    font-size: 32px;
    margin-bottom: 12px;
`;

const ActionTitle = styled.h3`
    margin: 0 0 8px 0;
    font-size: 16px;
    font-weight: 600;
    color: #333;
`;

const ActionDescription = styled.p`
    margin: 0;
    font-size: 14px;
    color: #666;
    line-height: 1.4;
`;

const InfoSection = styled.section`
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const InfoTitle = styled.h3`
    margin: 0 0 16px 0;
    font-size: 18px;
    font-weight: 600;
    color: #333;
`;

const InfoText = styled.p`
    margin: 0;
    color: #666;
    line-height: 1.6;
    font-size: 14px;
`;

const LoadingContainer = styled.div`
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: white;
`;

const LoadingSpinner = styled.div`
    font-size: 48px;
    margin-bottom: 24px;
    animation: spin 1s linear infinite;
    
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;

const LoadingText = styled.p`
    font-size: 18px;
    margin: 0;
    opacity: 0.9;
`;

const ErrorContainer = styled.div`
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    text-align: center;
    color: white;
`;

const ErrorIcon = styled.div`
    font-size: 64px;
    color: #ff6b6b;
    margin-bottom: 24px;
`;

const ErrorTitle = styled.h1`
    margin: 0 0 16px 0;
    font-size: 24px;
    font-weight: 600;
`;

const ErrorMessage = styled.p`
    margin: 0 0 32px 0;
    font-size: 16px;
    line-height: 1.6;
    opacity: 0.9;
    max-width: 400px;
`;

const UnauthorizedContainer = styled.div`
    min-height: 100vh;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 24px;
    text-align: center;
    color: white;
`;

const TelegramIcon = styled.div`
    font-size: 64px;
    color: #0088cc;
    margin-bottom: 24px;
`;

const UnauthorizedTitle = styled.h1`
    margin: 0 0 16px 0;
    font-size: 24px;
    font-weight: 600;
`;

const UnauthorizedMessage = styled.p`
    margin: 0 0 32px 0;
    font-size: 16px;
    line-height: 1.6;
    opacity: 0.9;
    max-width: 400px;
`;

const ActionButton = styled.button`
    background: rgba(255, 255, 255, 0.2);
    color: white;
    border: 2px solid rgba(255, 255, 255, 0.3);
    padding: 16px 32px;
    border-radius: 25px;
    font-size: 16px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 8px;
    
    &:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.5);
        transform: translateY(-2px);
    }
    
    svg {
        font-size: 18px;
    }
`;

export default TelegramApp;
