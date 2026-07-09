"use client";

import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import AutoAwesomeRounded from "@mui/icons-material/AutoAwesomeRounded";
import HomeRounded from "@mui/icons-material/HomeRounded";
import LocalShippingRounded from "@mui/icons-material/LocalShippingRounded";
import ReplayRounded from "@mui/icons-material/ReplayRounded";
import ShieldRounded from "@mui/icons-material/ShieldRounded";
import SpaRounded from "@mui/icons-material/SpaRounded";
import StarRounded from "@mui/icons-material/StarRounded";
import WatchRounded from "@mui/icons-material/WatchRounded";
import WomanRounded from "@mui/icons-material/WomanRounded";
import {
  Box,
  Button,
  Card,
  Container,
  Grid,
  Paper,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Link from "next/link";
import { api } from "@/lib/api";
import { currency, fallbackCategories, fallbackProducts } from "@/lib/catalog";
import Footer from "./footer";
import Header from "./header";
import NewsletterForm from "./newsletter-form";
import ProductCard from "./product-card";
import SectionHeading from "./section-heading";

const categoryIcons = [WomanRounded, WatchRounded, SpaRounded, HomeRounded, AutoAwesomeRounded];

const benefits = [
  { icon: LocalShippingRounded, title: "Fast Delivery", text: "Same-week dispatch across major cities with live order updates." },
  { icon: ShieldRounded, title: "Secure Payment", text: "Protected checkout and verified account sessions with NextAuth." },
  { icon: ReplayRounded, title: "Easy Returns", text: "A thoughtful return process built around customer confidence." },
  { icon: StarRounded, title: "Premium Quality", text: "Curated products selected for finish, durability, and everyday value." },
];

const testimonials = [
  {
    name: "Areeba Khan",
    text: "The store feels polished and the checkout was quick. I found gifts and home pieces without hunting through clutter.",
  },
  {
    name: "Danish Raza",
    text: "Product details, ratings, and categories are clear. It feels like a real premium shopping experience.",
  },
  {
    name: "Mina Shah",
    text: "Beautiful product cards, smooth animations, and the sale section actually made me explore more collections.",
  },
];

export default function LandingPage() {
  const { data: productRes } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      try {
        return await api.products();
      } catch {
        return { data: fallbackProducts };
      }
    },
  });
  const { data: categoryRes } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      try {
        return await api.categories();
      } catch {
        return { data: fallbackCategories };
      }
    },
  });

  const products = productRes?.data?.length ? productRes.data : fallbackProducts;
  const categories = categoryRes?.data?.length ? categoryRes.data : fallbackCategories;
  const featured = products.slice(0, 6);

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Header />
      <Box
        component="section"
        sx={{
          position: "relative",
          overflow: "hidden",
          bgcolor: "#edf7f4",
          borderBottom: "1px solid rgba(15,118,110,.12)",
        }}
      >
        <Container maxWidth="xl" sx={{ py: { xs: 6, md: 9 } }}>
          <Grid container spacing={5} sx={{ alignItems: "center" }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                component={motion.div}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
              >
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", color: "secondary.dark", fontWeight: 800, mb: 2 }}>
                  <AutoAwesomeRounded fontSize="small" />
                  <Typography sx={{ fontWeight: 800, textTransform: "uppercase", fontSize: 13, letterSpacing: 1.2 }}>
                    Curated premium essentials
                  </Typography>
                </Stack>
                <Typography variant="h1" sx={{ fontSize: { xs: 42, sm: 56, lg: 72 }, lineHeight: 0.95, maxWidth: 760 }}>
                  Shop modern essentials with quiet luxury energy.
                </Typography>
                <Typography sx={{ mt: 3, color: "text.secondary", fontSize: { xs: 17, md: 19 }, lineHeight: 1.8, maxWidth: 620 }}>
                  Discover fashion, electronics, beauty, home, and accessories in a polished storefront built for browsing, product detail, secure login, and checkout.
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4 }}>
                  <Button component={Link} href="/products/all" size="large" variant="contained" endIcon={<ArrowForwardRounded />}>
                    Shop Now
                  </Button>
                  <Button component={Link} href="#categories" size="large" variant="outlined">
                    Explore Collection
                  </Button>
                </Stack>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                component={motion.div}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.15 }}
                sx={{ position: "relative", minHeight: { xs: 440, md: 560 } }}
              >
                <Box
                  component="img"
                  src={featured[0]?.image}
                  alt={featured[0]?.name ?? "Featured product"}
                  sx={{
                    width: "76%",
                    height: { xs: 360, md: 500 },
                    objectFit: "cover",
                    borderRadius: 3,
                    boxShadow: "0 34px 90px rgba(16,32,29,.22)",
                  }}
                />
                <Paper
                  component={motion.div}
                  animate={{ y: [0, -12, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                  sx={{ position: "absolute", right: 0, top: 38, width: { xs: 190, sm: 230 }, p: 2, border: "1px solid rgba(15,118,110,.12)" }}
                >
                  <Typography sx={{ fontWeight: 900 }}>{featured[1]?.name ?? "Signature Drop"}</Typography>
                  <Typography sx={{ color: "primary.dark", fontWeight: 900, mt: 1 }}>
                    {currency.format(featured[1]?.price ?? 24900)}
                  </Typography>
                </Paper>
                <Paper
                  sx={{ position: "absolute", right: { xs: 16, sm: 62 }, bottom: 24, width: { xs: 250, sm: 310 }, p: 2.3, border: "1px solid rgba(15,118,110,.12)" }}
                >
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                    <Box component="img" src={featured[2]?.image} alt={featured[2]?.name ?? "Product"} sx={{ width: 72, height: 72, objectFit: "cover", borderRadius: 2 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 900 }}>{featured[2]?.name ?? "Best seller"}</Typography>
                      <Rating value={4.8} readOnly size="small" />
                    </Box>
                  </Stack>
                </Paper>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="xl">
        <Box id="categories" component="section" sx={{ py: { xs: 6, md: 9 } }}>
          <SectionHeading eyebrow="Featured categories" title="Browse by lifestyle, not by clutter." text="Every category has a clean listing page so customers can move from discovery to detail without losing momentum." />
          <Grid container spacing={2.5} sx={{ mt: 4 }}>
            {categories.slice(0, 5).map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];
              return (
                <Grid key={category._id} size={{ xs: 12, sm: 6, md: 2.4 }}>
                  <Card
                    component={motion.a}
                    href={`/products/${category.slug || category._id}`}
                    whileHover={{ y: -8 }}
                    sx={{ display: "block", height: "100%", textDecoration: "none", p: 2.4, border: "1px solid rgba(15,118,110,.12)" }}
                  >
                    <Box sx={{ width: 52, height: 52, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#e3f4ef", color: "primary.dark" }}>
                      <Icon />
                    </Box>
                    <Typography variant="h6" sx={{ mt: 2, color: "text.primary" }}>{category.name}</Typography>
                    <Typography sx={{ mt: 1, color: "text.secondary", fontSize: 14 }}>{category.description}</Typography>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>

        <Box component="section" sx={{ py: { xs: 5, md: 8 } }}>
          <SectionHeading eyebrow="Best sellers" title="Popular picks with polished details." text="Balanced product cards, real pricing, ratings, cart actions, and detail routes keep the storefront production-ready." />
          <Grid container spacing={3} sx={{ mt: 4 }}>
            {featured.map((product, index) => (
              <Grid key={product._id} size={{ xs: 12, sm: 6, lg: 4 }}>
                <ProductCard product={product} index={index} />
              </Grid>
            ))}
          </Grid>
        </Box>

        <Box component="section" sx={{ py: { xs: 5, md: 8 } }}>
          <Grid container spacing={2.5}>
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Grid key={benefit.title} size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card component={motion.div} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }} sx={{ height: "100%", p: 2.5, border: "1px solid rgba(15,118,110,.12)" }}>
                    <Icon sx={{ color: "primary.main", fontSize: 34 }} />
                    <Typography variant="h6" sx={{ mt: 2 }}>{benefit.title}</Typography>
                    <Typography sx={{ mt: 1, color: "text.secondary", lineHeight: 1.7 }}>{benefit.text}</Typography>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>

        <Box id="sale" component="section" sx={{ py: { xs: 5, md: 8 } }}>
          <Paper sx={{ overflow: "hidden", bgcolor: "#17251f", color: "white" }}>
            <Grid container>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box sx={{ p: { xs: 3, md: 6 } }}>
                  <Typography sx={{ color: "secondary.main", fontWeight: 900, textTransform: "uppercase", letterSpacing: 1.2, fontSize: 13 }}>
                    Seasonal promotion
                  </Typography>
                  <Typography variant="h2" sx={{ mt: 1, fontSize: { xs: 34, md: 54 }, maxWidth: 560 }}>
                    Up to 50% off curated summer edits.
                  </Typography>
                  <Typography sx={{ mt: 2, color: "rgba(255,255,255,.72)", lineHeight: 1.8, maxWidth: 560 }}>
                    Upgrade everyday essentials with premium pieces across fashion, beauty, smart tech, and home.
                  </Typography>
                  <Button component={Link} href="/products/all" variant="contained" color="secondary" size="large" sx={{ mt: 4 }}>
                    Shop the Sale
                  </Button>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Box component="img" src={featured[3]?.image} alt="Sale collection" sx={{ height: { xs: 300, md: "100%" }, width: "100%", objectFit: "cover" }} />
              </Grid>
            </Grid>
          </Paper>
        </Box>

        <Box id="testimonials" component="section" sx={{ py: { xs: 5, md: 8 } }}>
          <SectionHeading eyebrow="Customer stories" title="A storefront that feels trustworthy." text="Clear information, responsive layouts, and smooth animation help buyers move confidently from browsing to checkout." />
          <Grid container spacing={2.5} sx={{ mt: 4 }}>
            {testimonials.map((item) => (
              <Grid key={item.name} size={{ xs: 12, md: 4 }}>
                <Card sx={{ height: "100%", p: 2.5, border: "1px solid rgba(15,118,110,.12)" }}>
                  <Rating value={5} readOnly size="small" />
                  <Typography sx={{ mt: 2, color: "text.secondary", lineHeight: 1.8 }}>{item.text}</Typography>
                  <Typography sx={{ mt: 2.5, fontWeight: 900 }}>{item.name}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Box component="section" sx={{ py: { xs: 5, md: 8 } }}>
          <NewsletterForm />
        </Box>
      </Container>
      <Footer />
    </Box>
  );
}
