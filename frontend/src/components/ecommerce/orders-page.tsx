"use client";

import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import Inventory2Rounded from "@mui/icons-material/Inventory2Rounded";
import LocalShippingRounded from "@mui/icons-material/LocalShippingRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import PendingActionsRounded from "@mui/icons-material/PendingActionsRounded";
import RateReviewRounded from "@mui/icons-material/RateReviewRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  LinearProgress,
  Paper,
  Rating,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import * as Yup from "yup";
import { api } from "@/lib/api";
import { currency } from "@/lib/catalog";
import type { Order, OrderItem } from "@/lib/types";
import AuthDialog from "./auth-dialog";
import Footer from "./footer";
import Header from "./header";

const statusSteps = ["pending", "confirmed", "processing", "shipped", "delivered"];

const reviewSchema = Yup.object({
  rating: Yup.number().min(1, "Select a rating").max(5).required("Select a rating"),
  comment: Yup.string()
    .min(3, "Write at least 3 characters")
    .max(500, "Keep the review under 500 characters")
    .required("Review is required"),
});

function statusConfig(status: string) {
  if (status === "delivered") {
    return { label: "Delivered", color: "#0f766e", bg: "#dcfce7", icon: CheckCircleRounded };
  }
  if (status === "shipped") {
    return { label: "Shipped", color: "#2563eb", bg: "#dbeafe", icon: LocalShippingRounded };
  }
  if (status === "processing" || status === "confirmed") {
    return { label: status === "processing" ? "Processing" : "Confirmed", color: "#7c3aed", bg: "#ede9fe", icon: Inventory2Rounded };
  }
  if (status === "cancelled") {
    return { label: "Cancelled", color: "#be123c", bg: "#ffe4e6", icon: CloseRounded };
  }
  return { label: "Pending", color: "#b45309", bg: "#fef3c7", icon: PendingActionsRounded };
}

function orderProgress(status: string) {
  if (status === "cancelled") return 100;
  const index = statusSteps.indexOf(status);
  if (index < 0) return 18;
  return ((index + 1) / statusSteps.length) * 100;
}

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const [authOpen, setAuthOpen] = useState(false);
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ["orders", token],
    queryFn: () => api.myOrders(token!),
    enabled: Boolean(token),
  });

  const reviewsQuery = useQuery({
    queryKey: ["my-reviews", token],
    queryFn: () => api.myReviews(token!),
    enabled: Boolean(token),
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: string) => api.cancelOrder(token!, orderId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });

  const reviewMutation = useMutation({
    mutationFn: (values: {
      orderId: string;
      productId: string;
      rating: number;
      comment: string;
    }) =>
      api.createReview(token!, {
        order_id: values.orderId,
        product_id: values.productId,
        rating: values.rating,
        comment: values.comment,
      }),
    onSuccess: (_data, values) => {
      queryClient.invalidateQueries({ queryKey: ["my-reviews"] });
      queryClient.invalidateQueries({ queryKey: ["product-reviews", values.productId] });
    },
  });

  const orders = ordersQuery.data?.data ?? [];
  const reviews = reviewsQuery.data?.data ?? [];

  const hasReviewed = (orderId: string, productId: string) =>
    reviews.some((review) => {
      const reviewOrder = typeof review.order_id === "string" ? review.order_id : review.order_id._id;
      const reviewProduct = typeof review.product_id === "string" ? review.product_id : review.product_id._id;
      return reviewOrder === orderId && reviewProduct === productId;
    });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 7 } }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 4, justifyContent: "space-between" }}>
          <Box>
            <Stack direction="row" spacing={1.2} sx={{ alignItems: "center", color: "primary.main", mb: 1 }}>
              <ReceiptLongRounded />
              <Typography sx={{ fontWeight: 900, textTransform: "uppercase", letterSpacing: 1.2, fontSize: 13 }}>
                Order history
              </Typography>
            </Stack>
            <Typography variant="h1" sx={{ fontSize: { xs: 38, md: 56 }, lineHeight: 1 }}>
              Track every order in one clean place.
            </Typography>
            <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 18, maxWidth: 760 }}>
              View order status, payment status, shipping destination, item details, and totals from your customer account.
            </Typography>
          </Box>
          <Button component={Link} href="/products/all" variant="contained" endIcon={<ArrowForwardRounded />} sx={{ alignSelf: { md: "center" } }}>
            Continue shopping
          </Button>
        </Stack>

        {cancelMutation.error && <Alert severity="error" sx={{ mb: 3 }}>{cancelMutation.error.message}</Alert>}
        {reviewMutation.error && <Alert severity="error" sx={{ mb: 3 }}>{reviewMutation.error.message}</Alert>}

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
              <Typography variant="h4">Sign in to see your orders</Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.8 }}>
                Your order history is connected to your account so you can safely check delivery and payment status.
              </Typography>
              <Button variant="contained" sx={{ mt: 3 }} onClick={() => setAuthOpen(true)}>
                Sign in
              </Button>
            </Box>
          </Paper>
        )}

        {token && ordersQuery.isLoading && (
          <Paper sx={{ minHeight: 320, display: "grid", placeItems: "center" }}>
            <Stack spacing={2} sx={{ alignItems: "center" }}>
              <CircularProgress />
              <Typography sx={{ color: "text.secondary" }}>Fetching your orders</Typography>
            </Stack>
          </Paper>
        )}

        {token && ordersQuery.error && (
          <Alert severity="error">Unable to load orders: {ordersQuery.error.message}</Alert>
        )}

        {token && !ordersQuery.isLoading && !orders.length && !ordersQuery.error && (
          <Paper sx={{ minHeight: 360, display: "grid", placeItems: "center", p: 4, textAlign: "center" }}>
            <Box sx={{ maxWidth: 480 }}>
              <Box sx={{ width: 64, height: 64, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#e3f4ef", color: "primary.dark", mx: "auto", mb: 2 }}>
                <ReceiptLongRounded fontSize="large" />
              </Box>
              <Typography variant="h4">No orders yet</Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.8 }}>
                Once you place an order from checkout, it will appear here with live status and order details.
              </Typography>
              <Button component={Link} href="/products/all" variant="contained" sx={{ mt: 3 }}>
                Start shopping
              </Button>
            </Box>
          </Paper>
        )}

        {Boolean(orders.length) && (
          <Stack spacing={3}>
            {orders.map((order, index) => (
              <OrderCard
                key={order._id}
                order={order}
                index={index}
                cancelling={cancelMutation.isPending}
                onCancel={() => cancelMutation.mutate(order._id)}
                hasReviewed={hasReviewed}
                reviewPending={reviewMutation.isPending}
                onReview={(productId, values) =>
                  reviewMutation.mutate({
                    orderId: order._id,
                    productId,
                    rating: values.rating,
                    comment: values.comment,
                  })
                }
              />
            ))}
          </Stack>
        )}
      </Container>
      <Footer />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
}

