# Исправление ошибок styled-components v4+

## Проблема
При использовании keyframes в styled-components v4+ возникает ошибка:
```
It seems you are interpolating a keyframe declaration into an untagged string. 
Please wrap your string in the css`` helper.
```

## Причина
В styled-components v4+ keyframes инжектируются по требованию, и их нужно обернуть в `css` helper при интерполяции.

## Решение

### 1. Импортируйте css helper
```javascript
import styled, { keyframes, css } from 'styled-components';
```

### 2. Оберните keyframes в css``

**Неправильно (v3 стиль):**
```javascript
const MyComponent = styled.div`
  animation: ${slideIn} 0.3s ease-out;
`;
```

**Правильно (v4+ стиль):**
```javascript
const MyComponent = styled.div`
  animation: ${css`${slideIn} 0.3s ease-out`};
`;
```

## Исправленные места

### DeliverySelector.js
- `animation: ${slideIn} 0.3s ease-out` → `animation: ${css\`${slideIn} 0.3s ease-out\`}`
- `animation: ${pulse} 0.3s ease-out` → `animation: ${css\`${pulse} 0.3s ease-out\`}`
- `animation: ${scaleIn} 0.2s ease-out` → `animation: ${css\`${scaleIn} 0.2s ease-out\`}`

### AddressAutocomplete.js
- `animation: ${slideDown} 0.2s ease-out` → `animation: ${css\`${slideDown} 0.2s ease-out\`}`
- `animation: ${fadeIn} 0.3s ease-out` → `animation: ${css\`${fadeIn} 0.3s ease-out\`}`
- `animation: ${pulse} 1.5s ease-in-out infinite` → `animation: ${css\`${pulse} 1.5s ease-in-out infinite\`}`

## Альтернативные решения

### 1. Использование объектной записи
```javascript
const MyComponent = styled.div`
  ${props => css`
    animation: ${slideIn} 0.3s ease-out;
  `}
`;
```

### 2. Условная анимация
```javascript
const MyComponent = styled.div`
  animation: ${props => props.animate ? css`${slideIn} 0.3s ease-out` : 'none'};
`;
```

## Проверка исправлений
1. Убедитесь, что импортирован `css` из styled-components
2. Все keyframes обернуты в `css\`\``
3. Нет ошибок в консоли браузера
4. Анимации работают корректно

## Полезные ссылки
- [Официальная документация styled-components](https://styled-components.com/docs/api#css)
- [Migration guide v3 → v4](https://styled-components.com/docs/faqs#what-do-i-need-to-do-to-migrate-to-v4)

Все исправления применены и компоненты теперь работают корректно! 🎉


