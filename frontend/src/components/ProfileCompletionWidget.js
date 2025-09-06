import React, { useState, useEffect } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { FaStore, FaMapMarkerAlt, FaClock, FaImage, FaCity, FaInfoCircle, FaArrowRight, FaCheckCircle, FaExclamationTriangle, FaChevronUp, FaChevronDown } from 'react-icons/fa';
import ProgressBar from './ProgressBar';

// Анимации
const slideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-3px);
  }
  60% {
    transform: translateY(-2px);
  }
`;

// Стили
const WidgetContainer = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  color: white;
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
  animation: ${css`${slideIn} 0.6s ease-out`};
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const WidgetHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`;

const WidgetTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
`;

const TitleContent = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const CollapseButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
  font-size: 1rem;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

const WidgetIcon = styled.div`
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  padding: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
`;

const CompletionBadge = styled.div`
  background: ${props => {
    if (props.percentage >= 90) return 'rgba(16, 185, 129, 0.9)';
    if (props.percentage >= 70) return 'rgba(245, 158, 11, 0.9)';
    return 'rgba(239, 68, 68, 0.9)';
  }};
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  animation: ${props => props.percentage < 100 ? css`${bounce} 2s infinite` : 'none'};
`;

const MainProgress = styled.div`
  margin-bottom: ${props => props.isCollapsed ? '0' : '1.5rem'};
  
  /* Делаем шкалу шире по умолчанию */
  > div {
    height: 14px; /* Увеличиваем высоту прогресс-бара */
  }
  
  /* В свернутом состоянии делаем еще шире */
  ${props => props.isCollapsed && css`
    > div {
      height: 16px; /* Еще больше в свернутом состоянии */
    }
  `}
`;

const SectionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const SectionCard = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  }

  ${props => props.isComplete && css`
    border-color: rgba(16, 185, 129, 0.5);
    background: rgba(16, 185, 129, 0.1);
  `}

  ${props => props.needsAttention && css`
    border-color: rgba(245, 158, 11, 0.5);
    background: rgba(245, 158, 11, 0.1);
    animation: ${bounce} 3s infinite;
  `}
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
`;

const SectionTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  font-size: 0.875rem;
`;

const SectionIcon = styled.div`
  width: 2rem;
  height: 2rem;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
`;

const SectionStatus = styled.div`
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  background: ${props => {
    if (props.status === 'complete') return 'rgba(16, 185, 129, 0.3)';
    if (props.status === 'partial') return 'rgba(245, 158, 11, 0.3)';
    return 'rgba(239, 68, 68, 0.3)';
  }};
  color: ${props => {
    if (props.status === 'complete') return '#10b981';
    if (props.status === 'partial') return '#f59e0b';
    return '#ef4444';
  }};
  border: 1px solid ${props => {
    if (props.status === 'complete') return 'rgba(16, 185, 129, 0.5)';
    if (props.status === 'partial') return 'rgba(245, 158, 11, 0.5)';
    return 'rgba(239, 68, 68, 0.5)';
  }};
`;

const SectionDetails = styled.div`
  font-size: 0.75rem;
  opacity: 0.9;
  line-height: 1.4;
  margin-bottom: 0.5rem;
`;

const SectionActions = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.75rem;
`;

const ActionButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.375rem;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-1px);
  }

  &.primary {
    background: rgba(59, 130, 246, 0.8);
    border-color: rgba(59, 130, 246, 1);
  }
