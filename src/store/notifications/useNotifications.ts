import { useCallback, useEffect, useState } from "react";
import { Notification } from "../../types/notification.ts";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useDispatch } from "react-redux";
import { addNotification, markNotificationRead } from "../notificationSlice.ts";

const API_URL = import.meta.env.VITE_REACT_APP_GOLANG_URL;

export function useNotifications(token: string) {
  const [notifications, setNotifications] = useState<Notification[]>();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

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
        console.log("SSE incoming:", incoming);
        dispatch(addNotification(incoming));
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
        await fetch(`${API_URL}/notifications/${id}/update`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      } catch (err) {
        console.error("Failed to mark notification as read:", err);
      }
    },
    [token],
  );

  return { notifications, unreadCount, markAsRead };
}
