import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const PageContainer = styled.div`
  min-height: 100vh;
  color: var(--text-primary);
  background: var(--bg-primary);
  transition: background 0.4s, color 0.4s;
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
`;

// Hero Section
const Hero = styled.section`
  text-align: center;
  padding: 80px 20px;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
  color: white;
  border-radius: 16px;
  margin-bottom: 60px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
`;

const HeroTitle = styled.h1`
  font-size: 36px;
  margin-bottom: 16px;
  font-weight: 700;
  
  @media (max-width: 768px) {
    font-size: 28px;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 18px;
  max-width: 700px;
  margin: 0 auto 24px;
  opacity: 0.9;
  line-height: 1.6;
  
  @media (max-width: 768px) {
    font-size: 16px;
  }
`;

const CTAButton = styled.a`
  display: inline-block;
  padding: 16px 32px;
  background: var(--accent-warning);
  color: #000;
  text-decoration: none;
  font-weight: 600;
  border-radius: 12px;
  font-size: 18px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(0,0,0,0.3);
  }
`;

// Platform Section
const Platform = styled.section`
  margin: 60px 0;
  text-align: center;
`;

const SectionTitle = styled.h2`
  font-size: 28px;
  margin-bottom: 40px;
  color: var(--text-primary);
`;

const ItemsGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin-top: 30px;
  
  @media (max-width: 768px) {
    gap: 15px;
  }
`;

const CategoryItem = styled.div`
  width: 180px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
  
  @media (max-width: 768px) {
    width: 140px;
  }
`;

const CategoryImage = styled.div`
  width: 100%;
  height: 120px;
  border-radius: 12px;
  margin-bottom: 8px;
  background: var(--accent-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  font-weight: bold;
`;

// Comparison Section
const Comparison = styled.section`
  margin: 80px 0;
`;

const ComparisonGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const ComparisonColumn = styled.div`
  flex: 1;
  min-width: 300px;
  background: var(--bg-secondary);
  border-radius: 16px;
  padding: 30px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-primary);
`;

const ColumnTitle = styled.h3`
  font-size: 20px;
  margin-bottom: 20px;
  color: var(--accent-primary);
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const FeatureItem = styled.li`
  padding: 10px 0;
  border-bottom: 1px dashed var(--border-primary);
  position: relative;
  padding-left: 24px;
  
  &:before {
    content: "✓";
    color: var(--accent-warning);
    font-weight: bold;
    position: absolute;
    left: 0;
    top: 10px;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

// Contract Section
const Contract = styled.section`
  text-align: center;
  padding: 50px 20px;
  background: var(--bg-secondary);
  border-radius: 16px;
  margin: 60px 0;
  box-shadow: var(--shadow-md);
`;

const ContractText = styled.p`
  color: var(--text-secondary);
  max-width: 700px;
  margin: 0 auto 24px;
  line-height: 1.6;
  
  small {
    display: block;
    margin-top: 16px;
    font-size: 0.9rem;
    opacity: 0.8;
  }
`;

// CTA Section
const CTASection = styled.section`
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
  color: white;
  border-radius: 16px;
  margin: 80px 0;
`;

const CTATitle = styled.h2`
  font-size: 32px;
  margin-bottom: 16px;
  font-weight: 700;
`;

const CTAText = styled.p`
  font-size: 18px;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto 30px;
  line-height: 1.6;
