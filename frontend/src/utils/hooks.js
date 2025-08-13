import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  productsAPI, 
  categoriesAPI, 
  bookingsAPI, 
  messagesAPI, 
  reviewsAPI,
  apiUtils 
} from './api';
import { useState, useEffect, useCallback } from 'react';

// Хук для управления состоянием загрузки и ошибок
export const useApiState = (initialData = null) => {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (apiCall) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiCall();
      setData(response.data);
      return response.data;
    } catch (err) {
      const errorMessage = apiUtils.handleError(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(initialData);
    setLoading(false);
    setError(null);
  }, [initialData]);

  return {
    data,
    loading,
    error,
    execute,
    reset,
    setData,
    setLoading,
    setError,
  };
};

// Хук для пагинации
export const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [total, setTotal] = useState(0);

  const totalPages = Math.ceil(total / limit);

  const goToPage = useCallback((newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  }, [totalPages]);

  const nextPage = useCallback(() => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  }, [page, totalPages]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      setPage(page - 1);
    }
  }, [page]);

  const resetPagination = useCallback(() => {
    setPage(initialPage);
    setLimit(initialLimit);
    setTotal(0);
  }, [initialPage, initialLimit]);

  return {
    page,
    limit,
    total,
    totalPages,
    setPage,
    setLimit,
    setTotal,
    goToPage,
    nextPage,
    prevPage,
    resetPagination,
  };
};

// Хук для фильтрации
export const useFilters = (initialFilters = {}) => {
  const [filters, setFilters] = useState(initialFilters);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  const clearFilter = useCallback((key) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  }, []);

  return {
    filters,
    updateFilter,
    updateFilters,
    resetFilters,
    clearFilter,
  };
};

// Хук для поиска
export const useSearch = (initialSearch = '') => {
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const resetSearch = useCallback(() => {
    setSearch(initialSearch);
    setDebouncedSearch(initialSearch);
  }, [initialSearch]);

  return {
    search,
    debouncedSearch,
    setSearch,
    resetSearch,
  };
};

// Хук для сортировки
export const useSorting = (initialSort = { field: '', direction: 'asc' }) => {
  const [sort, setSort] = useState(initialSort);

  const updateSort = useCallback((field) => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  }, []);

  const resetSort = useCallback(() => {
    setSort(initialSort);
  }, [initialSort]);

  return {
    sort,
    updateSort,
    resetSort,
  };
};

// Хук для управления модальными окнами
export const useModal = (initialOpen = false) => {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [data, setData] = useState(null);

  const open = useCallback((modalData = null) => {
    setIsOpen(true);
    setData(modalData);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setData(null);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  return {
    isOpen,
    data,
    open,
    close,
    toggle,
  };
};

// Хук для управления выбранными элементами
export const useSelection = () => {
  const [selected, setSelected] = useState(new Set());

  const select = useCallback((id) => {
    setSelected(prev => new Set([...prev, id]));
  }, []);

  const deselect = useCallback((id) => {
    setSelected(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  }, []);

  const toggle = useCallback((id) => {
    setSelected(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  const selectAll = useCallback((ids) => {
    setSelected(new Set(ids));
  }, []);

  const deselectAll = useCallback(() => {
    setSelected(new Set());
  }, []);

  const isSelected = useCallback((id) => {
    return selected.has(id);
  }, [selected]);

  return {
    selected: Array.from(selected),
    selectedSet: selected,
    select,
    deselect,
    toggle,
    selectAll,
    deselectAll,
    isSelected,
    count: selected.size,
  };
};

// Хук для управления формами
export const useForm = (initialValues = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value,
    }));

    // Очищаем ошибку при изменении поля
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  }, [errors]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));
  }, []);

  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({
      ...prev,
      [name]: error,
    }));
  }, []);

  const setAllErrors = useCallback((newErrors) => {
    setErrors(newErrors);
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isValid = Object.keys(errors).length === 0;

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldError,
    setAllErrors,
    reset,
    isValid,
  };
};

// Хук для управления уведомлениями
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    const newNotification = {
      id,
      timestamp: new Date(),
      ...notification,
    };

    setNotifications(prev => [...prev, newNotification]);

    // Автоматическое удаление через 5 секунд
    if (notification.autoClose !== false) {
      setTimeout(() => {
        removeNotification(id);
      }, 5000);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const success = useCallback((message, options = {}) => {
    return addNotification({
      type: 'success',
      message,
      ...options,
    });
  }, [addNotification]);

  const error = useCallback((message, options = {}) => {
    return addNotification({
      type: 'error',
      message,
      ...options,
    });
  }, [addNotification]);

  const warning = useCallback((message, options = {}) => {
    return addNotification({
      type: 'warning',
      message,
      ...options,
    });
  }, [addNotification]);

  const info = useCallback((message, options = {}) => {
    return addNotification({
      type: 'info',
      message,
      ...options,
    });
  }, [addNotification]);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
    success,
    error,
    warning,
    info,
  };
};

