// Утилиты для навигации на основе ролей пользователей

// Получение маршрута дашборда для конкретной роли
export const getDashboardRoute = (role) => {
  const dashboardRoutes = {
    admin: '/admin',
    seller: '/seller',
    client: '/client',
  };
  
  return dashboardRoutes[role] || '/';
};

// Получение названия дашборда для роли
export const getDashboardTitle = (role) => {
  const dashboardTitles = {
    admin: 'Панель администратора',
    seller: 'Панель продавца',
    client: 'Личный кабинет',
  };
  
  return dashboardTitles[role] || 'Дашборд';
};

// Получение меню для конкретной роли
export const getRoleMenu = (role) => {
  const menus = {
    admin: [
      { key: 'stats', label: '📊 Статистика', path: '/admin' },
      { key: 'users', label: '👥 Пользователи', path: '/admin/users' },
      { key: 'products', label: '🛍️ Товары', path: '/admin/products' },
      { key: 'categories', label: '📂 Категории', path: '/admin/categories' },
      { key: 'logs', label: '📋 Логи', path: '/admin/logs' },
    ],
    seller: [
      { key: 'stats', label: '📊 Статистика', path: '/seller' },
      { key: 'products', label: '🛍️ Мои товары', path: '/seller/products' },
      { key: 'orders', label: '📦 Заказы', path: '/seller/orders' },
      { key: 'calendar', label: '📅 Календарь', path: '/seller/calendar' },
      { key: 'messages', label: '💬 Сообщения', path: '/seller/messages' },
      { key: 'profile', label: '👤 Профиль', path: '/seller/profile' },
    ],
    client: [
      { key: 'stats', label: '📊 Статистика', path: '/client' },
      { key: 'bookings', label: '📋 Мои заказы', path: '/client/bookings' },
      { key: 'favorites', label: '❤️ Избранное', path: '/client/favorites' },
      { key: 'messages', label: '💬 Сообщения', path: '/client/messages' },
      { key: 'reviews', label: '⭐ Отзывы', path: '/client/reviews' },
      { key: 'profile', label: '👤 Профиль', path: '/client/profile' },
    ],
  };
  
  return menus[role] || [];
};

// Получение иконки для роли
export const getRoleIcon = (role) => {
  const icons = {
    admin: '👨‍💼',
    seller: '👨‍💻',
    client: '👤',
  };
  
  return icons[role] || '👤';
};

// Проверка, имеет ли пользователь доступ к маршруту
export const hasRouteAccess = (userRole, requiredRoles) => {
  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }
  
  if (Array.isArray(requiredRoles)) {
    return requiredRoles.includes(userRole);
  }
  
  return requiredRoles === userRole;
};

// Получение доступных действий для роли
export const getRoleActions = (role) => {
  const actions = {
    admin: [
      { key: 'create_user', label: 'Создать пользователя', icon: '➕' },
      { key: 'create_category', label: 'Создать категорию', icon: '📂' },
      { key: 'moderate_products', label: 'Модерировать товары', icon: '✅' },
    ],
    seller: [
      { key: 'create_product', label: 'Добавить товар', icon: '➕' },
      { key: 'view_calendar', label: 'Просмотр календаря', icon: '📅' },
      { key: 'manage_orders', label: 'Управление заказами', icon: '📦' },
    ],
    client: [
      { key: 'create_booking', label: 'Создать заказ', icon: '📋' },
      { key: 'add_favorite', label: 'Добавить в избранное', icon: '❤️' },
      { key: 'write_review', label: 'Написать отзыв', icon: '⭐' },
    ],
  };
  
  return actions[role] || [];
};

// Получение статистических метрик для роли
export const getRoleMetrics = (role) => {
  const metrics = {
    admin: [
      { key: 'total_users', label: 'Всего пользователей', icon: '👥' },
      { key: 'total_products', label: 'Всего товаров', icon: '🛍️' },
      { key: 'total_revenue', label: 'Общий доход', icon: '💰' },
      { key: 'pending_products', label: 'На модерации', icon: '⏳' },
    ],
    seller: [
      { key: 'total_products', label: 'Мои товары', icon: '🛍️' },
      { key: 'total_orders', label: 'Всего заказов', icon: '📦' },
      { key: 'total_revenue', label: 'Мой доход', icon: '💰' },
      { key: 'active_orders', label: 'Активные заказы', icon: '✅' },
    ],
    client: [
      { key: 'total_bookings', label: 'Мои заказы', icon: '📋' },
      { key: 'total_favorites', label: 'Избранное', icon: '❤️' },
      { key: 'total_spent', label: 'Потрачено', icon: '💰' },
      { key: 'total_reviews', label: 'Мои отзывы', icon: '⭐' },
    ],
  };
  
  return metrics[role] || [];
};

