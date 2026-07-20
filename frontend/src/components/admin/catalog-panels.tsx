"use client";

import AddRounded from "@mui/icons-material/AddRounded";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import EditOutlined from "@mui/icons-material/EditOutlined";
import ImageOutlined from "@mui/icons-material/ImageOutlined";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert, Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, IconButton, MenuItem, Paper, Skeleton, Switch, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
} from "@mui/material";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Category, Product } from "@/lib/types";
import Stack from "./admin-stack";
import Typography from "./admin-typography";
import TextField from "./admin-text-field";

const money = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });

function EmptyState({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return <Stack spacing={1.25} sx={{ py: 9, alignItems: "center" }}><ImageOutlined sx={{ fontSize: 42, color: "text.disabled" }} /><Typography variant="h6">{title}</Typography><Typography color="text.secondary">{text}</Typography>{action}</Stack>;
}

export function CategoriesPanel({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);
  const [form, setForm] = useState({ name: "", description: "", isActive: true });
  const categories = useQuery({ queryKey: ["admin-categories"], queryFn: async () => (await api.adminCategories(token)).data ?? [] });
  const save = useMutation({
    mutationFn: () => editing ? api.adminUpdateCategory(token, editing._id, form) : api.adminCreateCategory(token, form),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-categories"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); setEditing(undefined); },
  });
  const remove = useMutation({ mutationFn: (id: string) => api.adminDeleteCategory(token, id), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-categories"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); } });
  const open = (category: Category | null) => { setEditing(category); setForm(category ? { name: category.name, description: category.description, isActive: category.isActive !== false } : { name: "", description: "", isActive: true }); };

  return <Stack spacing={2.5}>
    <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", gap: 2 }}><Box><Typography variant="h4" sx={{ fontSize: 28 }}>Categories</Typography><Typography color="text.secondary">Organize your catalog and control category visibility.</Typography></Box><Button variant="contained" startIcon={<AddRounded />} onClick={() => open(null)}>Add category</Button></Stack>
    <Paper variant="outlined" sx={{ overflow: "hidden", borderColor: "#e7ebe9" }}>
      {categories.isLoading ? <Skeleton variant="rectangular" height={360} /> : categories.data?.length ? <TableContainer><Table><TableHead><TableRow><TableCell>Name</TableCell><TableCell>Description</TableCell><TableCell>Status</TableCell><TableCell>Created</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead><TableBody>{categories.data.map((category) => <TableRow key={category._id} hover><TableCell><Typography fontWeight={750}>{category.name}</Typography><Typography variant="caption" color="text.secondary">/{category.slug}</Typography></TableCell><TableCell sx={{ maxWidth: 380 }}>{category.description}</TableCell><TableCell><Chip size="small" label={category.isActive === false ? "Inactive" : "Active"} color={category.isActive === false ? "default" : "success"} /></TableCell><TableCell>{category.createdAt ? new Date(category.createdAt).toLocaleDateString() : "—"}</TableCell><TableCell align="right"><IconButton aria-label="Edit category" onClick={() => open(category)}><EditOutlined /></IconButton><IconButton aria-label="Delete category" color="error" onClick={() => { if (window.confirm(`Delete ${category.name}?`)) remove.mutate(category._id); }}><DeleteOutlineRounded /></IconButton></TableCell></TableRow>)}</TableBody></Table></TableContainer> : <EmptyState title="No categories yet" text="Create a category before adding products." action={<Button onClick={() => open(null)}>Create category</Button>} />}
    </Paper>
    <Dialog open={editing !== undefined} onClose={() => setEditing(undefined)} fullWidth maxWidth="sm"><DialogTitle>{editing ? "Edit category" : "New category"}</DialogTitle><DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>{save.error && <Alert severity="error">{save.error.message}</Alert>}<TextField autoFocus required label="Category name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><TextField required multiline minRows={3} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /><FormControlLabel control={<Switch checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />} label="Visible in storefront" /></Stack></DialogContent><DialogActions sx={{ p: 2.5 }}><Button onClick={() => setEditing(undefined)}>Cancel</Button><Button variant="contained" disabled={save.isPending || !form.name.trim() || !form.description.trim()} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : "Save category"}</Button></DialogActions></Dialog>
  </Stack>;
}

type ProductForm = { name: string; category: string; brand: string; description: string; price: string; stock: string; image: string; isActive: boolean };
const emptyProduct: ProductForm = { name: "", category: "", brand: "", description: "", price: "", stock: "", image: "", isActive: true };

export function ProductsPanel({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Product | null | undefined>(undefined);
  const [form, setForm] = useState<ProductForm>(emptyProduct);
  const products = useQuery({ queryKey: ["admin-products"], queryFn: async () => (await api.adminProducts(token)).data ?? [] });
  const categories = useQuery({ queryKey: ["admin-categories"], queryFn: async () => (await api.adminCategories(token)).data ?? [] });
  const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
  const save = useMutation({ mutationFn: () => editing ? api.adminUpdateProduct(token, editing._id, payload) : api.adminCreateProduct(token, payload), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-products"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); setEditing(undefined); } });
  const remove = useMutation({ mutationFn: (id: string) => api.adminDeleteProduct(token, id), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-products"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); } });
  const open = (product: Product | null) => { setEditing(product); const category = !product ? "" : typeof product.category === "string" ? product.category : product.category?._id ?? ""; setForm(product ? { name: product.name, category, brand: product.brand ?? "", description: product.description, price: String(product.price), stock: String(product.stock), image: product.image, isActive: product.isActive !== false } : { ...emptyProduct, category: categories.data?.[0]?._id ?? "" }); };

  return <Stack spacing={2.5}>
    <Stack direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", gap: 2 }}><Box><Typography variant="h4" sx={{ fontSize: 28 }}>Products</Typography><Typography color="text.secondary">Manage pricing, stock levels, images, and availability.</Typography></Box><Button variant="contained" startIcon={<AddRounded />} onClick={() => open(null)} disabled={!categories.data?.length}>Add product</Button></Stack>
    {!categories.isLoading && !categories.data?.length && <Alert severity="info">Create at least one category before adding a product.</Alert>}
    <Paper variant="outlined" sx={{ overflow: "hidden", borderColor: "#e7ebe9" }}>{products.isLoading ? <Skeleton variant="rectangular" height={420} /> : products.data?.length ? <TableContainer><Table><TableHead><TableRow><TableCell>Product</TableCell><TableCell>Category</TableCell><TableCell>Price</TableCell><TableCell>Stock</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead><TableBody>{products.data.map((product) => { const category = typeof product.category === "string" ? undefined : product.category; return <TableRow key={product._id} hover><TableCell><Stack direction="row" spacing={1.5} alignItems="center"><Avatar variant="rounded" src={product.image} alt="" sx={{ width: 48, height: 48 }} /><Box><Typography fontWeight={750}>{product.name}</Typography><Typography variant="caption" color="text.secondary">{product.brand || "No brand"}</Typography></Box></Stack></TableCell><TableCell>{category?.name ?? "—"}</TableCell><TableCell>{money.format(product.price)}</TableCell><TableCell><Chip size="small" label={`${product.stock} units`} color={product.stock <= 5 ? "warning" : "default"} /></TableCell><TableCell><Chip size="small" label={product.isActive === false ? "Inactive" : "Active"} color={product.isActive === false ? "default" : "success"} /></TableCell><TableCell align="right"><IconButton aria-label="Edit product" onClick={() => open(product)}><EditOutlined /></IconButton><IconButton aria-label="Delete product" color="error" onClick={() => { if (window.confirm(`Delete ${product.name}?`)) remove.mutate(product._id); }}><DeleteOutlineRounded /></IconButton></TableCell></TableRow>; })}</TableBody></Table></TableContainer> : <EmptyState title="No products yet" text="Add your first product to start selling." action={<Button disabled={!categories.data?.length} onClick={() => open(null)}>Add product</Button>} />}</Paper>
    <Dialog open={editing !== undefined} onClose={() => setEditing(undefined)} fullWidth maxWidth="md"><DialogTitle>{editing ? "Edit product" : "New product"}</DialogTitle><DialogContent><Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2.25, pt: 1 }}>{save.error && <Alert severity="error" sx={{ gridColumn: "1/-1" }}>{save.error.message}</Alert>}<TextField required label="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><TextField select required label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.data?.map((category) => <MenuItem key={category._id} value={category._id}>{category.name}</MenuItem>)}</TextField><TextField label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /><TextField required label="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} /><TextField required type="number" label="Price (PKR)" inputProps={{ min: 0 }} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /><TextField required type="number" label="Stock" inputProps={{ min: 0 }} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /><TextField required multiline minRows={3} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} sx={{ gridColumn: "1/-1" }} /><FormControlLabel control={<Switch checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />} label="Available in storefront" /></Box></DialogContent><DialogActions sx={{ p: 2.5 }}><Button onClick={() => setEditing(undefined)}>Cancel</Button><Button variant="contained" disabled={save.isPending || !form.name || !form.category || !form.image || !form.description || form.price === "" || form.stock === ""} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : "Save product"}</Button></DialogActions></Dialog>
  </Stack>;
}
