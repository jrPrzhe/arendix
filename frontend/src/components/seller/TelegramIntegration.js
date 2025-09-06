import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaTelegram, FaCheck, FaTimes, FaBell, FaBellSlash } from 'react-icons/fa';
import api from '../../utils/api';

const TelegramIntegration = () => {
    const [status, setStatus] = useState({
        isConnected: false,
        username: null,
        notificationsEnabled: true
    });
    const [loading, setLoading] = useState(false);
    const [bindingCode, setBindingCode] = useState(null);
    const [showCode, setShowCode] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        fetchTelegramStatus();
    }, []);

    const fetchTelegramStatus = async () => {
        try {
            const response = await api.get('/telegram/status');
            if (response.data.success) {
                setStatus(response.data.data);
            }
        } catch (error) {
            console.error('Ошибка получения статуса Telegram:', error);
        }
    };

    const generateBindingCode = async () => {
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await api.post('/telegram/binding/generate');
            if (response.data.success) {
                setBindingCode(response.data.code);
                setShowCode(true);
                setSuccess('Код для привязки сгенерирован!');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Ошибка генерации кода');
        } finally {
            setLoading(false);
        }
    };

    const disconnectTelegram = async () => {
        if (!window.confirm('Вы уверены, что хотите отключить Telegram-интеграцию?')) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await api.post('/telegram/disconnect');
            if (response.data.success) {
                setStatus({
                    isConnected: false,
                    username: null,
                    notificationsEnabled: true
                });
                setSuccess('Telegram-аккаунт отключен');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Ошибка отключения');
        } finally {
            setLoading(false);
        }
    };

    const toggleNotifications = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.post('/telegram/notifications/toggle', {
                enabled: !status.notificationsEnabled
            });
            if (response.data.success) {
                setStatus(prev => ({
                    ...prev,
                    notificationsEnabled: !prev.notificationsEnabled
                }));
                setSuccess(`Уведомления ${!status.notificationsEnabled ? 'включены' : 'отключены'}`);
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Ошибка переключения уведомлений');
        } finally {
            setLoading(false);
        }
    };

    const sendTestNotification = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.post('/telegram/test/send');
            if (response.data.success) {
                setSuccess('Тестовое уведомление отправлено! Проверьте Telegram.');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Ошибка отправки тестового уведомления');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setSuccess('Код скопирован в буфер обмена!');
    };

    return (
        <Container>
            <Header>
                <Icon>
                    <FaTelegram />
                </Icon>
                <Title>Интеграция с Telegram</Title>
            </Header>

            {error && (
                <ErrorMessage>
                    <FaTimes />
                    {error}
                </ErrorMessage>
            )}

            {success && (
                <SuccessMessage>
                    <FaCheck />
                    {success}
                </SuccessMessage>
            )}

            {status.isConnected ? (
                <ConnectedState>
                    <StatusBadge connected>
                        <FaCheck />
                        Подключен
                    </StatusBadge>
                    
                    <UserInfo>
                        <span>Username: @{status.username || 'Не указан'}</span>
                    </UserInfo>

                    <NotificationToggle>
                        <span>Telegram-уведомления:</span>
                        <ToggleButton
                            enabled={status.notificationsEnabled}
                            onClick={toggleNotifications}
                            disabled={loading}
                        >
                            {status.notificationsEnabled ? <FaBell /> : <FaBellSlash />}
                            {status.notificationsEnabled ? 'Включены' : 'Отключены'}
                        </ToggleButton>
                    </NotificationToggle>

                    <ActionButtons>
                        <Button onClick={sendTestNotification} disabled={loading}>
                            {loading ? 'Отправка...' : 'Отправить тест'}
                        </Button>
                        <Button danger onClick={disconnectTelegram} disabled={loading}>
                            {loading ? 'Отключение...' : 'Отключить'}
                        </Button>
                    </ActionButtons>
                </ConnectedState>
            ) : (
                <DisconnectedState>
                    <StatusBadge>
                        <FaTimes />
                        Не подключен
                    </StatusBadge>
                    
                    <Description>
                        Подключите Telegram для получения мгновенных уведомлений о новых заказах, 
                        изменениях статусов и сообщениях от клиентов.
                    </Description>

                    <BindingInstructions>
                        <h4>Как подключить:</h4>
                        <ol>
                            <li>Нажмите кнопку "Подключить Telegram"</li>
                            <li>Скопируйте полученный код</li>
                            <li>Перейдите в бота @ww_parking_bot</li>
                            <li>Отправьте команду /start</li>
                            <li>Введите полученный код</li>
                        </ol>
                    </BindingInstructions>

                    <Button 
                        primary 
                        onClick={generateBindingCode} 
                        disabled={loading}
                    >
                        {loading ? 'Генерация...' : 'Подключить Telegram'}
                    </Button>
                </DisconnectedState>
            )}

            {showCode && bindingCode && (
                <CodeModal>
                    <CodeHeader>
                        <h3>Код для привязки Telegram</h3>
                        <CloseButton onClick={() => setShowCode(false)}>
                            <FaTimes />
                        </CloseButton>
                    </CodeHeader>
                    
                    <CodeContent>
                        <p>Отправьте этот код боту @ww_parking_bot:</p>
                        <CodeDisplay>
                            <Code>{bindingCode}</Code>
                            <CopyButton onClick={() => copyToClipboard(bindingCode)}>
                                Копировать
                            </CopyButton>
                        </CodeDisplay>
                        
                        <Warning>
                            ⚠️ Код действителен 10 минут. Не передавайте его третьим лицам.
                        </Warning>
                    </CodeContent>
                </CodeModal>
            )}
        </Container>
    );
};