function OrderCard({
  order,
  index,
  cancelling,
  onCancel,
  hasReviewed,
  reviewPending,
  onReview,
}: {
  order: Order;
  index: number;
  cancelling: boolean;
  onCancel: () => void;
  hasReviewed: (orderId: string, productId: string) => boolean;
  reviewPending: boolean;
  onReview: (productId: string, values: { rating: number; comment: string }) => void;
}) {
  const config = statusConfig(order.orderStatus);
  const Icon = config.icon;
  const canCancel = ["pending", "confirmed"].includes(order.orderStatus);

  return (
    <Paper
      component={motion.article}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      sx={{
        overflow: "hidden",
        border: "1px solid rgba(15,118,110,.12)",
        boxShadow: "0 22px 70px rgba(15, 32, 29, 0.08)",
      }}
    >
      <Box sx={{ p: { xs: 2.5, md: 3.5 }, bgcolor: "white" }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ justifyContent: "space-between" }}>
          <Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
              <Typography variant="h5">{order.orderNumber}</Typography>
              <Chip
                icon={<Icon />}
                label={config.label}
                sx={{ bgcolor: config.bg, color: config.color, fontWeight: 900, "& .MuiChip-icon": { color: config.color } }}
              />
              <Chip label={order.paymentStatus} variant="outlined" sx={{ textTransform: "capitalize", fontWeight: 800 }} />
            </Stack>
            <Typography sx={{ mt: 1, color: "text.secondary" }}>
              Placed {new Date(order.createdAt).toLocaleString()} for {order.shippingAddress.fullName}
            </Typography>
          </Box>
          <Box sx={{ textAlign: { md: "right" } }}>
            <Typography sx={{ color: "text.secondary", fontSize: 14 }}>Order total</Typography>
            <Typography sx={{ fontWeight: 950, fontSize: 28, color: "primary.dark" }}>
              {currency.format(order.totalAmount)}
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ mt: 3 }}>
          <Stack direction="row" sx={{ justifyContent: "space-between", mb: 1 }}>
            <Typography sx={{ fontWeight: 900 }}>Status progress</Typography>
            <Typography sx={{ color: config.color, fontWeight: 900 }}>{config.label}</Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={orderProgress(order.orderStatus)}
            sx={{
              height: 10,
              borderRadius: 999,
              bgcolor: "rgba(15,118,110,.1)",
              "& .MuiLinearProgress-bar": { bgcolor: config.color, borderRadius: 999 },
            }}
          />
        </Box>

        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Stack spacing={1.6}>
              {order.items.map((item) => (
                <OrderItemRow
                  key={`${order._id}-${item.product_id}`}
                  item={item}
                  order={order}
                  alreadyReviewed={hasReviewed(order._id, item.product_id)}
                  reviewPending={reviewPending}
                  onReview={(values) => onReview(item.product_id, values)}
                />
              ))}
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, lg: 5 }}>
            <Paper variant="outlined" sx={{ p: 2.5, height: "100%" }}>
              <Typography sx={{ fontWeight: 900 }}>Shipping destination</Typography>
              <Typography sx={{ mt: 1, color: "text.secondary", lineHeight: 1.8 }}>
                {order.shippingAddress.address}, {order.shippingAddress.city}
                {order.shippingAddress.postalCode ? ` ${order.shippingAddress.postalCode}` : ""}, {order.shippingAddress.country}
              </Typography>
              <Typography sx={{ mt: 2, color: "text.secondary" }}>
                Phone: {order.shippingAddress.phone}
              </Typography>
              <Stack spacing={1} sx={{ mt: 2.5, pt: 2.5, borderTop: "1px solid rgba(15,118,110,.14)" }}>
                <TotalLine label="Subtotal" value={currency.format(order.subtotal)} />
                <TotalLine label="Shipping" value={order.shippingFee ? currency.format(order.shippingFee) : "Free"} />
                <TotalLine label="Discount" value={order.discount ? `-${currency.format(order.discount)}` : currency.format(0)} />
              </Stack>
              {canCancel && (
                <Button
                  fullWidth
                  color="error"
                  variant="outlined"
                  sx={{ mt: 2.5 }}
                  disabled={cancelling}
                  onClick={onCancel}
                >
                  Cancel order
                </Button>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Paper>
  );
}

