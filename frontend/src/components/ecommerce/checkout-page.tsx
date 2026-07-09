"use client";

import DeleteRounded from "@mui/icons-material/DeleteRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import PaymentRounded from "@mui/icons-material/PaymentRounded";
import ReceiptLongRounded from "@mui/icons-material/ReceiptLongRounded";
import ShoppingBagRounded from "@mui/icons-material/ShoppingBagRounded";
import { Alert, Box, Button, Container, Grid, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Form, Formik } from "formik";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import * as Yup from "yup";
import { api, productFromCart } from "@/lib/api";
import { currency } from "@/lib/catalog";
import AuthDialog from "./auth-dialog";
import Footer from "./footer";
import Header from "./header";

const schema = Yup.object({
  fullName: Yup.string().min(2, "Enter your full name").required("Full name is required"),
  phone: Yup.string().min(7, "Enter a valid phone number").required("Phone is required"),
  address: Yup.string().min(8, "Add a complete street address").required("Address is required"),
  city: Yup.string().required("City is required"),
  postalCode: Yup.string().optional(),
  country: Yup.string().required("Country is required"),
});

export default function CheckoutPage() {
  const { data: session } = useSession();
  const token = session?.accessToken;
  const [authOpen, setAuthOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const queryClient = useQueryClient();

  const { data: cartRes } = useQuery({
    queryKey: ["cart", token],
    queryFn: () => api.cart(token!),
    enabled: Boolean(token),
  });

  const cart = cartRes?.data;
  const items = cart?.items ?? [];
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 0 && subtotal < 5000 ? 250 : 0;
  const total = subtotal + shipping;

  const removeMutation = useMutation({
    mutationFn: (productId: string) => api.removeCartItem(token!, productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["cart"] }),
  });

  const orderMutation = useMutation({
    mutationFn: (values: { fullName: string; phone: string; address: string; city: string; postalCode?: string; country: string }) =>
      api.createOrder(token!, { shippingAddress: values, paymentMethod: "COD" }),
    onSuccess: () => {
      setNotice("Order placed successfully. Your confirmation is now in order history.");
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: { xs: 4, md: 7 } }}>
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 4, justifyContent: "space-between" }}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: { xs: 38, md: 56 }, lineHeight: 1 }}>
              Secure checkout
            </Typography>
            <Typography sx={{ mt: 1.5, color: "text.secondary", fontSize: 18 }}>
              Review your cart, validate shipping details, and place a COD order.
            </Typography>
          </Box>
          {!session?.user && (
            <Button variant="contained" onClick={() => setAuthOpen(true)} startIcon={<LockRounded />}>
              Sign in to checkout
            </Button>
          )}
        </Stack>
        {notice && (
          <Alert
            severity="success"
            sx={{ mb: 3 }}
            action={
              <Button component={Link} href="/orders" color="inherit" size="small" startIcon={<ReceiptLongRounded />}>
                View orders
              </Button>
            }
          >
            {notice}
          </Alert>
        )}
        {orderMutation.error && <Alert severity="error" sx={{ mb: 3 }}>{orderMutation.error.message}</Alert>}
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 7 }}>
            <Paper sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Typography variant="h5" sx={{ mb: 2 }}>Shipping information</Typography>
              <Formik
                initialValues={{
                  fullName: session?.user?.name ?? "",
                  phone: session?.user?.phone ?? "",
                  address: "",
                  city: "Islamabad",
                  postalCode: "",
                  country: "Pakistan",
                }}
                enableReinitialize
                validationSchema={schema}
                onSubmit={(values, helpers) => {
                  if (!token) {
                    setAuthOpen(true);
                    helpers.setSubmitting(false);
                    return;
                  }
                  orderMutation.mutate(values, { onSettled: () => helpers.setSubmitting(false) });
                }}
              >
                {({ values, errors, touched, handleBlur, handleChange, isSubmitting }) => (
                  <Form>
                    <Grid container spacing={2}>
                      {[
                        ["fullName", "Full name"],
                        ["phone", "Phone"],
                        ["address", "Street address"],
                        ["city", "City"],
                        ["postalCode", "Postal code"],
                        ["country", "Country"],
                      ].map(([name, label]) => (
                        <Grid key={name} size={{ xs: 12, sm: name === "address" ? 12 : 6 }}>
                          <TextField
                            fullWidth
                            name={name}
                            label={label}
                            value={values[name as keyof typeof values]}
                            onBlur={handleBlur}
                            onChange={handleChange}
                            error={Boolean(touched[name as keyof typeof touched] && errors[name as keyof typeof errors])}
                            helperText={touched[name as keyof typeof touched] && errors[name as keyof typeof errors]}
                          />
                        </Grid>
                      ))}
                    </Grid>
                    <Paper variant="outlined" sx={{ mt: 3, p: 2, bgcolor: "#f8faf8" }}>
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                        <PaymentRounded color="primary" />
                        <Box>
                          <Typography sx={{ fontWeight: 900 }}>Cash on delivery</Typography>
                          <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
                            The backend order API currently accepts COD as the payment method.
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                    <Button
                      type="submit"
                      size="large"
                      variant="contained"
                      disabled={isSubmitting || orderMutation.isPending || total === 0}
                      sx={{ mt: 3 }}
                      startIcon={<ShoppingBagRounded />}
                    >
                      Place order
                    </Button>
                  </Form>
                )}
              </Formik>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, lg: 5 }}>
            <Paper sx={{ p: { xs: 2.5, md: 3.5 } }}>
              <Typography variant="h5">Order summary</Typography>
              {!token ? (
                <Alert severity="info" sx={{ mt: 2 }}>Sign in to view your saved cart.</Alert>
              ) : items.length ? (
                <Stack spacing={2.2} sx={{ mt: 3 }}>
                  {items.map((item) => {
                    const product = productFromCart(item);
                    const productId = product?._id ?? String(item.product_id);
                    return (
                      <Stack key={productId} direction="row" spacing={2} sx={{ alignItems: "center" }}>
                        <Box component="img" src={product?.image || "/window.svg"} alt={product?.name ?? "Cart item"} sx={{ width: 78, height: 78, objectFit: "cover", borderRadius: 2 }} />
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 900 }}>{product?.name ?? "Product"}</Typography>
                          <Typography sx={{ color: "text.secondary", fontSize: 14 }}>
                            {item.quantity} x {currency.format(item.price)}
                          </Typography>
                        </Box>
                        <IconButton aria-label="Remove item" onClick={() => removeMutation.mutate(productId)}>
                          <DeleteRounded />
                        </IconButton>
                      </Stack>
                    );
                  })}
                </Stack>
              ) : (
                <Stack sx={{ mt: 3 }} spacing={2}>
                  <Alert severity="info">Your cart is empty.</Alert>
                  <Button component={Link} href="/products/all" variant="outlined">Continue shopping</Button>
                </Stack>
              )}
              <Stack spacing={1.5} sx={{ mt: 3, pt: 3, borderTop: "1px solid rgba(15,118,110,.14)" }}>
                <SummaryLine label="Subtotal" value={currency.format(subtotal)} />
                <SummaryLine label="Shipping" value={shipping ? currency.format(shipping) : "Free"} />
                <SummaryLine label="Total" value={currency.format(total)} strong />
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>
      <Footer />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
}

function SummaryLine({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: "space-between" }}>
      <Typography sx={{ color: strong ? "text.primary" : "text.secondary", fontWeight: strong ? 900 : 500 }}>{label}</Typography>
      <Typography sx={{ fontWeight: strong ? 950 : 700, fontSize: strong ? 22 : 16 }}>{value}</Typography>
    </Stack>
  );
}
