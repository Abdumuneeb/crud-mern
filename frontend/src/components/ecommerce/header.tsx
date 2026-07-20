"use client";

import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import ChatBubbleOutlineRounded from "@mui/icons-material/ChatBubbleOutlineRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import ShoppingBagRounded from "@mui/icons-material/ShoppingBagRounded";
import ShoppingCartRounded from "@mui/icons-material/ShoppingCartRounded";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import AuthDialog from "./auth-dialog";
import NotificationSoundMenu from "./notification-sound-menu";

export default function Header() {
  const { data: session } = useSession();
  const [authOpen, setAuthOpen] = useState(false);
  const token = session?.accessToken;

  const { data: cart } = useQuery({
    queryKey: ["cart", token],
    queryFn: () => api.cart(token!),
    enabled: Boolean(token),
  });
  const { data: wishlist } = useQuery({
    queryKey: ["wishlist", token],
    queryFn: () => api.wishlist(token!),
    enabled: Boolean(token),
  });
  const { data: unread } = useQuery({
    queryKey: ["chat-unread", token],
    queryFn: () => api.chatUnreadCount(token!),
    enabled: Boolean(token),
    refetchInterval: 30000,
  });

  const cartCount = cart?.data?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const wishlistCount = wishlist?.data?.products?.length ?? 0;
  const unreadCount = unread?.data?.unreadCount ?? 0;

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: "rgba(248, 250, 248, 0.86)",
          color: "text.primary",
          borderBottom: "1px solid rgba(15, 118, 110, 0.12)",
          backdropFilter: "blur(18px)",
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: 76, gap: 2 }}>
            <Button
              component={Link}
              href="/"
              color="inherit"
              sx={{ gap: 1.2, px: 0.5, "&:hover": { bgcolor: "transparent" } }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 2,
                  color: "white",
                  bgcolor: "primary.main",
                }}
              >
                <ShoppingBagRounded />
              </Box>
              <Box sx={{ textAlign: "left" }}>
                <Typography sx={{ fontWeight: 900, lineHeight: 1 }}>LuxeCart</Typography>
                <Typography sx={{ fontSize: 12, color: "text.secondary" }}>Premium market</Typography>
              </Box>
            </Button>

            <Stack
              component="nav"
              direction="row"
              spacing={0.5}
              sx={{ ml: "auto", display: { xs: "none", md: "flex" } }}
            >
              <Button component={Link} href="/#categories" color="inherit">
                Categories
              </Button>
              <Button component={Link} href="/products/all" color="inherit">
                Products
              </Button>
              <Button component={Link} href="/#sale" color="inherit">
                Sale
              </Button>
              <Button component={Link} href="/#testimonials" color="inherit">
                Reviews
              </Button>
              <Button component={Link} href="/orders" color="inherit">
                Orders
              </Button>
              <Button component={Link} href="/chat" color="inherit">
                Chat
              </Button>
            </Stack>

            <Stack direction="row" spacing={0.5} sx={{ ml: { xs: "auto", md: 1 } }}>
              <IconButton aria-label="Search products">
                <SearchRounded />
              </IconButton>
              <IconButton component={Link} href="/wishlist" aria-label="Wishlist" sx={{ display: { xs: "none", sm: "inline-flex" } }}>
                <Badge badgeContent={wishlistCount} color="secondary">
                  <FavoriteBorderRounded />
                </Badge>
              </IconButton>
              <IconButton component={Link} href="/checkout" aria-label="Cart">
                <Badge badgeContent={cartCount} color="secondary">
                  <ShoppingCartRounded />
                </Badge>
              </IconButton>
              <IconButton component={Link} href="/orders" aria-label="Order history">
                <ReceiptLongRounded />
              </IconButton>
              <IconButton component={Link} href="/chat" aria-label="Messages">
                <Badge badgeContent={unreadCount} color="secondary">
                  <ChatBubbleOutlineRounded />
                </Badge>
              </IconButton>
              {token && <NotificationSoundMenu />}
            </Stack>

            {session?.user ? (
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: "primary.dark", fontSize: 14 }}>
                  {session.user.name?.slice(0, 1) ?? "U"}
                </Avatar>
                <IconButton aria-label="Sign out" onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogoutRounded />
                </IconButton>
              </Stack>
            ) : (
              <Button variant="contained" onClick={() => setAuthOpen(true)} sx={{ display: { xs: "none", sm: "inline-flex" } }}>
                Sign in
              </Button>
            )}

            <IconButton aria-label="Menu" sx={{ display: { md: "none" } }}>
              <MenuRounded />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