// Хук для управления локальным хранилищем
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue];
};

// Хук для получения товаров
export const useProducts = (params = {}) => {
  return useQuery(
    ['products', params],
    () => productsAPI.getProducts(params),
    {
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 минут
    }
  );
};

// Хук для получения товара по ID
export const useProduct = (productId) => {
  return useQuery(
    ['product', productId],
    () => productsAPI.getProduct(productId),
    {
      enabled: !!productId,
      staleTime: 10 * 60 * 1000, // 10 минут
    }
  );
};

// Хук для поиска товаров
export const useProductSearch = (query, filters = {}) => {
  return useQuery(
    ['productSearch', query, filters],
    () => productsAPI.searchProducts(query, filters),
    {
      enabled: !!query,
      keepPreviousData: true,
      staleTime: 2 * 60 * 1000, // 2 минуты
    }
  );
};

// Хук для создания товара
export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (productData) => productsAPI.createProduct(productData),
    {
      onSuccess: () => {
        // Инвалидируем кэш товаров
        queryClient.invalidateQueries('products');
      },
      onError: (error) => {
        console.error('Ошибка создания товара:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для обновления товара
export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    ({ productId, productData }) => productsAPI.updateProduct(productId, productData),
    {
      onSuccess: (data, variables) => {
        // Обновляем кэш товара
        queryClient.setQueryData(['product', variables.productId], data);
        queryClient.invalidateQueries('products');
      },
      onError: (error) => {
        console.error('Ошибка обновления товара:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для удаления товара
export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (productId) => productsAPI.deleteProduct(productId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('products');
      },
      onError: (error) => {
        console.error('Ошибка удаления товара:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для получения категорий
export const useCategories = () => {
  return useQuery(
    'categories',
    () => categoriesAPI.getCategories(),
    {
      staleTime: 30 * 60 * 1000, // 30 минут
    }
  );
};

// Хук для получения бронирований
export const useBookings = (params = {}) => {
  return useQuery(
    ['bookings', params],
    () => bookingsAPI.getBookings(params),
    {
      staleTime: 2 * 60 * 1000, // 2 минуты
    }
  );
};

// Хук для получения бронирования по ID
export const useBooking = (bookingId) => {
  return useQuery(
    ['booking', bookingId],
    () => bookingsAPI.getBooking(bookingId),
    {
      enabled: !!bookingId,
      staleTime: 1 * 60 * 1000, // 1 минута
    }
  );
};

// Хук для создания бронирования
export const useCreateBooking = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (bookingData) => bookingsAPI.createBooking(bookingData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('bookings');
      },
      onError: (error) => {
        console.error('Ошибка создания бронирования:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для обновления статуса бронирования
export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    ({ bookingId, status }) => bookingsAPI.updateBookingStatus(bookingId, status),
    {
      onSuccess: (data, variables) => {
        queryClient.setQueryData(['booking', variables.bookingId], data);
        queryClient.invalidateQueries('bookings');
      },
      onError: (error) => {
        console.error('Ошибка обновления статуса:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для получения сообщений
export const useMessages = (bookingId) => {
  return useQuery(
    ['messages', bookingId],
    () => messagesAPI.getMessages(bookingId),
    {
      enabled: !!bookingId,
      staleTime: 30 * 1000, // 30 секунд
      refetchInterval: 30 * 1000, // Обновление каждые 30 секунд
    }
  );
};

// Хук для отправки сообщения
export const useSendMessage = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (messageData) => messagesAPI.sendMessage(messageData),
    {
      onSuccess: (data, variables) => {
        // Обновляем кэш сообщений
        queryClient.invalidateQueries(['messages', variables.booking_id]);
      },
      onError: (error) => {
        console.error('Ошибка отправки сообщения:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для получения отзывов
export const useReviews = (params = {}) => {
  return useQuery(
    ['reviews', params],
    () => reviewsAPI.getReviews(params),
    {
      staleTime: 5 * 60 * 1000, // 5 минут
    }
  );
};

// Хук для создания отзыва
export const useCreateReview = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (reviewData) => reviewsAPI.createReview(reviewData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('reviews');
      },
      onError: (error) => {
        console.error('Ошибка создания отзыва:', apiUtils.handleError(error));
      },
    }
  );
};

// Хук для загрузки изображений
export const useUploadImages = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    ({ productId, files }) => productsAPI.uploadImages(productId, files),
    {
      onSuccess: (data, variables) => {
        // Обновляем кэш товара
        queryClient.invalidateQueries(['product', variables.productId]);
      },
      onError: (error) => {
        console.error('Ошибка загрузки изображений:', apiUtils.handleError(error));
      },
    }
  );
}; 