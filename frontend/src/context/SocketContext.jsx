import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';
import { getMemoryToken } from '../services/api';
import * as notificationService from '../services/notificationService';

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const result = await notificationService.listNotifications({ limit: 15 });
      setNotifications(result.notifications || []);
      setUnreadCount(result.unreadCount || 0);
    } catch (_err) {
      // Handled gracefully when offline or session ends
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      setConnected(false);
      setNotifications([]);
      setUnreadCount(0);
      return undefined;
    }

    fetchNotifications();

    const socketUrl = import.meta.env.VITE_SOCKET_URL || undefined;
    const token = getMemoryToken();

    const socket = io(socketUrl, {
      withCredentials: true,
      auth: token ? { token } : {},
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('notification:new', (notification) => {
      setNotifications((prev) => [notification, ...prev].slice(0, 20));
      setUnreadCount((prev) => prev + 1);

      const toastId = `${notification._id || Date.now()}-${Math.random()}`;
      setToasts((prev) => [
        ...prev,
        {
          id: toastId,
          title: notification.title,
          message: notification.message,
        },
      ]);

      setTimeout(() => {
        removeToast(toastId);
      }, 5000);
    });

    return () => {
      socket.disconnect();
      setConnected(false);
    };
  }, [isAuthenticated, user?._id, fetchNotifications, removeToast]);

  const markRead = useCallback(async (id) => {
    const updated = await notificationService.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? updated : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
    return updated;
  }, []);

  const markAllRead = useCallback(async () => {
    await notificationService.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }, []);

  const value = useMemo(
    () => ({
      connected,
      notifications,
      unreadCount,
      toasts,
      removeToast,
      fetchNotifications,
      markRead,
      markAllRead,
    }),
    [connected, notifications, unreadCount, toasts, removeToast, fetchNotifications, markRead, markAllRead]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};
