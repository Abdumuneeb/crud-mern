import EmailRounded from "@mui/icons-material/EmailRounded";
import Instagram from "@mui/icons-material/Instagram";
import LocalPhoneRounded from "@mui/icons-material/LocalPhoneRounded";
import PlaceRounded from "@mui/icons-material/PlaceRounded";
import X from "@mui/icons-material/X";
import {
  Box,
  Container,
  Divider,
  Grid,
  IconButton,
  Link as MuiLink,
  Stack,
  Typography,
} from "@mui/material";
import Link from "next/link";

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: "#10201d", color: "white", mt: 8 }}>
      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              LuxeCart
            </Typography>
            <Typography sx={{ mt: 2, color: "rgba(255,255,255,0.68)", lineHeight: 1.8, maxWidth: 380 }}>
              A premium online market for refined fashion, useful tech, self-care, home objects, and accessories curated for everyday life.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <IconButton aria-label="Instagram" sx={{ color: "white", bgcolor: "rgba(255,255,255,0.08)" }}>
                <Instagram />
              </IconButton>
              <IconButton aria-label="X" sx={{ color: "white", bgcolor: "rgba(255,255,255,0.08)" }}>
                <X />
              </IconButton>
            </Stack>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Shop</Typography>
            <FooterLink href="/products/fashion">Fashion</FooterLink>
            <FooterLink href="/products/electronics">Electronics</FooterLink>
            <FooterLink href="/products/beauty">Beauty</FooterLink>
            <FooterLink href="/products/home">Home</FooterLink>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Company</Typography>
            <FooterLink href="/#categories">Categories</FooterLink>
            <FooterLink href="/#sale">Offers</FooterLink>
            <FooterLink href="/#testimonials">Reviews</FooterLink>
            <FooterLink href="/checkout">Checkout</FooterLink>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography sx={{ fontWeight: 800, mb: 2 }}>Contact</Typography>
            <Stack spacing={1.5} sx={{ color: "rgba(255,255,255,0.72)" }}>
              <Stack direction="row" spacing={1.5}>
                <PlaceRounded fontSize="small" />
                <Typography>Blue Area, Islamabad, Pakistan</Typography>
              </Stack>
              <Stack direction="row" spacing={1.5}>
                <LocalPhoneRounded fontSize="small" />
                <Typography>+92 300 111 2244</Typography>
              </Stack>
              <Stack direction="row" spacing={1.5}>
                <EmailRounded fontSize="small" />
                <Typography>hello@luxecart.store</Typography>
              </Stack>
            </Stack>
          </Grid>
        </Grid>
        <Divider sx={{ borderColor: "rgba(255,255,255,0.12)", my: 4 }} />
        <Typography sx={{ color: "rgba(255,255,255,0.58)", fontSize: 14 }}>
          Copyright 2026 LuxeCart. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <MuiLink
      component={Link}
      href={href}
      underline="none"
      sx={{ display: "block", color: "rgba(255,255,255,0.68)", mb: 1.2 }}
    >
      {children}
    </MuiLink>
  );
}
