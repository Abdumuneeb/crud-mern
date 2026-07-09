"use client";

import AddShoppingCartRounded from "@mui/icons-material/AddShoppingCartRounded";
import DeleteRounded from "@mui/icons-material/DeleteRounded";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import { Alert, Box, Button, CircularProgress, Container, Grid, IconButton, Paper, Stack, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { api, productFromWishlist } from "@/lib/api";
import { currency } from "@/lib/catalog";
import AuthDialog from "./auth-dialog";
import Footer from "./footer";
import Header from "./header";

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);

  const wishlistQuery = useQuery({
    queryKey: ["wishlist", token],
    queryFn: () => api.wishlist(token!),
    enabled: Boolean(token),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => api.removeFromWishlist(token!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const clearMutation = useMutation({
    mutationFn: () => api.clearWishlist(token!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const addToCartMutation = useMutation({
    mutationFn: (productId: string) => api.addToCart(token!, productId, 1),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const products = wishlistQuery.data?.data?.products?.map(productFromWishlist).filter((product) => product !== null) ?? [];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 7 } }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 4, justifyContent: "space-between" }}>
          <Box>
            <Stack direction="row" spacing={1.2} sx={{ alignItems: "center", color: "primary.main", mb: 1 }}>
              <FavoriteRounded />
              <Typography sx={{ fontWeight: 900, textTransform: "uppercase", letterSpacing: 1.2, fontSize: 13 }}>
                Wishlist
              </Typography>
            </Stack>
            <Typography variant="h1" sx={{ fontSize: { xs: 38, md: 56 }, lineHeight: 1 }}>
              Your saved products.
            </Typography>
            <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 18, maxWidth: 720 }}>
              Keep favorite products in one place and move them to cart when you are ready.
            </Typography>
          </Box>
          {Boolean(products.length) && (
            <Button
              color="error"
              variant="outlined"
              startIcon={<DeleteRounded />}
              disabled={clearMutation.isPending}
              onClick={() => clearMutation.mutate()}
              sx={{ alignSelf: { md: "center" } }}
            >
              Clear wishlist
            </Button>
          )}
        </Stack>

        {removeMutation.error && <Alert severity="error" sx={{ mb: 3 }}>{removeMutation.error.message}</Alert>}
        {clearMutation.error && <Alert severity="error" sx={{ mb: 3 }}>{clearMutation.error.message}</Alert>}
        {addToCartMutation.error && <Alert severity="error" sx={{ mb: 3 }}>{addToCartMutation.error.message}</Alert>}

        {status === "loading" && (
          <Paper sx={{ minHeight: 320, display: "grid", placeItems: "center" }}>
            <Stack spacing={2} sx={{ alignItems: "center" }}>
              <CircularProgress />
              <Typography sx={{ color: "text.secondary" }}>Loading your account</Typography>
            </Stack>
          </Paper>
        )}

        {status !== "loading" && !token && (
          <Paper sx={{ minHeight: 360, display: "grid", placeItems: "center", p: 4, textAlign: "center" }}>
            <Box sx={{ maxWidth: 460 }}>
              <Box sx={{ width: 64, height: 64, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#e3f4ef", color: "primary.dark", mx: "auto", mb: 2 }}>
                <LockRounded fontSize="large" />
              </Box>
              <Typography variant="h4">Sign in to view your wishlist</Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.8 }}>
                Wishlist products are saved to your account so they stay available across visits.
              </Typography>
              <Button variant="contained" sx={{ mt: 3 }} onClick={() => setAuthOpen(true)}>
                Sign in
              </Button>
            </Box>
          </Paper>
        )}

        {token && wishlistQuery.isLoading && (
          <Paper sx={{ minHeight: 320, display: "grid", placeItems: "center" }}>
            <Stack spacing={2} sx={{ alignItems: "center" }}>
              <CircularProgress />
              <Typography sx={{ color: "text.secondary" }}>Fetching your wishlist</Typography>
            </Stack>
          </Paper>
        )}

        {token && wishlistQuery.error && (
          <Alert severity="error">Unable to load wishlist: {wishlistQuery.error.message}</Alert>
        )}

        {token && !wishlistQuery.isLoading && !products.length && !wishlistQuery.error && (
          <Paper sx={{ minHeight: 360, display: "grid", placeItems: "center", p: 4, textAlign: "center" }}>
            <Box sx={{ maxWidth: 480 }}>
              <Box sx={{ width: 64, height: 64, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#e3f4ef", color: "primary.dark", mx: "auto", mb: 2 }}>
                <FavoriteRounded fontSize="large" />
              </Box>
              <Typography variant="h4">No saved products yet</Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.8 }}>
                Tap the heart on any product to save it here.
              </Typography>
              <Button component={Link} href="/products/all" variant="contained" sx={{ mt: 3 }}>
                Browse products
              </Button>
            </Box>
          </Paper>
        )}

        {Boolean(products.length) && (
          <Grid container spacing={2.5}>
            {products.map((product) => (
              <Grid key={product._id} size={{ xs: 12, md: 6 }}>
                <Paper sx={{ p: 2.3, height: "100%" }}>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
                    <Box component="img" src={product.image || "/window.svg"} alt={product.name} sx={{ width: { xs: "100%", sm: 118 }, height: 118, objectFit: "cover", borderRadius: 2 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography component={Link} href={`/product/${product._id}`} variant="h6" sx={{ color: "text.primary", textDecoration: "none" }}>
                        {product.name}
                      </Typography>
                      <Typography sx={{ color: "text.secondary", fontSize: 14 }}>{product.brand ?? "LuxeCart Select"}</Typography>
                      <Typography sx={{ color: "primary.dark", fontWeight: 950, fontSize: 22, mt: 0.8 }}>
                        {currency.format(product.price)}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                      <Button
                        variant="contained"
                        startIcon={<AddShoppingCartRounded />}
                        disabled={addToCartMutation.isPending || product.stock < 1}
                        onClick={() => addToCartMutation.mutate(product._id)}
                      >
                        Add
                      </Button>
                      <IconButton
                        color="error"
                        aria-label={`Remove ${product.name} from wishlist`}
                        disabled={removeMutation.isPending}
                        onClick={() => removeMutation.mutate(product._id)}
                      >
                        <DeleteRounded />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
      <Footer />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
}
