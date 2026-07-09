"use client";

import FilterAltRounded from "@mui/icons-material/FilterAltRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import { Box, Button, Container, Grid, InputAdornment, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/lib/api";
import { fallbackCategories, fallbackProducts, getCategorySlug, normalizeSlug } from "@/lib/catalog";
import Footer from "./footer";
import Header from "./header";
import ProductCard from "./product-card";
import SectionHeading from "./section-heading";

export default function ProductListingPage({ categorySlug }: { categorySlug: string }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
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

  const filteredProducts = useMemo(() => {
    const term = query.toLowerCase().trim();
    const filtered = products.filter((product) => {
      const categoryMatch = categorySlug === "all" || normalizeSlug(getCategorySlug(product)) === normalizeSlug(categorySlug);
      const text = [product.name, product.brand, product.description].filter(Boolean).join(" ").toLowerCase();
      return categoryMatch && (!term || text.includes(term));
    });
    return [...filtered].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      return 0;
    });
  }, [categorySlug, products, query, sort]);

  const title = categorySlug === "all" ? "All Products" : `${categorySlug.replace(/-/g, " ")} Collection`;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <SectionHeading
          eyebrow="Shop collection"
          title={title}
          text="Filter by category, search the catalog, and open each product on its own dedicated detail page."
        />
        <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 4, mb: 4 }}>
          <TextField
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ flex: 1, bgcolor: "white" }}
          />
          <TextField select value={sort} onChange={(event) => setSort(event.target.value)} sx={{ minWidth: 220, bgcolor: "white" }}>
            <MenuItem value="featured">Featured</MenuItem>
            <MenuItem value="price-low">Price low to high</MenuItem>
            <MenuItem value="price-high">Price high to low</MenuItem>
          </TextField>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mb: 4, flexWrap: "wrap" }}>
          <Button component={Link} href="/products/all" variant={categorySlug === "all" ? "contained" : "outlined"} startIcon={<FilterAltRounded />}>
            All
          </Button>
          {categories.map((category) => (
            <Button key={category._id} component={Link} href={`/products/${category.slug || category._id}`} variant={normalizeSlug(category.slug || category._id) === normalizeSlug(categorySlug) ? "contained" : "outlined"}>
              {category.name}
            </Button>
          ))}
        </Stack>
        {filteredProducts.length ? (
          <Grid container spacing={3}>
            {filteredProducts.map((product, index) => (
              <Grid key={product._id} size={{ xs: 12, sm: 6, lg: 4 }}>
                <ProductCard product={product} index={index} />
              </Grid>
            ))}
          </Grid>
        ) : (
          <Box sx={{ minHeight: 320, display: "grid", placeItems: "center", bgcolor: "white", border: "1px dashed rgba(15,118,110,.25)", borderRadius: 2 }}>
            <Typography sx={{ color: "text.secondary" }}>No products found for this collection.</Typography>
          </Box>
        )}
      </Container>
      <Footer />
    </Box>
  );
}
