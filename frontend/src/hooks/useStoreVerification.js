import { useState, useEffect } from 'react';

const VERIFICATION_REMINDER_KEY = 'store_verification_reminder';
const REMINDER_DELAY_DAYS = 3; // Напоминать каждые 3 дня

export const useStoreVerification = (user) => {
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [hasShownReminder, setHasShownReminder] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'seller') {
      return;
    }

    // Проверяем, нужно ли показать модальное окно верификации
    const shouldShowVerification = () => {
      // Если магазин уже верифицирован, не показываем
      if (user.store_verified) {
        return false;
      }

      // Проверяем, когда в последний раз показывали напоминание
      const lastReminder = localStorage.getItem(VERIFICATION_REMINDER_KEY);
      
      if (!lastReminder) {
        // Первый раз - показываем сразу
        return true;
      }

      const lastReminderDate = new Date(lastReminder);
      const now = new Date();
      const daysSinceLastReminder = (now - lastReminderDate) / (1000 * 60 * 60 * 24);

      // Показываем, если прошло больше дней, чем указано в задержке
      return daysSinceLastReminder >= REMINDER_DELAY_DAYS;
    };

    if (shouldShowVerification()) {
      setShowVerificationModal(true);
      setHasShownReminder(true);
    }
  }, [user]);

  const handleCloseModal = () => {
    setShowVerificationModal(false);
  };

  const handleSkipReminder = () => {
    // Сохраняем время, когда показали напоминание
    localStorage.setItem(VERIFICATION_REMINDER_KEY, new Date().toISOString());
    setShowVerificationModal(false);
  };

  const resetReminder = () => {
    // Сбрасываем напоминание (например, после успешной верификации)
    localStorage.removeItem(VERIFICATION_REMINDER_KEY);
    setHasShownReminder(false);
  };

  return {
    showVerificationModal,
    hasShownReminder,
    handleCloseModal,
    handleSkipReminder,
    resetReminder,
    shouldShowVerification: user?.role === 'seller' && !user?.store_verified
  };
};
