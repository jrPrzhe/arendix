import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

import { 
    FaSave, 
    FaEye, 
    FaTimes, 
    FaUpload,
    FaTag
} from 'react-icons/fa';
import { newsAPI } from '../../utils/api';

const FormContainer = styled.div`
    max-width: 800px;
    margin: 0 auto;
    padding: 2rem;
    background: var(--dark-bg, #0f172a);
    min-height: 100vh;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    color: var(--dark-text, #e2e8f0);
`;

const FormHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid var(--dark-border, #334155);
`;

const FormTitle = styled.h1`
    font-size: 2rem;
    font-weight: 700;
    color: var(--dark-text, #e2e8f0);
`;

const CloseButton = styled.button`
    padding: 0.5rem 1rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text-secondary, #94a3b8);
    border: 1px solid var(--dark-border, #334155);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: var(--danger, #ef4444);
        color: white;
        border-color: var(--danger, #ef4444);
    }
`;

const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
`;

const FormGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
`;

const Label = styled.label`
    font-weight: 600;
    color: var(--dark-text, #e2e8f0);
    font-size: 1rem;
`;

const Input = styled.input`
    padding: 0.75rem 1rem;
    border: 2px solid var(--dark-border, #334155);
    border-radius: 8px;
    font-size: 1rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    transition: all 0.3s ease;

    &:focus {
        outline: none;
        border-color: var(--primary, #8b5cf6);
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    &::placeholder {
        color: var(--dark-text-secondary, #94a3b8);
    }
`;

const Textarea = styled.textarea`
    padding: 0.75rem 1rem;
    border: 2px solid var(--dark-border, #334155);
    border-radius: 8px;
    font-size: 1rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    min-height: 120px;
    resize: vertical;
    transition: all 0.3s ease;

    &:focus {
        outline: none;
        border-color: var(--primary, #8b5cf6);
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }

    &::placeholder {
        color: var(--dark-text-secondary, #94a3b8);
    }
`;

const Select = styled.select`
    padding: 0.75rem 1rem;
    border: 2px solid var(--dark-border, #334155);
    border-radius: 8px;
    font-size: 1rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    cursor: pointer;
    transition: all 0.3s ease;

    &:focus {
        outline: none;
        border-color: var(--primary, #8b5cf6);
        box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
    }
`;

const CheckboxGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
`;

const Checkbox = styled.input`
    width: 1.2rem;
    height: 1.2rem;
    accent-color: var(--primary, #8b5cf6);
`;

const CheckboxLabel = styled.label`
    font-weight: 500;
    color: var(--dark-text, #e2e8f0);
    cursor: pointer;
`;

const ImageUploadContainer = styled.div`
    border: 2px dashed var(--dark-border, #334155);
    border-radius: 8px;
    padding: 2rem;
    text-align: center;
    background: var(--dark-card, #1e293b);
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
        border-color: var(--primary, #8b5cf6);
        background: rgba(139, 92, 246, 0.05);
    }

    &.has-image {
        border-color: var(--success, #10b981);
        background: rgba(16, 185, 129, 0.05);
    }
`;

const ImagePreview = styled.div`
    width: 100%;
    max-width: 300px;
    height: 200px;
    margin: 1rem auto;
    background: ${props => props.image ? `url(${props.image})` : 'var(--dark-card, #1e293b)'};
    background-size: cover;
    background-position: center;
    border-radius: 8px;
    border: 1px solid var(--dark-border, #334155);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    ${props => !props.image && `
        &::after {
            content: '📷';
            font-size: 3rem;
            color: var(--dark-text-secondary, #94a3b8);
        }
    `}
`;

const RemoveImageButton = styled.button`
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    background: var(--danger, #ef4444);
    color: white;
    border: none;
    border-radius: 50%;
    width: 2rem;
    height: 2rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.875rem;
    transition: all 0.3s ease;

    &:hover {
        background: var(--danger-dark, #dc2626);
        transform: scale(1.1);
    }
`;

const UploadText = styled.div`
    color: var(--dark-text-secondary, #94a3b8);
    margin-bottom: 1rem;

    strong {
        color: var(--dark-text, #e2e8f0);
    }
`;

const TagsContainer = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.5rem;
`;

const Tag = styled.span`
    background: rgba(139, 92, 246, 0.1);
    color: var(--primary, #8b5cf6);
    padding: 0.25rem 0.75rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
`;

const RemoveTagButton = styled.button`
    background: none;
    border: none;
    color: var(--primary, #8b5cf6);
    cursor: pointer;
    font-size: 1rem;
    padding: 0;
    display: flex;
    align-items: center;

    &:hover {
        color: var(--danger, #ef4444);
    }
`;

const TagInput = styled.div`
    display: flex;
    gap: 0.5rem;
    align-items: center;
`;

const TagInputField = styled.input`
    flex: 1;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--dark-border, #334155);
    border-radius: 6px;
    font-size: 0.875rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);

    &:focus {
        outline: none;
        border-color: var(--primary, #8b5cf6);
    }

    &::placeholder {
        color: var(--dark-text-secondary, #94a3b8);
    }
`;

const AddTagButton = styled.button`
    padding: 0.5rem 1rem;
    background: var(--primary, #8b5cf6);
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.875rem;
    transition: all 0.3s ease;

    &:hover {
        background: var(--primary-dark, #7c3aed);
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`;

const FormActions = styled.div`
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    margin-top: 2rem;
    padding-top: 2rem;
    border-top: 1px solid var(--dark-border, #334155);
`;

const Button = styled.button`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 10px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    border: 1px solid var(--dark-border, #334155);

    &:hover {
        background: var(--primary, #8b5cf6);
        border-color: var(--primary, #8b5cf6);
        color: white;
    }
`;

const SubmitButton = styled.button`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 2rem;
    background: linear-gradient(90deg, var(--primary, #8b5cf6) 0%, var(--secondary, #06b6d4) 100%);
    color: white;
    border: none;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);

    &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
    }
`;

const CancelButton = styled.button`
    padding: 0.75rem 2rem;
    background: var(--dark-card, #1e293b);
    color: var(--dark-text, #e2e8f0);
    border: 1px solid var(--dark-border, #334155);
    border-radius: 8px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: var(--dark-border, #334155);
        border-color: var(--dark-text-secondary, #94a3b8);
    }
`;

const LoadingSpinner = styled.div`
    display: inline-block;
    width: 1rem;
    height: 1rem;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 1s ease-in-out infinite;

    @keyframes spin {
        to { transform: rotate(360deg); }
    }
`;

const ErrorMessage = styled.div`
    color: var(--danger, #ef4444);
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.2);
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
    font-size: 0.875rem;
`;

const SuccessMessage = styled.div`
    color: var(--success, #10b981);
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 8px;
    padding: 1rem;
    margin-bottom: 1rem;
    font-size: 0.875rem;
`;

const CreateNewsForm = ({ newsId = null, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        category: '',
        tags: [],
        metaTitle: '',
        metaDescription: '',
        metaKeywords: '',
        isFeatured: false,
        status: 'draft'
    });

    const [loading, setLoading] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [tagInput, setTagInput] = useState('');

    // Загрузка существующей новости для редактирования
    useEffect(() => {
        if (newsId) {
            loadNews();
        }
    }, [newsId]);

    const loadNews = async () => {
        try {
            setLoading(true);
            const response = await newsAPI.getNewsById(newsId);
            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                const news = response.data.data;
                setFormData({
                    title: news.title || '',
                    content: news.content || '',
                    excerpt: news.excerpt || '',
                    category: news.category || '',
                    tags: news.tags ? (Array.isArray(news.tags) ? news.tags : news.tags.split(',').map(t => t.trim())) : [],
                    metaTitle: news.meta_title || '',
                    metaDescription: news.meta_description || '',
                    metaKeywords: news.meta_keywords || '',
                    isFeatured: news.is_featured || false,
                    status: news.status || 'draft'
                });
                if (news.featured_image) {
                    setImagePreview(news.featured_image);
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки новости:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleTagInputKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            addTag();
        }
    };

    const addTag = () => {
        const tag = tagInput.trim();
        if (tag && !formData.tags.includes(tag)) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, tag]
            }));
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(tag => tag !== tagToRemove)
        }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = { ...formData };
            
            if (imageFile) {
                // Здесь должна быть логика загрузки изображения
                // submitData.featuredImage = imageFile;
            }

            let response;
            if (newsId) {
                response = await newsAPI.updateNews(newsId, submitData);
            } else {
                response = await newsAPI.createNews(submitData);
            }

            // Исправляем доступ к данным - response содержит axios response
            if (response.data.success) {
                onSave && onSave(response.data.data);
                onClose && onClose();
            }
        } catch (error) {
            console.error('Ошибка сохранения новости:', error);
            alert('Ошибка сохранения новости');
        } finally {
            setLoading(false);
        }
    };

    const handlePreview = () => {
        // Открыть предварительный просмотр
        const previewWindow = window.open('', '_blank');
        previewWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Предварительный просмотр: ${formData.title}</title>
                <style>
                    body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
                    h1 { color: #333; }
                    .excerpt { color: #666; font-style: italic; margin: 20px 0; }
                    .content { line-height: 1.6; }
                    .meta { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <h1>${formData.title}</h1>
                ${formData.excerpt ? `<div class="excerpt">${formData.excerpt}</div>` : ''}
                <div class="content">${formData.content}</div>
                <div class="meta">
                    <strong>Категория:</strong> ${formData.category || 'Не указана'}<br>
                    <strong>Теги:</strong> ${formData.tags.join(', ') || 'Не указаны'}<br>
                    <strong>Статус:</strong> ${formData.status}<br>
                    <strong>Избранное:</strong> ${formData.isFeatured ? 'Да' : 'Нет'}
                </div>
            </body>
            </html>
        `);
    };

    return (
        <FormContainer>
            <FormHeader>
                <FormTitle>
                    {newsId ? 'Редактировать новость' : 'Создать новость'}
                </FormTitle>
                <CloseButton onClick={onClose}>
                    <FaTimes />
                    Закрыть
                </CloseButton>
            </FormHeader>

            <Form onSubmit={handleSubmit}>
                <FormGroup>
                    <Label>Заголовок *</Label>
                    <Input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Введите заголовок новости"
                        required
                    />
                </FormGroup>

                <FormGroup>
                    <Label>Краткое описание</Label>
                    <Textarea
                        name="excerpt"
                        value={formData.excerpt}
                        onChange={handleInputChange}
                        placeholder="Краткое описание для превью в ленте"
                        maxLength={300}
                    />
                </FormGroup>

                <FormGroup>
                    <Label>Содержание *</Label>
                    <Textarea
                        name="content"
                        value={formData.content}
                        onChange={handleInputChange}
                        placeholder="Полное содержание новости. Поддерживается HTML разметка"
                        required
                    />
                </FormGroup>

                <FormGroup>
                    <Label>Категория</Label>
                    <Select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                    >
                        <option value="">Выберите категорию</option>
                        <option value="Недвижимость">Недвижимость</option>
                        <option value="Аренда">Аренда</option>
                        <option value="Советы">Советы</option>
                        <option value="Новости">Новости</option>
                        <option value="Аналитика">Аналитика</option>
                    </Select>
                </FormGroup>

                <FormGroup>
                    <Label>Теги</Label>
                    <TagsContainer>
                        {formData.tags.map((tag, index) => (
                            <Tag key={index}>
                                {tag}
                                <RemoveTagButton onClick={() => removeTag(tag)}>
                                    <FaTimes />
                                </RemoveTagButton>
                            </Tag>
                        ))}
                        <TagInput>
                            <TagInputField
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleTagInputKeyDown}
                                placeholder="Добавить тег..."
                            />
                            <AddTagButton onClick={addTag}>
                                <FaTag />
                            </AddTagButton>
                        </TagInput>
                    </TagsContainer>
                </FormGroup>

                <FormGroup>
                    <Label>Обложка</Label>
                    <ImageUploadContainer
                        className={imagePreview ? 'has-image' : ''}
                        onClick={() => document.getElementById('imageInput').click()}
                    >
                        <input
                            id="imageInput"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            style={{ display: 'none' }}
                        />
                        <UploadText>
                            <strong>Нажмите для загрузки изображения</strong> или перетащите файлы
                        </UploadText>
                        {imagePreview ? (
                            <ImagePreview image={imagePreview}>
                                <img 
                                    src={imagePreview} 
                                    alt="Preview" 
                                    style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px' }}
                                />
                                <RemoveImageButton onClick={removeImage}>
                                    <FaTimes />
                                </RemoveImageButton>
                            </ImagePreview>
                        ) : (
                            <ImagePreview />
                        )}
                    </ImageUploadContainer>
                </FormGroup>

                <FormGroup>
                    <Label>SEO настройки</Label>
                    <Input
                        type="text"
                        name="metaTitle"
                        value={formData.metaTitle}
                        onChange={handleInputChange}
                        placeholder="Meta Title (для SEO)"
                    />
                    <Textarea
                        name="metaDescription"
                        value={formData.metaDescription}
                        onChange={handleInputChange}
                        placeholder="Meta Description (для SEO)"
                        maxLength={160}
                    />
                    <Input
                        type="text"
                        name="metaKeywords"
                        value={formData.metaKeywords}
                        onChange={handleInputChange}
                        placeholder="Meta Keywords (через запятую)"
                    />
                </FormGroup>

                <FormGroup>
                    <Label>Настройки публикации</Label>
                    <Select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                    >
                        <option value="draft">Черновик</option>
                        <option value="published">Опубликовано</option>
                        <option value="archived">Архив</option>
                    </Select>
                </FormGroup>

                <CheckboxGroup>
                    <Checkbox
                        type="checkbox"
                        name="isFeatured"
                        checked={formData.isFeatured}
                        onChange={handleInputChange}
                        id="isFeatured"
                    />
                    <CheckboxLabel htmlFor="isFeatured">Отметить как избранное</CheckboxLabel>
                </CheckboxGroup>

                <FormActions>
                    <CancelButton type="button" onClick={onClose}>
                        <FaTimes />
                        Отмена
                    </CancelButton>
                    <SubmitButton type="submit" disabled={loading}>
                        {loading ? (
                            <LoadingSpinner />
                        ) : (
                            <>
                                <FaSave />
                                {newsId ? 'Обновить' : 'Создать'}
                            </>
                        )}
                    </SubmitButton>
                    <Button type="button" onClick={handlePreview}>
                        <FaEye />
                        Предварительный просмотр
                    </Button>
                </FormActions>
            </Form>
        </FormContainer>
    );
};

export default CreateNewsForm;