function OrderItemRow({
  item,
  order,
  alreadyReviewed,
  reviewPending,
  onReview,
}: {
  item: OrderItem;
  order: Order;
  alreadyReviewed: boolean;
  reviewPending: boolean;
  onReview: (values: { rating: number; comment: string }) => void;
}) {
  const canReview = order.orderStatus === "delivered";

  return (
    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "#f8faf8" }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" } }}>
        <Box component="img" src={item.image || "/window.svg"} alt={item.name} sx={{ width: 76, height: 76, objectFit: "cover", borderRadius: 2 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
            <Typography sx={{ fontWeight: 900 }}>{item.name}</Typography>
            {alreadyReviewed && (
              <Chip
                size="small"
                icon={<CheckCircleRounded />}
                label="Reviewed"
                sx={{
                  bgcolor: "#dcfce7",
                  color: "#0f766e",
                  fontWeight: 900,
                  "& .MuiChip-icon": { color: "#0f766e" },
                }}
              />
            )}
          </Stack>
          <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
            {item.quantity} x {currency.format(item.price)}
          </Typography>
        </Box>
        <Typography sx={{ fontWeight: 900 }}>{currency.format(item.totalPrice)}</Typography>
      </Stack>

      {canReview && !alreadyReviewed && (
        <Paper
          variant="outlined"
          sx={{
            mt: 1.5,
            p: 2,
            borderColor: "rgba(15,118,110,.18)",
            bgcolor: "white",
          }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.5 }}>
            <RateReviewRounded sx={{ color: "primary.main" }} />
            <Box>
              <Typography sx={{ fontWeight: 900 }}>Share your review</Typography>
              <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
                This item has been delivered, so you can rate your experience.
              </Typography>
            </Box>
          </Stack>
          <Formik
            initialValues={{ rating: 5, comment: "" }}
            validationSchema={reviewSchema}
            onSubmit={(values, helpers) => {
              onReview(values);
              helpers.resetForm();
              helpers.setSubmitting(false);
            }}
          >
            {({ values, errors, touched, setFieldValue, handleBlur, handleChange, isSubmitting }) => (
              <Form>
                <Stack spacing={1.5}>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 800, mb: 0.5 }}>Select rating</Typography>
                    <Rating
                      name="rating"
                      value={values.rating}
                      onChange={(_, value) => setFieldValue("rating", value ?? 0)}
                      size="large"
                    />
                    {touched.rating && errors.rating && (
                      <Typography sx={{ color: "error.main", fontSize: 12 }}>{errors.rating}</Typography>
                    )}
                  </Box>
                  <TextField
                    name="comment"
                    label="Write your review"
                    value={values.comment}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={Boolean(touched.comment && errors.comment)}
                    helperText={touched.comment && errors.comment ? errors.comment : "Tell other shoppers what stood out."}
                    multiline
                    minRows={2}
                    fullWidth
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={isSubmitting || reviewPending}
                    startIcon={<RateReviewRounded />}
                    sx={{ alignSelf: { sm: "flex-start" } }}
                  >
                    Submit review
                  </Button>
                </Stack>
              </Form>
            )}
          </Formik>
        </Paper>
      )}
    </Box>
  );
}

function TotalLine({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" sx={{ justifyContent: "space-between" }}>
      <Typography sx={{ color: "text.secondary" }}>{label}</Typography>
      <Typography sx={{ fontWeight: 800 }}>{value}</Typography>
    </Stack>
  );
}
