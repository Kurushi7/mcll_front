import { useCallback, useEffect, useState } from "react";
import { Notification, UpdateNotification } from "../../types/notification.ts";
import { fetchEventSource } from "@microsoft/fetch-event-source";

const API_URL = import.meta.env.VITE_REACT_APP_GOLANG_URL;

export function useNotifications(token) {
  const [notifications, setNotifications] = useState<Notification[]>();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    fetch(`API_URL/notifications`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        const list: Notification[] = Array.isArray(resData.data)
          ? resData.data
          : resData?.data || [];
        setNotifications(list);
        setUnreadCount(list.filter((n) => !n.is_read).length);
      })
      .catch((err) => {
        if (err.name === "AbortError") {
          console.error("Failed to load notifications:", err);
        }
      });

    fetchEventSource(`${API_URL}/notifications/stream`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
      openWhenHidden: true,

      async onopen(response) {
        if (response.ok) return;
        if (response.status === 401 || response.status === 403) {
          throw new Error("Unauthorized");
        }
      },

      onmessage(event) {
        if (!event.data) return;

        const incoming = JSON.parse(event.data);

        setNotifications((prev) => {
          if (!prev) return [];
          if (prev.some((n) => n.notification_id === incoming.id)) return prev;
          return [incoming, ...prev];
        });
        setUnreadCount((prev) => prev + 1);
      },

      onerror(err) {
        if (err.message === "Unauthorized") {
          throw err;
        }
      },
    });

    return () => controller.abort();
  }, [token]);

  const markAsRead = useCallback(
    async (id: number) => {
      setNotifications((prev) => {
        if (!prev) return [];
        prev.map((n) =>
          n.notification_id === id ? { ...n, is_read: true } : n,
        );
      });
      setUnreadCount((prev) => Math.max(0, prev - 1));

      try {
        const res = await fetch(`${API_URL}/notifications/${id}/read`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error("Failed to update status");
      } catch (err) {
        console.error("Failed to mark notification as read:", err);
      }
    },
    [token],
  );

  return { notifications, unreadCount, markAsRead };
}
