"use client";

import AddShoppingCartRounded from "@mui/icons-material/AddShoppingCartRounded";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import LocalShippingRounded from "@mui/icons-material/LocalShippingRounded";
import RateReviewRounded from "@mui/icons-material/RateReviewRounded";
import VerifiedRounded from "@mui/icons-material/VerifiedRounded";
import { Alert, Box, Button, Chip, CircularProgress, Container, Grid, Paper, Rating, Stack, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { api, isMongoObjectId } from "@/lib/api";
import { currency, fallbackProducts, getCategoryName, getCategorySlug } from "@/lib/catalog";
import type { Review } from "@/lib/types";
import AuthDialog from "./auth-dialog";
import Footer from "./footer";
import Header from "./header";
import ProductCard from "./product-card";
import SectionHeading from "./section-heading";

function reviewerName(review: Review) {
  return typeof review.user_id === "string" ? "Verified customer" : review.user_id.name;
}

function reviewDate(date: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export default function ProductDetailPage({ productId }: { productId: string }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const token = session?.accessToken;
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

  const reviewsProductId = product._id;
  const canLoadReviews = isMongoObjectId(reviewsProductId);
  const reviewsQuery = useQuery({
    queryKey: ["product-reviews", reviewsProductId],
    queryFn: () => api.productReviews(reviewsProductId),
    enabled: canLoadReviews,
    refetchInterval: 10000,
  });
  const reviewData = reviewsQuery.data?.data;
  const reviews = reviewData?.reviews ?? [];
  const averageRating = reviewData?.averageRating ?? 0;
  const totalReviews = reviewData?.totalReviews ?? 0;
  const canUseWishlist = isMongoObjectId(product._id);

  const { data: wishlistRes } = useQuery({
    queryKey: ["wishlist", token],
    queryFn: () => api.wishlist(token!),
    enabled: Boolean(token),
  });
  const isWishlisted =
    wishlistRes?.data?.products?.some((item) => {
      const id = typeof item === "string" ? item : item._id;
      return id === product._id;
    }) ?? false;

  const addMutation = useMutation({
    mutationFn: () => api.addToCart(session!.accessToken!, product._id, 1),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const wishlistMutation = useMutation({
    mutationFn: () => api.toggleWishlist(token!, product._id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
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
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                  <Rating value={averageRating} precision={0.1} readOnly />
                  <Typography sx={{ color: "text.secondary" }}>
                    {totalReviews ? `${averageRating.toFixed(1)} average from ${totalReviews} review${totalReviews === 1 ? "" : "s"}` : "No reviews yet"}
                  </Typography>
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
                  <Button
                    size="large"
                    variant="outlined"
                    color={isWishlisted ? "error" : "primary"}
                    startIcon={isWishlisted ? <FavoriteRounded /> : <FavoriteBorderRounded />}
                    disabled={wishlistMutation.isPending || !canUseWishlist}
                    onClick={() => {
                      if (!token) {
                        setAuthOpen(true);
                        return;
                      }
                      wishlistMutation.mutate();
                    }}
                  >
                    {isWishlisted ? "Saved" : "Wishlist"}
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
          <SectionHeading
            eyebrow="Customer reviews"
            title="Real feedback from recent orders."
            text="Reviews update from the live store API, so new customer feedback appears here after submission."
          />
          {reviewsQuery.isLoading && (
            <Paper sx={{ mt: 4, p: 4, display: "grid", placeItems: "center", minHeight: 180 }}>
              <Stack spacing={1.5} sx={{ alignItems: "center" }}>
                <CircularProgress />
                <Typography sx={{ color: "text.secondary" }}>Loading reviews</Typography>
              </Stack>
            </Paper>
          )}
          {reviewsQuery.error && (
            <Alert severity="error" sx={{ mt: 4 }}>
              Unable to load reviews: {reviewsQuery.error.message}
            </Alert>
          )}
          {!reviewsQuery.isLoading && !reviewsQuery.error && !reviews.length && (
            <Paper sx={{ mt: 4, p: { xs: 3, md: 4 }, textAlign: "center" }}>
              <RateReviewRounded sx={{ color: "primary.main", fontSize: 42, mb: 1 }} />
              <Typography variant="h5">No reviews yet</Typography>
              <Typography sx={{ mt: 1, color: "text.secondary" }}>
                Delivered-order reviews for this product will appear here as soon as customers submit them.
              </Typography>
            </Paper>
          )}
          {Boolean(reviews.length) && (
            <Grid container spacing={2.5} sx={{ mt: 4 }}>
              {reviews.map((review) => (
                <Grid key={review._id} size={{ xs: 12, md: 6, lg: 4 }}>
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2.5,
                      height: "100%",
                      borderColor: "rgba(15,118,110,.14)",
                      bgcolor: "white",
                    }}
                  >
                    <Stack spacing={1.4}>
                      <Stack direction="row" spacing={1.2} sx={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                        <Box>
                          <Typography sx={{ fontWeight: 900 }}>{reviewerName(review)}</Typography>
                          <Typography sx={{ color: "text.secondary", fontSize: 13 }}>{reviewDate(review.createdAt)}</Typography>
                        </Box>
                        <Chip size="small" label="Verified" color="primary" variant="outlined" />
                      </Stack>
                      <Rating value={review.rating} readOnly size="small" />
                      <Typography sx={{ color: "text.secondary", lineHeight: 1.7 }}>
                        {review.comment}
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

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
