import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedin,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt
} from 'react-icons/fa';
import { categoriesAPI } from '../utils/api';

const FooterContainer = styled.footer`
  background: var(--bg-secondary);
  color: var(--text-primary);
  padding: 3rem 2rem 1rem;
  margin-top: auto;
  border-top: 1px solid var(--border-primary);

  @media (max-width: 768px) {
    padding: 2rem 1rem 1rem;
  }
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
`;

const FooterSection = styled.div`
  h3 {
    color: var(--accent-warning);
    margin-bottom: 1rem;
    font-size: 1.2rem;
    font-weight: 600;
  }

  ul {
    list-style: none;
    padding: 0;
  }

  li {
    margin-bottom: 0.5rem;
  }

  a {
    color: var(--text-secondary);
    text-decoration: none;
    transition: color 0.3s ease;

    &:hover {
      color: var(--accent-warning);
    }
  }
`;

const ContactInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  color: var(--text-secondary);

  svg {
    color: var(--accent-warning);
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const SocialIcon = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: #374151;
  border-radius: 50%;
  color: #f9fafb;
  transition: all 0.3s ease;

  &:hover {
    background: #fbbf24;
    color: #1f2937;
    transform: translateY(-2px);
  }
`;

const FooterBottom = styled.div`
  border-top: 1px solid #374151;
  padding-top: 1rem;
  text-align: center;
  color: #9ca3af;
  font-size: 0.9rem;
`;

const NewsletterForm = styled.form`
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const NewsletterInput = styled.input`
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #374151;
  border-radius: 8px;
  background: #374151;
  color: #f9fafb;
  font-size: 0.9rem;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    outline: none;
    border-color: #fbbf24;
  }
`;

const NewsletterButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: #fbbf24;
  color: #1f2937;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #f59e0b;
    transform: translateY(-1px);
  }
`;

function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesAPI.getCategories();
        if (response.data.success) {
          // Берем первые 6 категорий для отображения в Footer
          setCategories(response.data.categories.slice(0, 6));
        }
      } catch (error) {
        console.error('Ошибка загрузки категорий для Footer:', error);
        // Fallback: показываем основные категории
        setCategories([
          { id: 'wedding', name: 'Свадебный декор', slug: 'wedding-decor' },
          { id: 'photo', name: 'Фотозоны', slug: 'photo-zones' },
          { id: 'lighting', name: 'Освещение', slug: 'lighting' },
          { id: 'furniture', name: 'Мебель', slug: 'furniture' },
          { id: 'tableware', name: 'Посуда', slug: 'tableware' },
          { id: 'textiles', name: 'Текстиль', slug: 'textiles' }
        ]);
      }
    };

    fetchCategories();
  }, []);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    // Логика подписки на рассылку
    console.log('Newsletter subscription');
  };

  return (
    <FooterContainer>
      <FooterContent>
        <FooterSection>
          <h3>Arendix</h3>
          <p style={{ color: '#d1d5db', lineHeight: '1.6' }}>
            Платформа для аренды декоративных элементов. 
            Соединяем продавцов и клиентов для создания незабываемых событий.
          </p>
          <SocialLinks>
            <SocialIcon to="#" aria-label="Facebook">
              <FaFacebook />
            </SocialIcon>
            <SocialIcon to="#" aria-label="Twitter">
              <FaTwitter />
            </SocialIcon>
            <SocialIcon to="#" aria-label="Instagram">
              <FaInstagram />
            </SocialIcon>
            <SocialIcon to="#" aria-label="LinkedIn">
              <FaLinkedin />
            </SocialIcon>
          </SocialLinks>
        </FooterSection>

        <FooterSection>
          <h3>Категории</h3>
          <ul>
            <li><Link to="/categories">Все категории</Link></li>
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/categories/${category.id}`}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </FooterSection>

        <FooterSection>
          <h3>Помощь</h3>
          <ul>
            <li><Link to="/help">Центр поддержки</Link></li>
            <li><Link to="/faq">Часто задаваемые вопросы</Link></li>
            <li><Link to="/safety">Безопасность</Link></li>
            <li><Link to="/terms">Условия использования</Link></li>
            <li><Link to="/privacy">Политика конфиденциальности</Link></li>
            <li><Link to="/insurance">Страхование</Link></li>
          </ul>
        </FooterSection>

        <FooterSection>
          <h3>Контакты</h3>
          <ContactInfo>
            <FaPhone />
            <span>+7 (495) 123-45-67</span>
          </ContactInfo>
          <ContactInfo>
            <FaEnvelope />
            <span>info@arenda.ru</span>
          </ContactInfo>
          <ContactInfo>
            <FaMapMarkerAlt />
            <span>Москва, ул. Примерная, 123</span>
          </ContactInfo>
          
          <h4 style={{ color: '#fbbf24', marginTop: '1rem', marginBottom: '0.5rem' }}>
            Подписка на новости
          </h4>
          <NewsletterForm onSubmit={handleNewsletterSubmit}>
            <NewsletterInput
              type="email"
              placeholder="Ваш email"
              required
            />
            <NewsletterButton type="submit">
              Подписаться
            </NewsletterButton>
          </NewsletterForm>
        </FooterSection>
      </FooterContent>

      <FooterBottom>
        <p>&copy; 2024 Arendix. Все права защищены.</p>
      </FooterBottom>
    </FooterContainer>
  );
}

export default Footer; 