`;

// Footer
const Footer = styled.footer`
  text-align: center;
  padding: 30px 20px;
  color: var(--text-secondary);
  font-size: 14px;
  border-top: 1px solid var(--border-primary);
  margin-top: 60px;
  
  a {
    color: var(--accent-secondary);
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

function SellersPage() {
  // Категории товаров из нашей базы данных
  const categories = [
    { name: 'Свадебный декор', icon: '💍', description: 'Декор для свадебных церемоний' },
    { name: 'Фотозоны', icon: '📸', description: 'Оформление фотозон' },
    { name: 'Освещение', icon: '💡', description: 'Осветительное оборудование' },
    { name: 'Мебель', icon: '🪑', description: 'Мебель для мероприятий' },
    { name: 'Текстиль', icon: '🧵', description: 'Скатерти, салфетки, шторы' },
    { name: 'Цветы и растения', icon: '🌸', description: 'Цветочные композиции' },
    { name: 'Посуда и сервировка', icon: '🍽️', description: 'Посуда для мероприятий' },
    { name: 'Разное', icon: '✨', description: 'Прочий декор' }
  ];

  // Проверяем, есть ли формы регистрации в системе
  const registrationUrl = '/register?role=seller'; // Используем существующую систему регистрации

  useEffect(() => {
    document.title = 'Стать продавцом на Arendix — размещайте декор, мы найдём клиентов';
  }, []);

  return (
    <PageContainer>
      <Container>
        {/* Hero Section */}
        <Hero>
          <HeroTitle>Разместите свой декор — мы найдём клиентов</HeroTitle>
          <HeroSubtitle>
            Вы предоставляете предметы — мы занимаемся показом, заказами и безопасностью сделок
          </HeroSubtitle>
          <CTAButton href={registrationUrl}>
            Начать продавать
          </CTAButton>
        </Hero>

        {/* Platform Categories */}
        <Platform>
          <SectionTitle>На Arendix уже ищут декор для:</SectionTitle>
          <ItemsGrid>
            {categories.map((category, index) => (
              <CategoryItem key={index}>
                <CategoryImage>
                  {category.icon}
                </CategoryImage>
                <p>{category.name}</p>
              </CategoryItem>
            ))}
          </ItemsGrid>
        </Platform>

        {/* How it works */}
        <Comparison>
          <SectionTitle>Как это работает</SectionTitle>
          <ComparisonGrid>
            <ComparisonColumn>
              <ColumnTitle>Вы делаете</ColumnTitle>
              <FeatureList>
                <FeatureItem>Добавляете декор с фото и описанием</FeatureItem>
                <FeatureItem>Указываете цену и сроки аренды</FeatureItem>
                <FeatureItem>Подтверждаете бронирование</FeatureItem>
                <FeatureItem>Передаёте предмет арендатору</FeatureItem>
                <FeatureItem>Принимаете обратно после использования</FeatureItem>
              </FeatureList>
            </ComparisonColumn>
            <ComparisonColumn>
              <ColumnTitle>Мы берём на себя</ColumnTitle>
              <FeatureList>
                <FeatureItem>Показ вашего декора тысячам пользователей</FeatureItem>
                <FeatureItem>Организацию бронирования и оплаты</FeatureItem>
                <FeatureItem>Автоматическую генерацию договора аренды</FeatureItem>
                <FeatureItem>Блокировку залога и предоплаты</FeatureItem>
                <FeatureItem>Поддержку при спорах и возврате</FeatureItem>
              </FeatureList>
            </ComparisonColumn>
          </ComparisonGrid>
        </Comparison>

        {/* Contract */}
        <Contract>
          <SectionTitle>Договор подписан автоматически</SectionTitle>
          <ContractText>
            При оформлении заказа между вами и покупателем автоматически создаётся юридически 
            значимый электронный договор аренды. Подписание происходит при нажатии "Подтвердить бронь".
            <small>Документ хранится в личном кабинете и может быть скачан в PDF.</small>
          </ContractText>
        </Contract>

        {/* CTA */}
        <CTASection id="register">
          <CTATitle>Готовы начать зарабатывать?</CTATitle>
          <CTAText>
            Зарегистрируйтесь — и уже через несколько дней начните получать заказы
          </CTAText>
          <CTAButton href={registrationUrl}>
            Стать продавцом
          </CTAButton>
        </CTASection>

        {/* Footer */}
        <Footer>
          <p>&copy; 2025 Arendix. Маркетплейс аренды декора.</p>
          <p>
            <a href="mailto:info@arendix.ru">info@arendix.ru</a> | 
            <a href="/about" style={{ marginLeft: '8px' }}>О платформе</a>
          </p>
        </Footer>
      </Container>
    </PageContainer>
  );
}

export default SellersPage;
