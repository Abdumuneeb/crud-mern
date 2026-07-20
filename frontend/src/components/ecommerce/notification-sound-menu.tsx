"use client";

import CheckRounded from "@mui/icons-material/CheckRounded";
import NotificationsActiveRounded from "@mui/icons-material/NotificationsActiveRounded";
import {
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState, type MouseEvent } from "react";
import { useNotificationSoundControls } from "../notification-sound-context";
import { notificationSoundOptions } from "./use-notification-sound";

export default function NotificationSoundMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const { selectedSound, selectSound } = useNotificationSoundControls();
  const selectedLabel = notificationSoundOptions.find(
    (option) => option.id === selectedSound,
  )?.label;

  const handleOpen = (event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget);

  return (
    <>
      <Tooltip title={`Notification sound: ${selectedLabel}`}>
        <IconButton
          aria-label="Choose notification sound"
          aria-controls={anchor ? "notification-sound-menu" : undefined}
          aria-haspopup="menu"
          aria-expanded={anchor ? "true" : undefined}
          onClick={handleOpen}
        >
          <NotificationsActiveRounded />
        </IconButton>
      </Tooltip>
      <Menu
        id="notification-sound-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { width: 320, maxHeight: 560, mt: 1 } } }}
      >
        <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
          <Typography sx={{ fontWeight: 900 }}>Notification sound</Typography>
          <Typography variant="body2" color="text.secondary">
            Choose from {notificationSoundOptions.length} sounds. Selecting one plays a preview.
          </Typography>
        </Box>
        {notificationSoundOptions.map((option) => (
          <MenuItem
            key={option.id}
            selected={option.id === selectedSound}
            onClick={() => selectSound(option.id)}
            sx={{ py: 1.2 }}
          >
            <ListItemIcon>
              {option.id === selectedSound ? <CheckRounded color="primary" /> : null}
            </ListItemIcon>
            <ListItemText primary={option.label} secondary={option.description} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
