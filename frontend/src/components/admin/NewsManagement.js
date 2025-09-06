import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
    FaPlus, 
    FaEdit, 
    FaTrash, 
    FaEye, 
    FaEyeSlash, 
    FaStar, 
    FaClock,
    FaSearch
} from 'react-icons/fa';
import { newsAPI } from '../../utils/api';
import CreateNewsForm from './CreateNewsForm';

const NewsManagementContainer = styled.div`
    padding: 2rem;
    background: var(--dark-bg, #0f172a);
    min-height: 100vh;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    color: var(--dark-text, #e2e8f0);
`;

const Header = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
`;

const Title = styled.h1`
    font-size: 2rem;
    font-weight: 700;
    color: var(--dark-text, #e2e8f0);
`;

const CreateButton = styled.button`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background: linear-gradient(90deg, var(--primary, #8b5cf6) 0%, var(--secondary, #06b6d4) 100%);
    color: white;
    border: none;
    border-radius: 10px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
    }
`;

const FiltersRow = styled.div`
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    flex-wrap: wrap;
`;

const SearchContainer = styled.div`
    flex: 1;
    min-width: 300px;
    position: relative;
`;

const SearchInput = styled.input`
    width: 100%;
    padding: 0.75rem 1rem 0.75rem 3rem;
    border: 2px solid var(--dark-border, #334155);
    border-radius: 10px;
    font-size: 1rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);

    &:focus {
        outline: none;
        border-color: var(--primary, #8b5cf6);
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    &::placeholder {
        color: var(--dark-text-secondary, #94a3b8);
    }
`;

const SearchIcon = styled(FaSearch)`
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--dark-text-secondary, #94a3b8);
`;

const FilterSelect = styled.select`
    padding: 0.75rem 1rem;
    border: 2px solid var(--dark-border, #334155);
    border-radius: 10px;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    font-size: 1rem;
    cursor: pointer;

    &:focus {
        outline: none;
        border-color: var(--primary, #8b5cf6);
    }
`;

const NewsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
`;

const NewsCard = styled(motion.div)`
    background: var(--dark-card, #1e293b);
    border-radius: 1rem;
    border: 1px solid var(--dark-border, #334155);
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
    }
`;

const NewsHeader = styled.div`
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--dark-border, #334155);
`;

const TrendingBadge = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    background-color: var(--danger, #ef4444);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
`;

const NewsMeta = styled.div`
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 0.75rem;
    color: var(--dark-text-secondary, #94a3b8);
    font-size: 0.875rem;
`;

const CategoryTag = styled.span`
    background-color: rgba(139, 92, 246, 0.1);
    color: var(--primary, #8b5cf6);
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 500;
`;

const ReadTime = styled.div`
    display: flex;
    align-items: center;
    gap: 0.25rem;
`;

const NewsContent = styled.div`
    padding: 1.5rem;
`;

const NewsTitle = styled.h3`
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--dark-text, #e2e8f0);
    margin-bottom: 0.75rem;
    line-height: 1.3;
`;

const NewsExcerpt = styled.p`
    color: var(--dark-text-secondary, #94a3b8);
    line-height: 1.6;
    margin-bottom: 1.5rem;
    font-size: 0.875rem;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
`;

const NewsActions = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 1.5rem;
    border-top: 1px solid var(--dark-border, #334155);
    background: rgba(139, 92, 246, 0.05);
`;

const ActionButtons = styled.div`
    display: flex;
    gap: 0.5rem;
`;

const ActionButton = styled.button`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    border: 1px solid var(--dark-border, #334155);
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 0.875rem;

    &:hover {
        border-color: var(--primary, #8b5cf6);
        background: var(--primary, #8b5cf6);
        color: white;
    }

    &.danger:hover {
        border-color: var(--danger, #ef4444);
        background: var(--danger, #ef4444);
        color: white;
    }

    &.success:hover {
        border-color: var(--success, #10b981);
        background: var(--success, #10b981);
        color: white;
    }
`;

const StatusBadge = styled.span`
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;

    &.published {
        background: rgba(16, 185, 129, 0.1);
        color: var(--success, #10b981);
    }

    &.draft {
        background: rgba(148, 163, 184, 0.1);
        color: var(--dark-text-secondary, #94a3b8);
    }

    &.archived {
        background: rgba(239, 68, 68, 0.1);
        color: var(--danger, #ef4444);
    }
`;

const StatsContainer = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
`;

const StatCard = styled.div`
    background: var(--dark-card, #1e293b);
    border: 1px solid var(--dark-border, #334155);
    border-radius: 1rem;
    padding: 1.5rem;
    text-align: center;
`;

const StatNumber = styled.div`
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary, #8b5cf6);
    margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
    color: var(--dark-text-secondary, #94a3b8);
    font-size: 0.875rem;
`;

const LoadingSpinner = styled.div`
    text-align: center;
    padding: 3rem;
    color: var(--dark-text-secondary, #94a3b8);
    font-size: 1.2rem;
`;

const EmptyState = styled.div`
    text-align: center;
    padding: 3rem;
    color: var(--dark-text-secondary, #94a3b8);

    h3 {
        color: var(--dark-text, #e2e8f0);
        margin-bottom: 1rem;
    }
`;

const Modal = styled.div`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    padding: 2rem;
`;

const ModalContent = styled.div`
    background: var(--dark-card, #1e293b);
    border-radius: 1rem;
    border: 1px solid var(--dark-border, #334155);
    max-width: 90vw;
    max-height: 90vh;
    overflow-y: auto;
`;

const NewsManagement = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingNews, setEditingNews] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        category: '',
        search: ''
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 20,
        total: 0
    });

    // Загрузка новостей
    const loadNews = async () => {
        try {
            setLoading(true);
            const response = await newsAPI.getAllNews({
                page: pagination.page,
                limit: pagination.limit,
                ...filters
            });
            
            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                setNews(response.data.data.news);
                setPagination(prev => ({
                    ...prev,
                    total: response.data.data.pagination.total,
                    pages: response.data.data.pagination.pages
                }));
            }
        } catch (error) {
            console.error('Ошибка загрузки новостей:', error);
        } finally {
            setLoading(false);
        }
    };

    // Загрузка статистики
    const loadStats = async () => {
        try {
            const response = await newsAPI.getNewsStats();
            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                setStats(response.data.data.stats);
            }
        } catch (error) {
            console.error('Ошибка загрузки статистики:', error);
        }
    };

    // Загрузка при изменении параметров
    useEffect(() => {
        loadNews();
    }, [pagination.page, filters]);

    useEffect(() => {
        loadStats();
    }, []);

    // Обработчики фильтров
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    // Удаление новости
    const handleDelete = async (newsId) => {
        if (!window.confirm('Вы уверены, что хотите удалить эту новость?')) {
            return;
        }

        try {
            const response = await newsAPI.deleteNews(newsId);
            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                setNews(prev => prev.filter(item => item.id !== newsId));
                loadStats(); // Обновить статистику
            }
        } catch (error) {
            console.error('Ошибка удаления новости:', error);
            alert('Ошибка удаления новости');
        }
    };

    // Переключение статуса
    const toggleStatus = async (newsId, currentStatus) => {
        let newStatus;
        switch (currentStatus) {
            case 'draft':
                newStatus = 'published';
                break;
            case 'published':
                newStatus = 'archived';
                break;
            case 'archived':
                newStatus = 'draft';
                break;
            default:
                newStatus = 'draft';
        }

        try {
            const response = await newsAPI.updateNews(newsId, { status: newStatus });
            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                setNews(prev => 
                    prev.map(item => 
                        item.id === newsId 
                            ? { ...item, status: newStatus }
                            : item
                    )
                );
                loadStats(); // Обновить статистику
            }
        } catch (error) {
            console.error('Ошибка изменения статуса:', error);
            alert('Ошибка изменения статуса');
        }
    };

    // Переключение избранного
    const toggleFeatured = async (newsId, currentFeatured) => {
        try {
            const response = await newsAPI.updateNews(newsId, { 
                isFeatured: !currentFeatured 
            });
            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                setNews(prev => 
                    prev.map(item => 
                        item.id === newsId 
                            ? { ...item, is_featured: !currentFeatured }
                            : item
                    )
                );
            }
        } catch (error) {
            console.error('Ошибка изменения избранного:', error);
            alert('Ошибка изменения избранного');
        }
    };

    // Открытие формы создания
    const handleCreateNews = () => {
        setShowCreateForm(true);
        setEditingNews(null);
    };

    // Открытие формы редактирования
    const handleEditNews = (newsItem) => {
        setEditingNews(newsItem);
        setShowCreateForm(true);
    };

    // Закрытие формы
    const handleCloseForm = () => {
        setShowCreateForm(false);
        setEditingNews(null);
    };

    // Сохранение новости
    const handleSaveNews = (savedNews) => {
        if (editingNews) {
            // Обновление существующей новости
            setNews(prev => 
                prev.map(item => 
                    item.id === editingNews.id 
                        ? { ...item, ...savedNews }
                        : item
                )
            );
        } else {
            // Добавление новой новости
            setNews(prev => [savedNews, ...prev]);
        }
        loadStats(); // Обновить статистику
        handleCloseForm();
    };

    if (loading && news.length === 0) {
        return (
            <NewsManagementContainer>
                <LoadingSpinner>Загрузка новостей...</LoadingSpinner>
            </NewsManagementContainer>
        );
    }

    return (
        <NewsManagementContainer>
            <Header>
                <Title>Управление новостями</Title>
                <CreateButton onClick={handleCreateNews}>
                    <FaPlus />
                    Создать новость
                </CreateButton>
            </Header>

            {/* Статистика */}
            <StatsContainer>
                <StatCard>
                    <StatNumber>{stats.total || 0}</StatNumber>
                    <StatLabel>Всего новостей</StatLabel>
                </StatCard>
                <StatCard>
                    <StatNumber>{stats.published || 0}</StatNumber>
                    <StatLabel>Опубликовано</StatLabel>
                </StatCard>
                <StatCard>
                    <StatNumber>{stats.draft || 0}</StatNumber>
                    <StatLabel>Черновики</StatLabel>
                </StatCard>
                <StatCard>
                    <StatNumber>{stats.archived || 0}</StatNumber>
                    <StatLabel>Архив</StatLabel>
                </StatCard>
                <StatCard>
                    <StatNumber>{stats.total_views || 0}</StatNumber>
                    <StatLabel>Просмотры</StatLabel>
                </StatCard>
                <StatCard>
                    <StatNumber>{stats.total_likes || 0}</StatNumber>
                    <StatLabel>Лайки</StatLabel>
                </StatCard>
            </StatsContainer>

            {/* Фильтры */}
            <FiltersRow>
                <SearchContainer>
                    <SearchIcon />
                    <SearchInput
                        type="text"
                        placeholder="Поиск по новостям..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                </SearchContainer>

                <FilterSelect
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                    <option value="">Все статусы</option>
                    <option value="published">Опубликовано</option>
                    <option value="draft">Черновики</option>
                    <option value="archived">Архив</option>
                </FilterSelect>

                <FilterSelect
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                    <option value="">Все категории</option>
                    <option value="Новости">Новости</option>
                    <option value="Статьи">Статьи</option>
                    <option value="Обзоры">Обзоры</option>
                    <option value="Интервью">Интервью</option>
                </FilterSelect>
            </FiltersRow>

            {/* Таблица новостей */}
            <NewsGrid>
                {news.length === 0 ? (
                    <EmptyState>
                        <h3>Новости не найдены</h3>
                        <p>Попробуйте изменить параметры поиска или создать новую новость</p>
                    </EmptyState>
                ) : (
                    news.map((item) => (
                        <NewsCard
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <NewsHeader>
                                                                 <TrendingBadge>
                                     <FaStar />
                                     {item.is_featured ? 'Тренд' : 'Новость'}
                                 </TrendingBadge>
                                <NewsMeta>
                                    <CategoryTag>{item.category}</CategoryTag>
                                    <ReadTime>
                                        <FaClock />
                                        {item.read_time} мин.
                                    </ReadTime>
                                </NewsMeta>
                                <NewsTitle>{item.title}</NewsTitle>
                                <NewsExcerpt>{item.excerpt}</NewsExcerpt>
                            </NewsHeader>
                            <NewsActions>
                                <ActionButtons>
                                    <ActionButton
                                        className="view"
                                        onClick={() => window.open(`/news/${item.slug}`, '_blank')}
                                        title="Просмотр"
                                    >
                                        <FaEye />
                                        Просмотр
                                    </ActionButton>
                                    
                                    <ActionButton
                                        className="edit"
                                        onClick={() => handleEditNews(item)}
                                        title="Редактировать"
                                    >
                                        <FaEdit />
                                        Редактировать
                                    </ActionButton>
                                    
                                    <ActionButton
                                        onClick={() => toggleStatus(item.id, item.status)}
                                        title="Изменить статус"
                                    >
                                        {item.status === 'published' ? <FaEyeSlash /> : <FaEye />}
                                        {item.status === 'published' ? 'Скрыть' : 'Опубликовать'}
                                    </ActionButton>
                                    
                                    <ActionButton
                                        onClick={() => toggleFeatured(item.id, item.is_featured)}
                                        title={item.is_featured ? 'Убрать из тренда' : 'Добавить в тренд'}
                                    >
                                        <FaStar style={{ color: item.is_featured ? 'var(--primary)' : 'inherit' }} />
                                        {item.is_featured ? 'Убрать из тренда' : 'Добавить в тренд'}
                                    </ActionButton>
                                    
                                    <ActionButton
                                        className="delete"
                                        onClick={() => handleDelete(item.id)}
                                        title="Удалить"
                                    >
                                        <FaTrash />
                                        Удалить
                                    </ActionButton>
                                </ActionButtons>
                            </NewsActions>
                        </NewsCard>
                    ))
                )}
            </NewsGrid>

            {/* Пагинация */}
            {pagination.pages > 1 && (
                <PaginationContainer>
                    <PageButton
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                    >
                        ← Назад
                    </PageButton>
                    
                    {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                        let pageNum;
                        if (pagination.pages <= 5) {
                            pageNum = i + 1;
                        } else if (pagination.page <= 3) {
                            pageNum = i + 1;
                        } else if (pagination.page >= pagination.pages - 2) {
                            pageNum = pagination.pages - 4 + i;
                        } else {
                            pageNum = pagination.page - 2 + i;
                        }
                        
                        return (
                            <PageButton
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={pagination.page === pageNum ? 'active' : ''}
                            >
                                {pageNum}
                            </PageButton>
                        );
                    })}
                    
                    <PageButton
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.pages}
                    >
                        Вперед →
                    </PageButton>
                </PaginationContainer>
            )}

            {/* Форма создания/редактирования новости */}
            {showCreateForm && (
                <CreateNewsForm
                    newsId={editingNews?.id}
                    onClose={handleCloseForm}
                    onSave={handleSaveNews}
                />
            )}
        </NewsManagementContainer>
    );
};

const PaginationContainer = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    margin-top: 2rem;
`;

const PageButton = styled.button`
    padding: 0.5rem 1rem;
    border: 1px solid var(--dark-border, #334155);
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover:not(:disabled) {
        background: var(--primary, #8b5cf6);
        border-color: var(--primary, #8b5cf6);
        color: white;
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    &.active {
        background: var(--primary, #8b5cf6);
        border-color: var(--primary, #8b5cf6);
        color: white;
    }
`;

export default NewsManagement;
