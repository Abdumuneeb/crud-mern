"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useNotificationSound } from "./ecommerce/use-notification-sound";

type NotificationSoundControls = ReturnType<typeof useNotificationSound>;

const NotificationSoundContext = createContext<NotificationSoundControls | null>(null);

export function NotificationSoundProvider({ children }: { children: ReactNode }) {
  const controls = useNotificationSound();

  return (
    <NotificationSoundContext.Provider value={controls}>
      {children}
    </NotificationSoundContext.Provider>
  );
}

export function useNotificationSoundControls() {
  const controls = useContext(NotificationSoundContext);
  if (!controls) {
    throw new Error("useNotificationSoundControls must be used inside its provider");
  }
  return controls;
}