// Получение цветовой схемы для роли
export const getRoleColors = (role) => {
  const colors = {
    admin: {
      primary: '#dc3545',
      secondary: '#6c757d',
      accent: '#ffc107',
    },
    seller: {
      primary: '#28a745',
      secondary: '#6c757d',
      accent: '#17a2b8',
    },
    client: {
      primary: '#007bff',
      secondary: '#6c757d',
      accent: '#fd7e14',
    },
  };
  
  return colors[role] || colors.client;
};

// Получение статусов для роли
export const getRoleStatuses = (role) => {
  const statuses = {
    admin: {
      user: ['active', 'blocked', 'pending'],
      product: ['pending', 'active', 'archived', 'rejected'],
      booking: ['draft', 'pending', 'confirmed', 'paid', 'ready', 'in_progress', 'completed', 'cancelled'],
    },
    seller: {
      product: ['pending', 'active', 'archived'],
      order: ['pending', 'confirmed', 'paid', 'ready', 'in_progress', 'completed', 'cancelled'],
    },
    client: {
      booking: ['draft', 'pending', 'confirmed', 'paid', 'ready', 'in_progress', 'completed', 'cancelled'],
    },
  };
  
  return statuses[role] || {};
};

// Форматирование статуса для отображения
export const formatStatus = (status, type = 'general') => {
  const statusMap = {
    // Статусы пользователей
    active: { label: 'Активен', color: 'success', icon: '✅' },
    blocked: { label: 'Заблокирован', color: 'danger', icon: '🚫' },
    pending: { label: 'Ожидает подтверждения', color: 'warning', icon: '⏳' },
    
    // Статусы товаров
    'pending': { label: 'На модерации', color: 'warning', icon: '⏳' },
    'active': { label: 'Активен', color: 'success', icon: '✅' },
    'archived': { label: 'Архивирован', color: 'secondary', icon: '📁' },
    'rejected': { label: 'Отклонён', color: 'danger', icon: '❌' },
    
    // Статусы заказов
    'draft': { label: 'Черновик', color: 'secondary', icon: '📝' },
    'confirmed': { label: 'Подтверждён', color: 'info', icon: '✅' },
    'paid': { label: 'Оплачен', color: 'success', icon: '💰' },
    'ready': { label: 'Готов к передаче', color: 'primary', icon: '📦' },
    'completed': { label: 'Завершён', color: 'success', icon: '✅' },
    'cancelled': { label: 'Отменён', color: 'danger', icon: '❌' },
  };
  
  return statusMap[status] || { label: status, color: 'secondary', icon: '❓' };
};

// Получение фильтров для роли
export const getRoleFilters = (role) => {
  const filters = {
    admin: {
      users: [
        { key: 'role', label: 'Роль', options: ['admin', 'seller', 'client'] },
        { key: 'status', label: 'Статус', options: ['active', 'blocked', 'pending'] },
      ],
      products: [
        { key: 'status', label: 'Статус', options: ['pending', 'active', 'archived', 'rejected'] },
        { key: 'category_id', label: 'Категория', options: [] }, // Загружается динамически
      ],
    },
    seller: {
      products: [
        { key: 'status', label: 'Статус', options: ['pending', 'active', 'archived'] },
      ],
      orders: [
        { key: 'status', label: 'Статус', options: ['pending', 'confirmed', 'paid', 'ready', 'in_progress', 'completed', 'cancelled'] },
      ],
    },
    client: {
      bookings: [
        { key: 'status', label: 'Статус', options: ['draft', 'pending', 'confirmed', 'paid', 'ready', 'in_progress', 'completed', 'cancelled'] },
      ],
    },
  };
  
  return filters[role] || {};
};

export default {
  getDashboardRoute,
  getDashboardTitle,
  getRoleMenu,
  getRoleIcon,
  hasRouteAccess,
  getRoleActions,
  getRoleMetrics,
  getRoleColors,
  getRoleStatuses,
  formatStatus,
  getRoleFilters,
}; 