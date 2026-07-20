"use client";

import NotificationsActiveRounded from "@mui/icons-material/NotificationsActiveRounded";
import { Alert, Button, Snackbar } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { io } from "socket.io-client";
import { api } from "@/lib/api";
import { useNotificationSoundControls } from "./notification-sound-context";

const socketUrl = api.baseUrl.replace(/\/api\/?$/, "");

export default function ChatNotificationListener() {
  const { data: session } = useSession();
  const token = session?.accessToken;
  const queryClient = useQueryClient();
  const { enable, isEnabled, isSupported, play } = useNotificationSoundControls();

  useEffect(() => {
    if (!token) return;

    const socket = io(socketUrl, {
      auth: { token },
      transports: ["websocket"],
    });

    socket.on("notification:new", () => {
      play();
      queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [play, queryClient, token]);

  return (
    <Snackbar
      open={Boolean(token) && isSupported && !isEnabled}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
    >
      <Alert
        icon={<NotificationsActiveRounded />}
        severity="info"
        variant="filled"
        action={
          <Button color="inherit" size="small" onClick={() => void enable(true)}>
            Enable sound
          </Button>
        }
        sx={{ alignItems: "center", boxShadow: 4 }}
      >
        Turn on chat notification sounds.
      </Alert>
    </Snackbar>
  );
}
