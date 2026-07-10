"use client";

import AddShoppingCartRounded from "@mui/icons-material/AddShoppingCartRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import FavoriteRounded from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRounded from "@mui/icons-material/FavoriteBorderRounded";
import StarRounded from "@mui/icons-material/StarRounded";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { api, isMongoObjectId } from "@/lib/api";
import { currency, getCategoryName, getCategorySlug } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import AuthDialog from "./auth-dialog";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const token = session?.accessToken;
  const canUseWishlist = isMongoObjectId(product._id);
  const canLoadReviews = isMongoObjectId(product._id);

  const { data: wishlistRes } = useQuery({
    queryKey: ["wishlist", token],
    queryFn: () => api.wishlist(token!),
    enabled: Boolean(token),
  });
  const { data: reviewsRes } = useQuery({
    queryKey: ["product-reviews", product._id],
    queryFn: () => api.productReviews(product._id),
    enabled: canLoadReviews,
    staleTime: 1000 * 60,
  });

  const averageRating = reviewsRes?.data?.averageRating ?? 0;
  const totalReviews = reviewsRes?.data?.totalReviews ?? 0;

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
    <>
      <Card
        component={motion.article}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5, delay: index * 0.04 }}
        sx={{
          height: "100%",
          overflow: "hidden",
          border: "1px solid rgba(15,118,110,0.12)",
          boxShadow: "0 18px 50px rgba(15, 32, 29, 0.08)",
          transition: "transform .25s ease, box-shadow .25s ease",
          "&:hover": {
            transform: "translateY(-6px)",
            boxShadow: "0 24px 70px rgba(15, 32, 29, 0.14)",
          },
        }}
      >
        <Box sx={{ position: "relative", overflow: "hidden" }}>
          <CardMedia
            component="img"
            image={product.image || "/window.svg"}
            alt={product.name}
            sx={{ aspectRatio: "4 / 3", objectFit: "cover", transition: "transform .35s ease" }}
          />
          <Chip
            label={getCategoryName(product)}
            size="small"
            sx={{ position: "absolute", left: 14, top: 14, bgcolor: "rgba(255,255,255,0.92)", fontWeight: 800 }}
          />
          <IconButton
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            disabled={wishlistMutation.isPending || !canUseWishlist}
            onClick={() => {
              if (!token) {
                setAuthOpen(true);
                return;
              }
              wishlistMutation.mutate();
            }}
            sx={{
              position: "absolute",
              right: 14,
              top: 14,
              bgcolor: "rgba(255,255,255,0.92)",
              color: isWishlisted ? "error.main" : "text.secondary",
              "&:hover": { bgcolor: "white" },
            }}
          >
            {isWishlisted ? <FavoriteRounded /> : <FavoriteBorderRounded />}
          </IconButton>
        </Box>
        <CardContent sx={{ p: 2.3 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", gap: 2 }}>
            <Box>
              <Typography component={Link} href={`/product/${product._id}`} variant="h6" sx={{ color: "text.primary", textDecoration: "none" }}>
                {product.name}
              </Typography>
              <Typography sx={{ color: "text.secondary", fontSize: 14 }}>{product.brand ?? "LuxeCart Select"}</Typography>
            </Box>
            <Typography sx={{ color: "primary.dark", fontWeight: 900 }}>
              {currency.format(product.price)}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 1.5, alignItems: "center" }}>
            <Rating
              value={averageRating}
              precision={0.1}
              readOnly
              size="small"
              icon={<StarRounded fontSize="inherit" />}
              emptyIcon={<StarRounded fontSize="inherit" />}
            />
            <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
              {totalReviews
                ? `${averageRating.toFixed(1)} (${totalReviews})`
                : "No reviews"}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Button
              fullWidth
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
              Add
            </Button>
            <Button
              component={Link}
              href={`/product/${product._id}?category=${getCategorySlug(product)}`}
              variant="outlined"
              aria-label={`Open ${product.name}`}
              sx={{ minWidth: 46, px: 0 }}
            >
              <ArrowForwardRounded />
            </Button>
          </Stack>
        </CardContent>
      </Card>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
