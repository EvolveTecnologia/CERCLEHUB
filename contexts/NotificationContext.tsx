import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useLanguage } from './LanguageContext';

export type NotificationCategory = 'course' | 'live' | 'payment' | 'academic' | 'system';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  titleFr: string;
  titleEn: string;
  bodyFr: string;
  bodyEn: string;
  timestamp: string;
  read: boolean;
}

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  pushPermission: NotificationPermission | 'unsupported';
  isPushEnabled: boolean;
  requestPushPermission: () => Promise<boolean>;
  sendNotification: (params: {
    category: NotificationCategory;
    titleFr: string;
    titleEn: string;
    bodyFr: string;
    bodyEn: string;
  }) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
  activeToast: AppNotification | null;
  dismissToast: () => void;
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-course-1',
    category: 'course',
    titleFr: 'Nouveau Cours Débloqué',
    titleEn: 'New Course Unlocked',
    bodyFr: 'Le module avancé « Industrie 4.0 & Outils d\'Automatisation » est désormais disponible dans votre parcours.',
    bodyEn: 'The advanced module "Industry 4.0 & Automation Tools" is now available in your learning trail.',
    timestamp: 'Il y a 15 min',
    read: false,
  },
  {
    id: 'notif-live-1',
    category: 'live',
    titleFr: 'Session Live imminente',
    titleEn: 'Upcoming Live Masterclass',
    bodyFr: 'Direct avec Prof. Anderson Kabamba : Questions & Réponses aujourd\'hui à 18h30 (Heure de Kinshasa).',
    bodyEn: 'Live session with Prof. Anderson Kabamba: Q&A today at 18:30 (Kinshasa Time).',
    timestamp: 'Il y a 1 h',
    read: false,
  },
  {
    id: 'notif-pay-1',
    category: 'payment',
    titleFr: 'Paiement Confirmé',
    titleEn: 'Payment Confirmed',
    bodyFr: 'Votre renouvellement Abonnement Professionnel (29,00 USD) via M-Pesa a été validé avec succès.',
    bodyEn: 'Your Professional Subscription renewal (29.00 USD) via M-Pesa has been successfully confirmed.',
    timestamp: 'Aujourd\'hui, 08:15',
    read: true,
  },
  {
    id: 'notif-acad-1',
    category: 'academic',
    titleFr: 'Résultat Académique Publié',
    titleEn: 'Academic Grade Published',
    bodyFr: 'Félicitations ! Vous avez obtenu 9.5/10 à l\'Étude de Cas Pratique d\'Entreprise.',
    bodyEn: 'Congratulations! You scored 9.5/10 on your Practical Business Case Study.',
    timestamp: 'Hier',
    read: true,
  },
];

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  unreadCount: 0,
  pushPermission: 'default',
  isPushEnabled: false,
  requestPushPermission: async () => false,
  sendNotification: () => {},
  markAsRead: () => {},
  markAllAsRead: () => {},
  clearNotifications: () => {},
  activeToast: null,
  dismissToast: () => {},
});

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { language } = useLanguage();

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('cerclehub_notifications');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fallback
      }
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('cerclehub_notifications', JSON.stringify(notifications));
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications]);

  const showNativePush = useCallback(async (title: string, body: string, tag: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/favicon-32x32.png',
            tag,
            renotify: true,
          } as NotificationOptions);
          return;
        }
      }
      new Notification(title, {
        body,
        icon: '/pwa-192x192.png',
        tag,
      });
    } catch {
      // Silent fallback if browser environment restricts notifications in iframe
    }
  }, []);

  const requestPushPermission = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushPermission('unsupported');
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPushPermission(result);
      if (result === 'granted') {
        const title = language === 'en' ? 'Push Notifications Active' : 'Notifications Push Activées';
        const body =
          language === 'en'
            ? 'You will receive real-time alerts for course releases, live classes, payments, and academic updates.'
            : 'Vous recevrez en temps réel les alertes de nouveaux cours, Lives, paiements et suivi académique.';
        await showNativePush(title, body, 'cerclehub-push-enabled');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [language, showNativePush]);

  const sendNotification = useCallback(
    (params: {
      category: NotificationCategory;
      titleFr: string;
      titleEn: string;
      bodyFr: string;
      bodyEn: string;
    }) => {
      const newNotif: AppNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: params.category,
        titleFr: params.titleFr,
        titleEn: params.titleEn,
        bodyFr: params.bodyFr,
        bodyEn: params.bodyEn,
        timestamp: language === 'en' ? 'Just now' : 'À l\'instant',
        read: false,
      };

      setNotifications((prev) => [newNotif, ...prev].slice(0, 30));
      setActiveToast(newNotif);

      const title = language === 'en' ? params.titleEn : params.titleFr;
      const body = language === 'en' ? params.bodyEn : params.bodyFr;
      showNativePush(title, body, newNotif.id);
    },
    [language, showNativePush]
  );

  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(() => setActiveToast(null), 5000);
    return () => clearTimeout(timer);
  }, [activeToast]);

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        pushPermission,
        isPushEnabled: pushPermission === 'granted',
        requestPushPermission,
        sendNotification,
        markAsRead,
        markAllAsRead,
        clearNotifications,
        activeToast,
        dismissToast: () => setActiveToast(null),
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