`;

const TipsList = styled.div`
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  border-left: 4px solid #f59e0b;
`;

const TipsTitle = styled.h4`
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const TipItem = styled.div`
  font-size: 0.75rem;
  margin-bottom: 0.5rem;
  opacity: 0.9;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const CollapsedMessage = styled.div`
  color: white;
  text-align: center;
  font-size: 0.875rem;
  opacity: 0.9;
  padding: 0.75rem 1rem;
  line-height: 1.4;
  min-height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ProfileCompletionWidget = ({ 
  onTabChange,
  profileData = {},
  activeTab = 'general'
}) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Логика расчета заполненности каждой секции
  const calculateSectionCompletion = () => {
    const sections = [
      {
        id: 'general',
        title: 'Основная информация',
        icon: <FaStore />,
        description: 'Название магазина, описание, контакты',
        requiredFields: ['store_name', 'phone', 'email'],
        optionalFields: ['first_name', 'last_name'],
        weight: 25, // Вес секции в общем прогрессе
      },
      {
        id: 'addresses',
        title: 'Город магазина',
        icon: <FaCity />,
        description: 'Выбор города для магазина',
        requiredFields: ['city'],
        optionalFields: [],
        weight: 20,
      },
      {
        id: 'location',
        title: 'Адреса складов',
        icon: <FaMapMarkerAlt />,
        description: 'Адреса для самовывоза товаров',
        requiredFields: ['addresses'],
        optionalFields: [],
        weight: 25,
      },
      {
        id: 'schedule',
        title: 'Расписание работы',
        icon: <FaClock />,
        description: 'График работы магазина',
        requiredFields: ['schedule_exists'],
        optionalFields: [],
        weight: 15,
      },
      {
        id: 'banner',
        title: 'Оформление магазина',
        icon: <FaImage />,
        description: 'Баннер и визуальное оформление',
        requiredFields: ['banner_image'],
        optionalFields: [],
        weight: 15,
      },
    ];

    return sections.map(section => {
      const completion = calculateFieldCompletion(section, profileData);
      return {
        ...section,
        completion,
        status: completion >= 80 ? 'complete' : completion >= 40 ? 'partial' : 'incomplete',
        needsAttention: completion < 40 && section.weight > 15,
      };
    });
  };

  const calculateFieldCompletion = (section, data) => {
    const { requiredFields, optionalFields } = section;
    const allFields = [...requiredFields, ...optionalFields];
    
    if (allFields.length === 0) return 100;

    let completedCount = 0;
    let totalWeight = 0;

    // Обязательные поля имеют больший вес
    requiredFields.forEach(field => {
      totalWeight += 2;
      if (isFieldComplete(field, data)) {
        completedCount += 2;
      }
    });

    // Опциональные поля имеют меньший вес
    optionalFields.forEach(field => {
      totalWeight += 1;
      if (isFieldComplete(field, data)) {
        completedCount += 1;
      }
    });

    return totalWeight > 0 ? Math.round((completedCount / totalWeight) * 100) : 0;
  };

  const isFieldComplete = (field, data) => {
    switch (field) {
      case 'store_name':
        return data.store_name && data.store_name.trim().length > 0;
      case 'first_name':
        return data.first_name && data.first_name.trim().length > 0;
      case 'last_name':
        return data.last_name && data.last_name.trim().length > 0;
      case 'phone':
        return data.phone && data.phone.trim().length > 0;
      case 'email':
        return data.email && data.email.includes('@');
      case 'city':
        return data.selectedCity && data.selectedCity.id;
      case 'addresses':
        return data.addresses && data.addresses.length > 0;
      case 'schedule_exists':
        // Если есть любое расписание (хоть какое), то 100%
        return data.schedule && data.schedule.length > 0;
      case 'banner_image':
        // Если загружен баннер, то 100%
        return data.banner && data.banner.image_url;
      default:
        return false;
    }
  };

  const sections = calculateSectionCompletion();
  
  // Общий прогресс
  const totalProgress = Math.round(
    sections.reduce((sum, section) => sum + (section.completion * section.weight / 100), 0)
  );

  // Анимация прогресса
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(totalProgress);
    }, 300);
    return () => clearTimeout(timer);
  }, [totalProgress]);

  // Автоматическое сворачивание при 100%
  useEffect(() => {
    if (totalProgress >= 100) {
      setIsCollapsed(true);
    }
  }, [totalProgress]);

  const getCompletionMessage = () => {
    if (totalProgress >= 100) return 'Поздравляем! Профиль полностью заполнен';
    if (totalProgress >= 90) return 'Отличная работа! Профиль почти готов';
    if (totalProgress >= 70) return 'Хорошо! Осталось совсем немного';
    if (totalProgress >= 50) return 'Неплохое начало! Продолжайте заполнение';
    return 'Давайте заполним ваш профиль!';
  };

  const getNextSteps = () => {
    const incompleteSection = sections
      .filter(s => s.completion < 80)
      .sort((a, b) => b.weight - a.weight)[0];
    
    if (!incompleteSection) return [];
    
    const tips = {
      general: [
        'Заполните информацию в разделе "Профиль"',
        'Укажите название магазина и контактный телефон',
        'Добавьте email для связи с покупателями',
      ],
      addresses: [
        'Выберите город где находится ваш магазин',
        'Это поможет покупателям найти вас',
      ],
      location: [
        'Добавьте адрес для самовывоза товаров',
        'Укажите точные координаты на карте',
        'Можно добавить несколько адресов',
      ],
      schedule: [
        'Укажите любое расписание работы',
        'Это поможет покупателям знать когда вы доступны',
      ],
      banner: [
        'Загрузите красивый баннер для магазина',
        'Это сделает ваш магазин более привлекательным',
      ],
    };

    return tips[incompleteSection.id] || [];
  };

  const nextSteps = getNextSteps();

  return (
    <WidgetContainer>
      <WidgetHeader>
        <WidgetTitle>
          <TitleContent>
            <WidgetIcon>
              <FaStore />
            </WidgetIcon>
            Заполнение профиля магазина
          </TitleContent>
          <CollapseButton onClick={() => setIsCollapsed(!isCollapsed)}>
            {isCollapsed ? <FaChevronDown /> : <FaChevronUp />}
          </CollapseButton>
        </WidgetTitle>
        {!isCollapsed && (
          <CompletionBadge percentage={totalProgress}>
            {totalProgress >= 90 ? <FaCheckCircle /> : <FaExclamationTriangle />}
            {getCompletionMessage()}
          </CompletionBadge>
        )}
      </WidgetHeader>

      <MainProgress isCollapsed={isCollapsed}>
        <ProgressBar
          label="Общий прогресс заполнения"
          percentage={animatedProgress}
          animated={true}
          isActive={totalProgress < 100}
          showPercentage={true}
        />
      </MainProgress>

      {/* В свернутом состоянии показываем только сообщение */}
      {isCollapsed && (
        <CollapsedMessage>
          {getCompletionMessage()}
        </CollapsedMessage>
      )}

      {/* В развернутом состоянии показываем секции */}
      {!isCollapsed && (
        <div>
        <SectionsGrid>
        {sections.map((section) => (
          <SectionCard
            key={section.id}
            isComplete={section.status === 'complete'}
            needsAttention={section.needsAttention}
            onClick={() => onTabChange(section.id)}
          >
            <SectionHeader>
              <SectionTitle>
                <SectionIcon>
                  {section.icon}
                </SectionIcon>
                {section.title}
              </SectionTitle>
              <SectionStatus status={section.status}>
                {section.completion}%
              </SectionStatus>
            </SectionHeader>
            
            <SectionDetails>
              {section.description}
            </SectionDetails>

            <div style={{ marginBottom: '0.5rem' }}>
              <ProgressBar
                label=""
                percentage={section.completion}
                animated={false}
                showPercentage={false}
              />
            </div>

            <SectionActions>
              <ActionButton 
                className={activeTab === section.id ? 'primary' : ''}
                onClick={(e) => {
                  e.stopPropagation();
                  onTabChange(section.id);
                }}
              >
                {section.completion >= 80 ? 'Просмотреть' : 'Заполнить'}
                <FaArrowRight />
              </ActionButton>
            </SectionActions>
          </SectionCard>
        ))}
      </SectionsGrid>

      {nextSteps.length > 0 && (
        <TipsList>
          <TipsTitle>
            <FaInfoCircle />
            Следующие шаги:
          </TipsTitle>
          {nextSteps.map((tip, index) => (
            <TipItem key={index}>
              <span style={{ color: '#f59e0b' }}>•</span>
              {tip}
            </TipItem>
          ))}
        </TipsList>
      )}
      </div>
      )}
    </WidgetContainer>
  );
};

export default ProfileCompletionWidget;
