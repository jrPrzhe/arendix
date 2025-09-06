import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
    FaHeart, 
    FaEye, 
    FaClock,
    FaCalendarAlt,
    FaStar
} from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { newsAPI } from '../utils/api';

const NewsPageContainer = styled.div`
    min-height: 100vh;
    background: var(--bg-primary);
    padding: 2rem 1rem;
    font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: var(--text-primary);

    @media (max-width: 768px) {
        padding: 1rem 0.5rem;
    }
`;

const Container = styled.div`
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;

    @media (max-width: 768px) {
        padding: 0 0.5rem;
    }
`;

const PageHeader = styled.div`
    text-align: center;
    margin-bottom: 3rem;
    padding: 2rem 0;
`;

const PageTitle = styled.h1`
    font-size: 3rem;
    font-weight: 900;
    color: var(--text-primary);
    margin-bottom: 1rem;
    background: linear-gradient(135deg, var(--accent-warning) 0%, var(--accent-primary) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 4px 8px rgba(var(--accent-warning-rgb), 0.3));

    @media (max-width: 768px) {
        font-size: 2rem;
    }
`;

const PageSubtitle = styled.p`
    font-size: 1.2rem;
    color: var(--text-secondary);
    font-weight: 500;
    max-width: 600px;
    margin: 0 auto;

    @media (max-width: 768px) {
        font-size: 1rem;
    }
`;

// Category Filters
const CategoryFilters = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-bottom: 2.5rem;
    padding: 1.5rem;
    background: var(--bg-card);
    border-radius: 16px;
    border: 1px solid var(--border-primary);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    @media (max-width: 768px) {
        padding: 1rem;
        gap: 0.75rem;
        margin-bottom: 2rem;
    }
`;

const CategoryBtn = styled.button`
    padding: 0.75rem 1.5rem;
    background: ${props => props.active ? 'var(--accent-warning)' : 'var(--bg-secondary)'};
    color: ${props => props.active ? 'white' : 'var(--text-primary)'};
    border: 2px solid ${props => props.active ? 'var(--accent-warning)' : 'var(--border-primary)'};
    border-radius: 12px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover:not(.active) {
        background: var(--accent-warning);
        color: white;
        border-color: var(--accent-warning);
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(var(--accent-warning-rgb), 0.3);
    }

    &:active {
        transform: translateY(0);
    }

    @media (max-width: 768px) {
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
    }
`;

// News Grid
const NewsGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 2rem;
    margin-bottom: 3rem;

    @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 1.5rem;
    }
`;

const NewsCard = styled(motion.article)`
    background: var(--bg-card);
    border-radius: 16px;
    border: 1px solid var(--border-primary);
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    &:hover {
        transform: translateY(-8px);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        border-color: var(--accent-warning);
    }

    @media (max-width: 768px) {
        &:hover {
            transform: translateY(-4px);
        }
    }
`;

const NewsHeader = styled.div`
    padding: 1.5rem;
    border-bottom: 1px solid var(--border-primary);
    background: var(--bg-secondary);
`;

const TrendingBadge = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: linear-gradient(135deg, var(--accent-warning) 0%, var(--accent-primary) 100%);
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 700;
    margin-bottom: 1rem;
    box-shadow: 0 4px 12px rgba(var(--accent-warning-rgb), 0.3);
`;

const NewsMeta = styled.div`
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
    color: var(--text-secondary);
    font-size: 0.9rem;
`;

const CategoryTag = styled.span`
    background: rgba(var(--accent-warning-rgb), 0.1);
    color: var(--accent-warning);
    padding: 0.5rem 1rem;
    border-radius: 12px;
    font-size: 0.875rem;
    font-weight: 600;
    border: 1px solid rgba(var(--accent-warning-rgb), 0.2);
`;

const ReadTime = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--text-muted);
`;

const NewsContent = styled.div`
    padding: 2rem;
`;

const NewsTitle = styled.h3`
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--text-primary);
    margin-bottom: 1rem;
    line-height: 1.3;
    background: linear-gradient(135deg, var(--accent-warning) 0%, var(--accent-primary) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;

    @media (max-width: 768px) {
        font-size: 1.25rem;
    }
`;

const NewsExcerpt = styled.p`
    color: var(--text-secondary);
    margin-bottom: 2rem;
    font-size: 1rem;
    line-height: 1.6;
    font-weight: 500;

    @media (max-width: 768px) {
        font-size: 0.9rem;
        margin-bottom: 1.5rem;
    }
`;

const AuthorInfo = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border-primary);

    @media (max-width: 768px) {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
    }
`;

const Author = styled.div`
    display: flex;
    flex-direction: column;
