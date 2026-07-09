"use client";

import MarkEmailReadRounded from "@mui/icons-material/MarkEmailReadRounded";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import { Form, Formik } from "formik";
import { useState } from "react";
import * as Yup from "yup";

export default function NewsletterForm() {
  const [sent, setSent] = useState(false);

  return (
    <Box sx={{ bgcolor: "#0f766e", color: "white", borderRadius: 2, p: { xs: 3, md: 5 } }}>
      <Stack direction={{ xs: "column", md: "row" }} spacing={3} sx={{ alignItems: { md: "center" } }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h3" sx={{ fontSize: { xs: 28, md: 38 } }}>
            Join the private drop list
          </Typography>
          <Typography sx={{ mt: 1.5, color: "rgba(255,255,255,0.78)", maxWidth: 560 }}>
            Get early access to limited launches, member-only edits, and seasonal offers crafted around what customers actually love.
          </Typography>
        </Box>
        <Formik
          initialValues={{ email: "" }}
          validationSchema={Yup.object({
            email: Yup.string().email("Enter a valid email").required("Email is required"),
          })}
          onSubmit={async (_, helpers) => {
            await new Promise((resolve) => setTimeout(resolve, 500));
            setSent(true);
            helpers.resetForm();
            helpers.setSubmitting(false);
          }}
        >
          {({ values, errors, touched, handleBlur, handleChange, isSubmitting }) => (
            <Form>
              <Stack spacing={1.5} sx={{ width: { xs: "100%", md: 430 } }}>
                {sent && <Alert icon={<MarkEmailReadRounded />} severity="success">You are on the list.</Alert>}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <TextField
                    name="email"
                    label="Email address"
                    value={values.email}
                    onBlur={handleBlur}
                    onChange={handleChange}
                    error={Boolean(touched.email && errors.email)}
                    helperText={touched.email && errors.email}
                    sx={{ flex: 1, bgcolor: "white", borderRadius: 1 }}
                  />
                  <Button type="submit" variant="contained" color="secondary" disabled={isSubmitting} sx={{ px: 3 }}>
                    Subscribe
                  </Button>
                </Stack>
              </Stack>
            </Form>
          )}
        </Formik>
      </Stack>
    </Box>
  );
}
