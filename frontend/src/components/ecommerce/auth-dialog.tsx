"use client";

import CloseRounded from "@mui/icons-material/CloseRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import PersonAddAltRounded from "@mui/icons-material/PersonAddAltRounded";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Form, Formik } from "formik";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import * as Yup from "yup";
import { api } from "@/lib/api";

type Mode = "login" | "register";

const schemas = {
  login: Yup.object({
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    password: Yup.string().min(6, "Use at least 6 characters").required("Password is required"),
  }),
  register: Yup.object({
    name: Yup.string().min(2, "Name is too short").required("Name is required"),
    phone: Yup.string().min(7, "Enter a valid phone number").optional(),
    email: Yup.string().email("Enter a valid email").required("Email is required"),
    password: Yup.string().min(6, "Use at least 6 characters").required("Password is required"),
  }),
};

export default function AuthDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState("");

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 3.5, position: "relative" }}>
          <IconButton
            aria-label="Close sign in"
            onClick={onClose}
            sx={{ position: "absolute", right: 14, top: 14 }}
          >
            <CloseRounded />
          </IconButton>
          <Box
            sx={{
              width: 48,
              height: 48,
              display: "grid",
              placeItems: "center",
              borderRadius: 2,
              bgcolor: "primary.main",
              color: "white",
              mb: 2,
            }}
          >
            {mode === "login" ? <LockRounded /> : <PersonAddAltRounded />}
          </Box>
          <Typography variant="h5">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </Typography>
          <Typography sx={{ mt: 1, color: "text.secondary" }}>
            Sign in to save carts, place orders, and review purchases.
          </Typography>

          <Formik
            enableReinitialize
            initialValues={{ name: "", phone: "", email: "", password: "" }}
            validationSchema={schemas[mode]}
            onSubmit={async (values, helpers) => {
              setError("");
              try {
                if (mode === "register") {
                  await api.register({
                    name: values.name,
                    phone: values.phone,
                    email: values.email,
                    password: values.password,
                  });
                }
                const result = await signIn("credentials", {
                  email: values.email,
                  password: values.password,
                  redirect: false,
                });
                if (result?.error) throw new Error("Invalid email or password");
                const session = await getSession();
                if (["admin", "super-admin"].includes(session?.user?.role ?? "")) {
                  router.replace("/admin");
                  router.refresh();
                  return;
                }
                onClose();
              } catch (err) {
                setError(err instanceof Error ? err.message : "Unable to continue");
              } finally {
                helpers.setSubmitting(false);
              }
            }}
          >
            {({ values, errors, touched, handleBlur, handleChange, isSubmitting }) => (
              <Form>
                <Stack spacing={2} sx={{ mt: 3 }}>
                  {error && <Alert severity="error">{error}</Alert>}
                  {mode === "register" && (
                    <>
                      <TextField
                        name="name"
                        label="Full name"
                        value={values.name}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        error={Boolean(touched.name && errors.name)}
                        helperText={touched.name && errors.name}
                      />
                      <TextField
                        name="phone"
                        label="Phone"
                        value={values.phone}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        error={Boolean(touched.phone && errors.phone)}
                        helperText={touched.phone && errors.phone}
                      />
                    </>
                  )}
                  <TextField
                    name="email"
                    label="Email"
                    type="email"
                    value={values.email}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={Boolean(touched.email && errors.email)}
                    helperText={touched.email && errors.email}
                  />
                  <TextField
                    name="password"
                    label="Password"
                    type="password"
                    value={values.password}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={Boolean(touched.password && errors.password)}
                    helperText={touched.password && errors.password}
                  />
                  <Button size="large" type="submit" variant="contained" disabled={isSubmitting}>
                    {mode === "login" ? "Sign in" : "Create account"}
                  </Button>
                  <Button
                    type="button"
                    color="primary"
                    onClick={() => {
                      setError("");
                      setMode(mode === "login" ? "register" : "login");
                    }}
                  >
                    {mode === "login" ? "Need an account? Register" : "Already registered? Sign in"}
                  </Button>
                </Stack>
              </Form>
            )}
          </Formik>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