`;

const AuthorName = styled.span`
    font-size: 1rem;
    color: var(--text-primary);
    font-weight: 600;
`;

const AuthorDate = styled.span`
    font-size: 0.875rem;
    color: var(--text-muted);
    margin-top: 0.25rem;
`;

const NewsActions = styled.div`
    display: flex;
    align-items: center;
    gap: 2rem;
    color: var(--text-secondary);
    font-size: 1rem;

    @media (max-width: 768px) {
        gap: 1rem;
        font-size: 0.9rem;
    }
`;

const ActionCount = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 0.5rem 1rem;
    border-radius: 12px;
    background: var(--bg-secondary);

    &:hover {
        color: var(--accent-warning);
        background: rgba(var(--accent-warning-rgb), 0.1);
        transform: translateY(-2px);
    }
`;

// Load More
const LoadMore = styled.div`
    text-align: center;
    margin-top: 3rem;
`;

const LoadMoreBtn = styled.button`
    background: linear-gradient(135deg, var(--accent-warning) 0%, var(--accent-primary) 100%);
    color: white;
    padding: 1rem 3rem;
    border-radius: 16px;
    font-weight: 700;
    border: none;
    cursor: pointer;
    box-shadow: 0 8px 25px rgba(var(--accent-warning-rgb), 0.3);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    font-size: 1.1rem;

    &:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 35px rgba(var(--accent-warning-rgb), 0.4);
        background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-warning) 100%);
    }

    &:active {
        transform: translateY(-1px);
    }
`;

// Search and Filters
const SearchContainer = styled.div`
    margin-bottom: 2.5rem;

    @media (max-width: 768px) {
        margin-bottom: 2rem;
    }
`;

const SearchInput = styled.input`
    width: 100%;
    padding: 1rem 1.5rem;
    border: 2px solid var(--border-primary);
    border-radius: 16px;
    background: var(--bg-card);
    color: var(--text-primary);
    font-size: 1.1rem;
    font-weight: 500;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

    &:focus {
        outline: none;
        border-color: var(--accent-warning);
        box-shadow: 0 0 0 4px rgba(var(--accent-warning-rgb), 0.1), 0 8px 25px rgba(0, 0, 0, 0.15);
        transform: translateY(-2px);
    }

    &::placeholder {
        color: var(--text-muted);
        font-weight: 500;
    }

    &:hover {
        border-color: var(--accent-warning);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
    }

    @media (max-width: 768px) {
        padding: 0.875rem 1.25rem;
        font-size: 1rem;
    }
`;

const LoadingSpinner = styled.div`
    text-align: center;
    padding: 4rem 2rem;
    color: var(--text-secondary);
    font-size: 1.2rem;
    font-weight: 600;
`;

const EmptyState = styled.div`
    text-align: center;
    padding: 4rem 2rem;
    color: var(--text-secondary);

    h3 {
        color: var(--text-primary);
        margin-bottom: 1rem;
        font-size: 1.5rem;
        font-weight: 700;
    }

    p {
        font-size: 1.1rem;
        font-weight: 500;
    }
`;

