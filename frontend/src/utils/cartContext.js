import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Начальное состояние корзины
const initialState = {
  items: [],
  total: 0,
  itemCount: 0
};

// Типы действий
const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
  LOAD_CART: 'LOAD_CART'
};

// Редьюсер для управления состоянием корзины
function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const { product, quantity = 1, startDate, endDate, deliveryType = 'pickup', deliveryAddress = '' } = action.payload;
      
      // Проверяем, есть ли уже такой товар в корзине с теми же параметрами доставки
      const existingItemIndex = state.items.findIndex(
        item => item.productId === product.id && 
                item.startDate === startDate && 
                item.endDate === endDate &&
                item.deliveryType === deliveryType &&
                item.deliveryAddress === deliveryAddress
      );

      if (existingItemIndex >= 0) {
        // Если товар уже есть, увеличиваем количество
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex].quantity += quantity;
        
        return {
          ...state,
          items: updatedItems,
          itemCount: state.itemCount + quantity,
          total: calculateTotal(updatedItems)
        };
      } else {
        // Если товара нет, добавляем новый
        const newItem = {
          id: Date.now(), // Временный ID
          productId: product.id,
          title: product.title,
          price_per_day: product.price_per_day,
          pickup_address: product.pickup_address,
          images: product.images || [],
          delivery_type: product.delivery_type,
          delivery_cost: product.delivery_cost || 0,
          quantity,
          startDate,
          endDate,
          deliveryType,
          deliveryAddress
        };
        
        const updatedItems = [...state.items, newItem];
        
        return {
          ...state,
          items: updatedItems,
          itemCount: state.itemCount + quantity,
          total: calculateTotal(updatedItems)
        };
      }
    }

    case CART_ACTIONS.REMOVE_ITEM: {
      const { itemId } = action.payload;
      const updatedItems = state.items.filter(item => item.id !== itemId);
      
      return {
        ...state,
        items: updatedItems,
        itemCount: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
        total: calculateTotal(updatedItems)
      };
    }

    case CART_ACTIONS.UPDATE_QUANTITY: {
      const { itemId, quantity } = action.payload;
      const updatedItems = state.items.map(item => 
        item.id === itemId ? { ...item, quantity } : item
      );
      
      return {
        ...state,
        items: updatedItems,
        itemCount: updatedItems.reduce((sum, item) => sum + item.quantity, 0),
        total: calculateTotal(updatedItems)
      };
    }

    case CART_ACTIONS.CLEAR_CART:
      return {
        ...state,
        items: [],
        total: 0,
        itemCount: 0
      };

    case CART_ACTIONS.LOAD_CART: {
      const { items } = action.payload;
      return {
        ...state,
        items,
        itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
        total: calculateTotal(items)
      };
    }

    default:
      return state;
  }
}

// Функция для расчета общей стоимости
function calculateTotal(items) {
  return items.reduce((sum, item) => {
    const days = Math.ceil((new Date(item.endDate) - new Date(item.startDate)) / (1000 * 60 * 60 * 24));
    const rentalCost = item.price_per_day * item.quantity * days;
    const deliveryCost = (item.deliveryType === 'delivery' && item.delivery_cost) ? parseFloat(item.delivery_cost) : 0;
    return sum + rentalCost + deliveryCost;
  }, 0);
}

// Создание контекста
const CartContext = createContext();

// Провайдер контекста
export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Загрузка корзины из localStorage при инициализации
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const cartData = JSON.parse(savedCart);
        dispatch({ type: CART_ACTIONS.LOAD_CART, payload: { items: cartData } });
      } catch (error) {
        console.error('Ошибка загрузки корзины из localStorage:', error);
      }
    }
  }, []);

  // Сохранение корзины в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state.items));
  }, [state.items]);

  // Функции для работы с корзиной
  const addToCart = (product, quantity = 1, startDate, endDate, deliveryType = 'pickup', deliveryAddress = '') => {
    dispatch({
      type: CART_ACTIONS.ADD_ITEM,
      payload: { product, quantity, startDate, endDate, deliveryType, deliveryAddress }
    });
  };

  const removeFromCart = (itemId) => {
    dispatch({
      type: CART_ACTIONS.REMOVE_ITEM,
      payload: { itemId }
    });
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity < 1) return;
    
    dispatch({
      type: CART_ACTIONS.UPDATE_QUANTITY,
      payload: { itemId, quantity }
    });
  };

  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
  };

  const isInCart = (productId, startDate, endDate) => {
    return state.items.some(
      item => item.productId === productId && 
              item.startDate === startDate && 
              item.endDate === endDate
    );
  };

  const getCartItem = (productId, startDate, endDate) => {
    return state.items.find(
      item => item.productId === productId && 
              item.startDate === startDate && 
              item.endDate === endDate
    );
  };

  const value = {
    ...state,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    isInCart,
    getCartItem
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// Хук для использования контекста корзины
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart должен использоваться внутри CartProvider');
  }
  return context;
} 