const Container = styled.div`
    background: white;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    margin-bottom: 24px;
`;

const Header = styled.div`
    display: flex;
    align-items: center;
    margin-bottom: 24px;
`;

const Icon = styled.div`
    background: linear-gradient(135deg, #0088cc, #00a8ff);
    color: white;
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    margin-right: 16px;
`;

const Title = styled.h2`
    margin: 0;
    color: #333;
    font-size: 24px;
    font-weight: 600;
`;

const StatusBadge = styled.div`
    display: inline-flex;
    align-items: center;
    padding: 8px 16px;
    border-radius: 20px;
    font-weight: 500;
    font-size: 14px;
    margin-bottom: 16px;
    
    ${props => props.connected ? `
        background: #e8f5e8;
        color: #2e7d32;
        border: 1px solid #c8e6c9;
    ` : `
        background: #ffebee;
        color: #c62828;
        border: 1px solid #ffcdd2;
    `}
    
    svg {
        margin-right: 8px;
        font-size: 16px;
    }
`;

const ConnectedState = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

const DisconnectedState = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

const UserInfo = styled.div`
    background: #f8f9fa;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #e9ecef;
    
    span {
        font-weight: 500;
        color: #495057;
    }
`;

const NotificationToggle = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #f8f9fa;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #e9ecef;
    
    span {
        font-weight: 500;
        color: #495057;
    }
`;

const ToggleButton = styled.button`
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border: none;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    
    ${props => props.enabled ? `
        background: #e8f5e8;
        color: #2e7d32;
        border: 1px solid #c8e6c9;
        
        &:hover {
            background: #c8e6c9;
        }
    ` : `
        background: #ffebee;
        color: #c62828;
        border: 1px solid #ffcdd2;
        
        &:hover {
            background: #ffcdd2;
        }
    `}
    
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;

const ActionButtons = styled.div`
    display: flex;
    gap: 12px;
    margin-top: 8px;
`;

const Button = styled.button`
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 8px;
    
    ${props => props.primary ? `
        background: #0088cc;
        color: white;
        
        &:hover:not(:disabled) {
            background: #006699;
        }
    ` : props.danger ? `
        background: #dc3545;
        color: white;
        
        &:hover:not(:disabled) {
            background: #c82333;
        }
    ` : `
        background: #6c757d;
        color: white;
        
        &:hover:not(:disabled) {
            background: #5a6268;
        }
    `}
    
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;

const Description = styled.p`
    color: #6c757d;
    line-height: 1.6;
    margin: 0;
`;

const BindingInstructions = styled.div`
    background: #f8f9fa;
    padding: 16px;
    border-radius: 8px;
    border: 1px solid #e9ecef;
    
    h4 {
        margin: 0 0 12px 0;
        color: #495057;
        font-size: 16px;
    }
    
    ol {
        margin: 0;
        padding-left: 20px;
        color: #6c757d;
        line-height: 1.6;
    }
    
    li {
        margin-bottom: 8px;
    }
`;

const CodeModal = styled.div`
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

const CodeHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h3 {
        margin: 0;
        color: #333;
    }
`;

const CloseButton = styled.button`
    background: none;
    border: none;
    font-size: 20px;
    cursor: pointer;
    color: #6c757d;
    
    &:hover {
        color: #333;
    }
`;

const CodeContent = styled.div`
    background: white;
    padding: 32px;
    border-radius: 12px;
    max-width: 500px;
    width: 90%;
    
    p {
        margin: 0 0 20px 0;
        color: #495057;
        font-size: 16px;
    }
`;

const CodeDisplay = styled.div`
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
`;

const Code = styled.div`
    background: #f8f9fa;
    padding: 16px 24px;
    border-radius: 8px;
    border: 2px solid #e9ecef;
    font-family: 'Courier New', monospace;
    font-size: 24px;
    font-weight: bold;
    color: #0088cc;
    letter-spacing: 2px;
    flex: 1;
    text-align: center;
`;

const CopyButton = styled.button`
    background: #0088cc;
    color: white;
    border: none;
    padding: 12px 20px;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: background 0.2s;
    
    &:hover {
        background: #006699;
    }
`;

const Warning = styled.div`
    background: #fff3cd;
    color: #856404;
    padding: 12px 16px;
    border-radius: 6px;
    border: 1px solid #ffeaa7;
    font-size: 14px;
    text-align: center;
`;

const ErrorMessage = styled.div`
    background: #ffebee;
    color: #c62828;
    padding: 12px 16px;
    border-radius: 6px;
    border: 1px solid #ffcdd2;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
    
    svg {
        font-size: 16px;
    }
`;

const SuccessMessage = styled.div`
    background: #e8f5e8;
    color: #2e7d32;
    padding: 12px 16px;
    border-radius: 6px;
    border: 1px solid #c8e6c9;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    gap: 8px;
    
    svg {
        font-size: 16px;
    }
`;

export default TelegramIntegration;
