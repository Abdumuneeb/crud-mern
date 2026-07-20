"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import ChatNotificationListener from "./chat-notification-listener";
import { NotificationSoundProvider } from "./notification-sound-context";
import AdminSessionRedirect from "./admin-session-redirect";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#0f766e", dark: "#115e59", contrastText: "#ffffff" },
    secondary: { main: "#f59e0b", dark: "#d97706", contrastText: "#111827" },
    background: { default: "#f8faf8", paper: "#ffffff" },
    text: { primary: "#10201d", secondary: "#5f6f6a" },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "var(--font-geist-sans), Arial, sans-serif",
    h1: { fontWeight: 800, letterSpacing: 0 },
    h2: { fontWeight: 750, letterSpacing: 0 },
    h3: { fontWeight: 700, letterSpacing: 0 },
    button: { textTransform: "none", fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, boxShadow: "none" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
  },
});

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 3,
            retry: 1,
          },
        },
      }),
  );

  return (
    <AppRouterCacheProvider>
      <SessionProvider>
        <AdminSessionRedirect />
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <NotificationSoundProvider>
              <ChatNotificationListener />
              {children}
            </NotificationSoundProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SessionProvider>
    </AppRouterCacheProvider>
  );
}
