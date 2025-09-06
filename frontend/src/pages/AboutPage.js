import React from 'react';
import styled from 'styled-components';
import { Link } from 'react-router-dom';
import { useTheme } from '../utils/themeContext';
import { 
  FaSun, 
  FaMoon, 
  FaSearch, 
  FaUserPlus, 
  FaShieldAlt,
  FaTruck,
  FaCoins,
  FaStar
} from 'react-icons/fa';

const AboutContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  position: relative;
`;

const ThemeToggle = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: var(--accent-warning);
  border: none;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s;
  color: #000;
  
  &:hover {
    transform: rotate(30deg);
  }
  
  svg {
    width: 24px;
    height: 24px;
  }
`;

const Header = styled.div`
  text-align: center;
  padding: 60px 20px;
  background: linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-primary) 100%);
  color: white;
  border-radius: 16px;
  margin-bottom: 50px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  
  h1 {
    font-size: 36px;
    margin-bottom: 16px;
  }
  
  p {
    font-size: 20px;
    max-width: 700px;
    margin: 0 auto;
    opacity: 0.9;
  }
  
  @media (max-width: 768px) {
    h1 { font-size: 28px; }
    p { font-size: 18px; }
  }
`;

const Subtitle = styled.p`
  text-align: center;
  font-size: 18px;
  color: var(--text-secondary);
  margin-bottom: 40px;
  max-width: 800px;
  margin-left: auto;
  margin-right: auto;
`;

const Roles = styled.div`
  display: flex;
  gap: 40px;
  margin-bottom: 60px;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const RoleCard = styled.div`
  flex: 1;
  min-width: 300px;
  background: var(--bg-card);
  border-radius: 16px;
  padding: 30px;
  box-shadow: var(--shadow-md);
  transition: transform 0.3s, box-shadow 0.3s;
  border: 1px solid var(--border-primary);
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: var(--shadow-lg);
  }
`;

const RoleTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 22px;
  margin-bottom: 20px;
  color: var(--text-primary);
`;

const RoleIcon = styled.span`
  font-size: 28px;
  color: var(--accent-warning);
`;

const RoleList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const RoleListItem = styled.li`
  padding: 10px 0;
  border-bottom: 1px solid var(--border-secondary);
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: var(--text-primary);
  
  &:last-child {
    border-bottom: none;
  }
  
  &::before {
    content: "✓";
    color: var(--accent-success);
    font-weight: bold;
    margin-top: 4px;
    flex-shrink: 0;
  }
`;

const Roadmap = styled.div`
  text-align: center;
  margin: 60px 0;
`;

const RoadmapTitle = styled.h2`
  font-size: 28px;
  margin-bottom: 10px;
  color: var(--text-primary);
`;

const RoadmapSteps = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 40px;
  flex-wrap: wrap;
  gap: 10px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
  }
`;

const Step = styled.div`
  flex: 1;
  min-width: 140px;
  background: var(--bg-card);
  border-radius: 12px;
  padding: 20px 15px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-primary);
  
  @media (max-width: 768px) {
    width: 100%;
    max-width: 300px;
  }
`;

const StepNumber = styled.span`
  display: block;
  width: 40px;
  height: 40px;
  background: var(--accent-warning);
  color: #000;
  border-radius: 50%;
  margin: 0 auto 12px;
  line-height: 40px;
  font-weight: bold;
`;

const StepTitle = styled.div`
  font-weight: 600;
  font-size: 16px;
  color: var(--text-primary);
  margin-bottom: 8px;
`;

const StepDescription = styled.p`
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
`;

const Benefits = styled.div`
  background: var(--bg-card);
  padding: 40px;
  border-radius: 16px;
  margin: 60px 0;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-primary);
`;

const BenefitsTitle = styled.h2`
  text-align: center;
  font-size: 28px;
  margin-bottom: 30px;
  color: var(--text-primary);
`;

const BenefitsGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 20px;
`;

const Benefit = styled.div`
  flex: 1;
  min-width: 200px;
  text-align: center;
  padding: 20px;
`;

const BenefitIcon = styled.div`
  font-size: 28px;
  color: var(--accent-warning);
  margin-bottom: 12px;
`;

const BenefitTitle = styled.h3`
  font-size: 18px;
  margin-bottom: 10px;
  color: var(--text-primary);
`;

const BenefitDescription = styled.p`
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
`;

const CTA = styled.div`
  text-align: center;
  margin: 60px 0;
`;

const CTATitle = styled.h2`
  font-size: 28px;
  margin-bottom: 10px;
  color: var(--text-primary);
`;

const CTADescription = styled.p`
  font-size: 18px;
  color: var(--text-secondary);
  margin-bottom: 30px;
`;

const CTAButtons = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
  flex-wrap: wrap;
`;

const Button = styled(Link)`
  padding: 16px 32px;
  font-size: 18px;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  
  &.primary {
    background: var(--accent-secondary);
    color: white;
    
    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 15px rgba(0,0,0,0.2);
    }
  }
  
  &.secondary {
    background: var(--accent-primary);
    color: white;
    
    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 6px 15px rgba(0,0,0,0.2);
    }
  }
