import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Notification } from "../types/notification.ts";

interface NotificationState {
  items: Notification[];
  total: number;
}

const initialState: NotificationState = {
  items: [],
  total: 0,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications: (
      state,
      action: PayloadAction<{ items: Notification[]; total: number }>,
    ) => {
      state.items = action.payload.items;
      state.total = action.payload.total;
    },
    addNotification: (state, action: PayloadAction<Notification>) => {
      const exists = state.items.some((item) => {
        item.notification_id === action.payload.notification_id;
      });
      if (!exists) {
        state.items.unshift(action.payload);
        state.total += 1;
        console.log("not exists items :" + state.total);
      }
    },
    markNotificationRead: (state, action: PayloadAction<number>) => {
      const item = state.items.find(
        (n) => n.notification_id === action.payload,
      );
      if (item) {
        item.is_read = true;
        state.total = Math.max(0, state.total - 1);
      }
    },
  },
});

export const { setNotifications, addNotification, markNotificationRead } =
  notificationSlice.actions;
export default notificationSlice.reducer;
