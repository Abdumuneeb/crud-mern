"use client";

import AddShoppingCartRounded from "@mui/icons-material/AddShoppingCartRounded";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import LocalShippingRounded from "@mui/icons-material/LocalShippingRounded";
import VerifiedRounded from "@mui/icons-material/VerifiedRounded";
import { Box, Button, Chip, Container, Grid, Paper, Rating, Stack, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";
import { currency, fallbackProducts, getCategoryName, getCategorySlug } from "@/lib/catalog";
import AuthDialog from "./auth-dialog";
import Footer from "./footer";
import Header from "./header";
import ProductCard from "./product-card";
import SectionHeading from "./section-heading";

export default function ProductDetailPage({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const { data: productRes } = useQuery({
    queryKey: ["product", productId],
    queryFn: async () => {
      try {
        return await api.product(productId);
      } catch {
        return { data: fallbackProducts.find((product) => product._id === productId) ?? fallbackProducts[0] };
      }
    },
  });
  const product = productRes?.data ?? fallbackProducts[0];
  const related = fallbackProducts.filter((item) => item._id !== product._id).slice(0, 3);

  const addMutation = useMutation({
    mutationFn: () => api.addToCart(session!.accessToken!, product._id, 1),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 7 } }}>
        <Button component={Link} href={`/products/${getCategorySlug(product)}`} startIcon={<ArrowBackRounded />} sx={{ mb: 3 }}>
          Back to collection
        </Button>
        <Grid container spacing={4} sx={{ alignItems: "stretch" }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ overflow: "hidden", height: "100%" }}>
              <Box component="img" src={product.image || "/window.svg"} alt={product.name} sx={{ width: "100%", height: { xs: 420, md: "100%" }, minHeight: { md: 620 }, objectFit: "cover" }} />
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: { xs: 3, md: 5 }, height: "100%" }}>
              <Stack spacing={2.2}>
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                  <Chip label={getCategoryName(product)} color="primary" />
                  <Chip label={product.stock > 0 ? "In stock" : "Sold out"} variant="outlined" />
                </Stack>
                <Typography variant="h1" sx={{ fontSize: { xs: 38, md: 56 }, lineHeight: 1 }}>
                  {product.name}
                </Typography>
                <Typography sx={{ color: "text.secondary", fontSize: 18, lineHeight: 1.8 }}>
                  {product.description}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <Rating value={4.8} precision={0.1} readOnly />
                  <Typography sx={{ color: "text.secondary" }}>4.8 average rating</Typography>
                </Stack>
                <Typography sx={{ color: "primary.dark", fontWeight: 950, fontSize: 34 }}>
                  {currency.format(product.price)}
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <Button
                    size="large"
                    variant="contained"
                    startIcon={<AddShoppingCartRounded />}
                    disabled={addMutation.isPending || product.stock < 1}
                    onClick={() => {
                      if (!session?.accessToken) {
                        setAuthOpen(true);
                        return;
                      }
                      addMutation.mutate();
                    }}
                  >
                    Add to Cart
                  </Button>
                  <Button component={Link} href="/checkout" size="large" variant="outlined">
                    Go to Checkout
                  </Button>
                </Stack>
                <Grid container spacing={2} sx={{ pt: 2 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <LocalShippingRounded sx={{ color: "primary.main" }} />
                      <Typography sx={{ fontWeight: 900, mt: 1 }}>Fast shipping</Typography>
                      <Typography sx={{ color: "text.secondary", fontSize: 14 }}>Tracked dispatch on confirmed orders.</Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <VerifiedRounded sx={{ color: "primary.main" }} />
                      <Typography sx={{ fontWeight: 900, mt: 1 }}>Quality checked</Typography>
                      <Typography sx={{ color: "text.secondary", fontSize: 14 }}>Premium selection with clean product data.</Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Stack>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ py: { xs: 6, md: 8 } }}>
          <SectionHeading eyebrow="You may also like" title="Keep exploring the collection." text="Reusable cards make the experience consistent across landing, listings, and detail pages." />
          <Grid container spacing={3} sx={{ mt: 4 }}>
            {related.map((item, index) => (
              <Grid key={item._id} size={{ xs: 12, sm: 6, lg: 4 }}>
                <ProductCard product={item} index={index} />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
      <Footer />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
}