`;

const AboutPage = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <AboutContainer>
      {/* Кнопка смены темы */}
      <ThemeToggle onClick={toggleTheme} aria-label="Сменить тему">
        {isDark ? <FaSun /> : <FaMoon />}
      </ThemeToggle>

      {/* Шапка */}
      <Header>
        <h1>Добро пожаловать в Arendix</h1>
        <p>Первый маркетплейс по аренде декора для свадеб, праздников и фотосессий в России</p>
      </Header>

      {/* Подзаголовок */}
      <Subtitle>
        Мы делаем аренду декора простой, безопасной и удобной — для всех.
      </Subtitle>

      {/* Две роли: Покупатель и Продавец */}
      <Roles>
        {/* Покупатель */}
        <RoleCard>
          <RoleTitle>
            <RoleIcon>💼</RoleIcon>
            <h3>Вы — покупатель?</h3>
          </RoleTitle>
          <p>Ищете красивый декор для свадьбы, детского праздника или фотосессии?</p>
          <RoleList>
            <RoleListItem>Выбирайте по стилю, событию и цене</RoleListItem>
            <RoleListItem>Бронируйте онлайн за пару кликов</RoleListItem>
            <RoleListItem>Получайте с доставкой или самовывозом</RoleListItem>
            <RoleListItem>Используйте и возвращайте вовремя</RoleListItem>
            <RoleListItem>Оставляйте отзыв — помогите другим</RoleListItem>
          </RoleList>
        </RoleCard>

        {/* Продавец */}
        <RoleCard>
          <RoleTitle>
            <RoleIcon>🛠️</RoleIcon>
            <h3>Вы — продавец?</h3>
          </RoleTitle>
          <p>У вас есть декор, который можно сдавать в аренду?</p>
          <RoleList>
            <RoleListItem>Размещайте товары с фото и описанием</RoleListItem>
            <RoleListItem>Получайте заказы от клиентов по всей России</RoleListItem>
            <RoleListItem>Подтверждайте бронирование в один клик</RoleListItem>
            <RoleListItem>Передавайте и принимайте обратно с фото-фиксацией</RoleListItem>
            <RoleListItem>Получайте оплату и развивайтесь с нами</RoleListItem>
          </RoleList>
        </RoleCard>
      </Roles>

      {/* Роадмап: Жизненный цикл */}
      <Roadmap>
        <RoadmapTitle>Как проходит аренда от А до Я</RoadmapTitle>
        <p>Всё просто и прозрачно</p>
        <RoadmapSteps>
          <Step>
            <StepNumber>1</StepNumber>
            <StepTitle>Выбор</StepTitle>
            <StepDescription>Найдите нужный декор в каталоге</StepDescription>
          </Step>
          <Step>
            <StepNumber>2</StepNumber>
            <StepTitle>Бронь</StepTitle>
            <StepDescription>Забронируйте даты и оплатите залог</StepDescription>
          </Step>
          <Step>
            <StepNumber>3</StepNumber>
            <StepTitle>Получение</StepTitle>
            <StepDescription>Заберите декор или получите с доставкой</StepDescription>
          </Step>
          <Step>
            <StepNumber>4</StepNumber>
            <StepTitle>Использование</StepTitle>
            <StepDescription>Используйте декор в назначенные дни</StepDescription>
          </Step>
          <Step>
            <StepNumber>5</StepNumber>
            <StepTitle>Возврат</StepTitle>
            <StepDescription>Верните декор в хорошем состоянии</StepDescription>
          </Step>
          <Step>
            <StepNumber>6</StepNumber>
            <StepTitle>Завершение</StepTitle>
            <StepDescription>Получите возврат залога</StepDescription>
          </Step>
        </RoadmapSteps>
      </Roadmap>

      {/* Преимущества */}
      <Benefits>
        <BenefitsTitle>Почему выбирают нас?</BenefitsTitle>
        <BenefitsGrid>
          <Benefit>
            <BenefitIcon><FaShieldAlt /></BenefitIcon>
            <BenefitTitle>Безопасность</BenefitTitle>
            <BenefitDescription>Залог, договор, поддержка</BenefitDescription>
          </Benefit>
          <Benefit>
            <BenefitIcon><FaTruck /></BenefitIcon>
            <BenefitTitle>Доставка по РФ</BenefitTitle>
            <BenefitDescription>Через СДЭК, Boxberry, Dostavista</BenefitDescription>
          </Benefit>
          <Benefit>
            <BenefitIcon><FaCoins /></BenefitIcon>
            <BenefitTitle>Нет комиссии на старте</BenefitTitle>
            <BenefitDescription>Только потом, когда вы заработаете</BenefitDescription>
          </Benefit>
          <Benefit>
            <BenefitIcon><FaStar /></BenefitIcon>
            <BenefitTitle>Рейтинг и отзывы</BenefitTitle>
            <BenefitDescription>Доверие через прозрачность</BenefitDescription>
          </Benefit>
        </BenefitsGrid>
      </Benefits>

      {/* Призыв к действию */}
      <CTA>
        <CTATitle>Готовы начать?</CTATitle>
        <CTADescription>Присоединяйтесь — бесплатно и за пару минут</CTADescription>
        <CTAButtons>
          <Button className="primary" to="/categories">
            <FaSearch />
            Найти декор
          </Button>
          <Button className="secondary" to="/register">
            <FaUserPlus />
            Стать партнёром
          </Button>
        </CTAButtons>
      </CTA>
    </AboutContainer>
  );
};

export default AboutPage;
