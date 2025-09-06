
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
    FaArrowLeft, 
    FaHeart, 
    FaEye, 
    FaClock, 
    FaCalendarAlt, 
    FaFolder,
    FaShare,
    FaUser,
    FaStar
} from 'react-icons/fa';
import { useAuth } from '../utils/authContext';
import { newsAPI } from '../utils/api';

const NewsDetailContainer = styled.div`
    min-height: 100vh;
    background: var(--dark-bg, #0f172a);
    padding: 2rem 1rem;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: var(--dark-text, #e2e8f0);
`;

const Container = styled.div`
    max-width: 800px;
    margin: 0 auto;
`;

const BackButton = styled.button`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: 2px solid var(--dark-border, #334155);
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    border-radius: 25px;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 2rem;
    font-size: 1rem;

    &:hover {
        border-color: var(--primary, #8b5cf6);
        background: var(--primary, #8b5cf6);
        color: white;
    }
`;

const NewsContent = styled.div`
    background: var(--dark-card, #1e293b);
    border-radius: 1rem;
    border: 1px solid var(--dark-border, #334155);
    overflow: hidden;
    margin-bottom: 2rem;
`;

const NewsHeader = styled.div`
    padding: 2rem;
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
    margin-bottom: 1rem;
`;

const NewsCategory = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--primary, #8b5cf6);
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 1rem;
`;

const NewsTitle = styled.h1`
    font-size: 2.5rem;
    font-weight: 700;
    color: var(--dark-text, #e2e8f0);
    margin-bottom: 1.5rem;
    line-height: 1.3;
    
    @media (max-width: 768px) {
        font-size: 2rem;
    }
`;

const NewsExcerpt = styled.p`
    font-size: 1.2rem;
    color: var(--dark-text-secondary, #94a3b8);
    line-height: 1.6;
    margin-bottom: 2rem;
    font-style: italic;
`;

const NewsMeta = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding: 1.5rem;
    background: rgba(139, 92, 246, 0.1);
    border-radius: 0.5rem;
    border: 1px solid rgba(139, 92, 246, 0.2);
`;

const MetaItem = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--dark-text-secondary, #94a3b8);
    font-size: 0.9rem;
`;

const NewsBody = styled.div`
    padding: 2rem;
`;

const NewsText = styled.div`
    font-size: 1.1rem;
    line-height: 1.8;
    color: var(--dark-text, #e2e8f0);
    margin-bottom: 2rem;

    p {
        margin-bottom: 1.5rem;
    }

    h2, h3, h4 {
        color: var(--dark-text, #e2e8f0);
        margin: 2rem 0 1rem 0;
    }

    ul, ol {
        margin: 1rem 0;
        padding-left: 2rem;
    }

    li {
        margin-bottom: 0.5rem;
    }

    blockquote {
        border-left: 4px solid var(--primary, #8b5cf6);
        padding-left: 1rem;
        margin: 1.5rem 0;
        font-style: italic;
        color: var(--dark-text-secondary, #94a3b8);
    }
`;

const NewsActions = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.5rem 2rem;
    border-top: 1px solid var(--dark-border, #334155);
    background: rgba(139, 92, 246, 0.05);
`;

const ActionButtons = styled.div`
    display: flex;
    align-items: center;
    gap: 1rem;
`;

const ActionButton = styled.button`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: 1px solid var(--dark-border, #334155);
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    border-radius: 25px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 0.9rem;

    &:hover {
        border-color: var(--primary, #8b5cf6);
        background: var(--primary, #8b5cf6);
        color: white;
    }

    &.liked {
        background: var(--danger, #ef4444);
        border-color: var(--danger, #ef4444);
        color: white;
    }
`;

const ShareButton = styled(ActionButton)`
    &:hover {
        border-color: var(--success, #10b981);
        background: var(--success, #10b981);
        color: white;
    }
`;

const SimilarNews = styled.div`
    margin-top: 3rem;
`;

const SimilarTitle = styled.h2`
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--dark-text, #e2e8f0);
    margin-bottom: 1.5rem;
    text-align: center;
`;

const SimilarGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1.5rem;
`;

const SimilarCard = styled(motion.article)`
    background: var(--dark-card, #1e293b);
    border-radius: 1rem;
    border: 1px solid var(--dark-border, #334155);
    overflow: hidden;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
    }
`;

const SimilarCardContent = styled.div`
    padding: 1.5rem;
`;

const SimilarCardTitle = styled.h3`
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--dark-text, #e2e8f0);
    margin-bottom: 0.75rem;
    line-height: 1.4;
`;

const SimilarCardMeta = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--dark-text-secondary, #94a3b8);
    font-size: 0.875rem;
`;

const LoadingSpinner = styled.div`
    text-align: center;
    padding: 3rem;
    color: var(--dark-text-secondary, #94a3b8);
    font-size: 1.2rem;
`;

const ErrorMessage = styled.div`
    text-align: center;
    padding: 3rem;
    color: var(--danger, #ef4444);
    font-size: 1.2rem;
`;

const NewsDetailPage = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [news, setNews] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Загрузка новости
    useEffect(() => {
        const loadNews = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await newsAPI.getNewsBySlug(slug);
                
                if (response.data.success) {
                    setNews(response.data.data);
                } else {
                    setError('Новость не найдена');
                }
            } catch (error) {
                console.error('Ошибка загрузки новости:', error);
                setError('Ошибка загрузки новости');
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            loadNews();
        }
    }, [slug]);

    // Лайк новости
    const handleLike = async () => {
        if (!user) return;
        
        try {
            const response = await newsAPI.toggleLike(news.id);
            if (response.data.success) {
                setNews(prev => ({
                    ...prev,
                    isLiked: response.data.liked,
                    likes_count: response.data.liked 
                        ? (prev.likes_count || 0) + 1 
                        : (prev.likes_count || 0) - 1
                }));
            }
        } catch (error) {
            console.error('Ошибка лайка:', error);
        }
    };

    // Поделиться
    const handleShare = () => {
        if (navigator.share) {
            navigator.share({
                title: news.title,
                text: news.excerpt,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Ссылка скопирована в буфер обмена');
        }
    };

    // Форматирование даты
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <NewsDetailContainer>
                <Container>
                    <LoadingSpinner>Загрузка новости...</LoadingSpinner>
                </Container>
            </NewsDetailContainer>
        );
    }

    if (error || !news) {
        return (
            <NewsDetailContainer>
                <Container>
                    <ErrorMessage>
                        {error || 'Новость не найдена'}
                    </ErrorMessage>
                    <BackButton onClick={() => navigate('/news')}>
                        <FaArrowLeft />
                        Вернуться к новостям
                    </BackButton>
                </Container>
            </NewsDetailContainer>
        );
    }

    return (
        <NewsDetailContainer>
            <Container>
                <BackButton onClick={() => navigate('/news')}>
                    <FaArrowLeft />
                    Вернуться к новостям
                </BackButton>

                <NewsContent>
                    <NewsHeader>
                                                 {news.is_featured && (
                             <TrendingBadge>
                                 <FaStar />
                                 Тренд
                             </TrendingBadge>
                         )}
                        
                        {news.category && (
                            <NewsCategory>
                                <FaFolder />
                                {news.category}
                            </NewsCategory>
                        )}

                        <NewsTitle>{news.title}</NewsTitle>
                        
                        {news.excerpt && (
                            <NewsExcerpt>{news.excerpt}</NewsExcerpt>
                        )}

                        <NewsMeta>
                            <MetaItem>
                                <FaUser />
                                {news.author_name || 'Автор'}
                            </MetaItem>
                            
                            <MetaItem>
                                <FaCalendarAlt />
                                {formatDate(news.published_at || news.created_at)}
                            </MetaItem>
                            
                            <MetaItem>
                                <FaClock />
                                {news.reading_time || Math.ceil((news.content?.split(' ').length || 0) / 200)} мин
                            </MetaItem>
                            
                            <MetaItem>
                                <FaEye />
                                {news.views_count || 0} просмотров
                            </MetaItem>
                        </NewsMeta>
                    </NewsHeader>

                    <NewsBody>
                        <NewsText dangerouslySetInnerHTML={{ __html: news.content }} />
                    </NewsBody>

                    <NewsActions>
                        <ActionButtons>
                            <ActionButton
                                onClick={handleLike}
                                className={news.isLiked ? 'liked' : ''}
                            >
                                <FaHeart />
                                {news.likes_count || 0}
                            </ActionButton>
                            
                            <ShareButton onClick={handleShare}>
                                <FaShare />
                                Поделиться
                            </ShareButton>
                        </ActionButtons>

                        {news.tags && news.tags.length > 0 && (
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {news.tags.map((tag, index) => (
                                    <span
                                        key={index}
                                        style={{
                                            background: 'rgba(139, 92, 246, 0.1)',
                                            color: 'var(--primary, #8b5cf6)',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '9999px',
                                            fontSize: '0.875rem',
                                            fontWeight: '500'
                                        }}
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </NewsActions>
                </NewsContent>

                {/* Похожие новости */}
                {news.similarNews && news.similarNews.length > 0 && (
                    <SimilarNews>
                        <SimilarTitle>Похожие новости</SimilarTitle>
                        <SimilarGrid>
                            {news.similarNews.map((similarItem) => (
                                <SimilarCard
                                    key={similarItem.id}
                                    as={Link}
                                    to={`/news/${similarItem.slug}`}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <SimilarCardContent>
                                        <SimilarCardTitle>{similarItem.title}</SimilarCardTitle>
                                        <SimilarCardMeta>
                                            <span>{similarItem.category}</span>
                                            <span>{formatDate(similarItem.published_at)}</span>
                                        </SimilarCardMeta>
                                    </SimilarCardContent>
                                </SimilarCard>
                            ))}
                        </SimilarGrid>
                    </SimilarNews>
                )}
            </Container>
        </NewsDetailContainer>
    );
};

export default NewsDetailPage;