const NewsPage = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });
    const [filters, setFilters] = useState({ categories: [], tags: [] });
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [page, setPage] = useState(1);
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();

    // Загрузка новостей
    const loadNews = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                limit: 12,
                search: search || undefined,
                category: category || undefined,
                sort: 'published_at',
                order: 'desc'
            };

            const response = await newsAPI.getAllNews(params);
            
            if (response.data.success) {
                setNews(response.data.data.news);
                setPagination(response.data.data.pagination);
                setFilters(response.data.data.filters);
            }
        } catch (error) {
            console.error('Ошибка загрузки новостей:', error);
        } finally {
            setLoading(false);
        }
    };

    // Обновление URL параметров
    const updateSearchParams = (newParams) => {
        const params = new URLSearchParams(searchParams);
        Object.entries(newParams).forEach(([key, value]) => {
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });
        setSearchParams(params);
    };

    // Обработчики фильтров
    const handleSearch = (value) => {
        setSearch(value);
        setPage(1);
        updateSearchParams({ search: value, page: 1 });
    };

    const handleCategory = (value) => {
        setCategory(value);
        setPage(1);
        updateSearchParams({ category: value, page: 1 });
    };

    const handleLoadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        updateSearchParams({ page: nextPage });
    };

    // Лайк новости
    const handleLike = async (newsId) => {
        if (!user) return;
        
        try {
            const response = await newsAPI.toggleLike(newsId);
            if (response.data.success) {
                setNews(prevNews => 
                    prevNews.map(item => 
                        item.id === newsId 
                            ? { ...item, isLiked: response.data.liked }
                            : item
                    )
                );
            }
        } catch (error) {
            console.error('Ошибка лайка:', error);
        }
    };

    // Загрузка при изменении параметров
    useEffect(() => {
        loadNews();
    }, [page, search, category]);

    // Синхронизация с URL при загрузке
    useEffect(() => {
        const urlSearch = searchParams.get('search');
        const urlCategory = searchParams.get('category');
        const urlPage = parseInt(searchParams.get('page')) || 1;

        setSearch(urlSearch || '');
        setCategory(urlCategory || '');
        setPage(urlPage);
    }, []);

    // Форматирование даты
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
        
        if (diffInHours < 1) return 'только что';
        if (diffInHours < 24) return `${diffInHours} час${diffInHours === 1 ? '' : diffInHours < 5 ? 'а' : 'ов'} назад`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays} дн${diffInDays === 1 ? 'ь' : diffInDays < 5 ? 'я' : 'ей'} назад`;
        
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Получение уникальных категорий
    const categories = ['Все', ...(filters.categories?.map(cat => cat.category) || [])];

    if (loading && page === 1) {
        return (
            <NewsPageContainer>
                <Container>
                    <LoadingSpinner>Загрузка новостей...</LoadingSpinner>
                </Container>
            </NewsPageContainer>
        );
    }

    return (
        <NewsPageContainer>
            <Container>
                {/* Page Header */}
                <PageHeader>
                    <PageTitle>Новости и события</PageTitle>
                    <PageSubtitle>
                        Будьте в курсе последних новостей, обновлений и важных событий нашей платформы
                    </PageSubtitle>
                </PageHeader>

                {/* Category Filters */}
                <CategoryFilters>
                    {categories.map(cat => (
                        <CategoryBtn
                            key={cat}
                            active={category === cat || (cat === 'Все' && !category)}
                            onClick={() => handleCategory(cat === 'Все' ? '' : cat)}
                        >
                            {cat}
                        </CategoryBtn>
                    ))}
                </CategoryFilters>

                {/* Search */}
                <SearchContainer>
                    <SearchInput
                        type="text"
                        placeholder="Поиск по новостям..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                </SearchContainer>

                {/* News Grid */}
                {loading ? (
                    <LoadingSpinner>Загрузка...</LoadingSpinner>
                ) : news.length === 0 ? (
                    <EmptyState>
                        <h3>Новости не найдены</h3>
                        <p>Попробуйте изменить параметры поиска или фильтры</p>
                    </EmptyState>
                ) : (
                    <>
                        <NewsGrid>
                            {news.map((item) => (
                                <NewsCard
                                    key={item.id}
                                    as={Link}
                                    to={`/news/${item.slug}`}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <NewsHeader>
                                                                                 {item.is_featured && (
                                             <TrendingBadge>
                                                 <FaStar />
                                                 Тренд
                                             </TrendingBadge>
                                         )}
                                        <NewsMeta>
                                            {item.category && (
                                                <CategoryTag>
                                                    {item.category}
                                                </CategoryTag>
                                            )}
                                            <ReadTime>
                                                <FaClock />
                                                {item.reading_time || Math.ceil((item.content?.split(' ').length || 0) / 200)} мин
                                            </ReadTime>
                                        </NewsMeta>
                                    </NewsHeader>
                                    
                                    <NewsContent>
                                        <NewsTitle>{item.title}</NewsTitle>
                                        
                                        {item.excerpt && (
                                            <NewsExcerpt>{item.excerpt}</NewsExcerpt>
                                        )}
                                        
                                        <AuthorInfo>
                                            <Author>
                                                <AuthorName>{item.author_name || 'Автор'}</AuthorName>
                                                <AuthorDate>{formatDate(item.published_at || item.created_at)}</AuthorDate>
                                            </Author>
                                            <NewsActions>
                                                <ActionCount
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleLike(item.id);
                                                    }}
                                                >
                                                    <FaHeart style={{ color: item.isLiked ? '#ef4444' : 'inherit' }} />
                                                    {item.likes_count || 0}
                                                </ActionCount>
                                                
                                                <ActionCount>
                                                    <FaEye />
                                                    {item.views_count || 0}
                                                </ActionCount>
                                            </NewsActions>
                                        </AuthorInfo>
                                    </NewsContent>
                                </NewsCard>
                            ))}
                        </NewsGrid>

                        {/* Load More */}
                        {pagination.pages > page && (
                            <LoadMore>
                                <LoadMoreBtn onClick={handleLoadMore}>
                                    Загрузить еще
                                </LoadMoreBtn>
                            </LoadMore>
                        )}
                    </>
                )}
            </Container>
        </NewsPageContainer>
    );
};

export default NewsPage;
