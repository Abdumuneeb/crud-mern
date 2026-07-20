"use client";

import AddRounded from "@mui/icons-material/AddRounded";
import BlockRounded from "@mui/icons-material/BlockRounded";
import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import PersonOutlineRounded from "@mui/icons-material/PersonOutlineRounded";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Alert, Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  MenuItem, Paper, Skeleton, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField,
} from "@mui/material";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Order, User } from "@/lib/types";
import Stack from "./admin-stack";
import Typography from "./admin-typography";

const money = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });
const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const statusColor = (status: string): "default" | "warning" | "info" | "success" | "error" => ({ pending: "warning", confirmed: "info", processing: "info", shipped: "info", delivered: "success", cancelled: "error" }[status] as "warning" | "info" | "success" | "error" | undefined) ?? "default";

export function UsersPanel({ token, currentRole }: { token: string; currentRole: string }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "user" });
  const users = useQuery({ queryKey: ["admin-users"], queryFn: async () => (await api.adminUsers(token)).data ?? [] });
  const create = useMutation({ mutationFn: () => api.adminCreateUser(token, form), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-users"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); setOpen(false); setForm({ name: "", email: "", phone: "", password: "", role: "user" }); } });
  const update = useMutation({ mutationFn: ({ id, body }: { id: string; body: { isActive?: boolean; role?: string } }) => api.adminUpdateUser(token, id, body), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-users"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); } });

  return <Stack spacing={2.5}>
    <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2}><Box><Typography variant="h4" sx={{ fontSize: 28 }}>Users</Typography><Typography color="text.secondary">Create accounts, control access, and review customer status.</Typography></Box><Button variant="contained" startIcon={<AddRounded />} onClick={() => setOpen(true)}>Add user</Button></Stack>
    {update.error && <Alert severity="error">{update.error.message}</Alert>}
    <Paper variant="outlined" sx={{ overflow: "hidden", borderColor: "#e7ebe9" }}>{users.isLoading ? <Skeleton variant="rectangular" height={420} /> : <TableContainer><Table><TableHead><TableRow><TableCell>User</TableCell><TableCell>Contact</TableCell><TableCell>Role</TableCell><TableCell>Status</TableCell><TableCell>Joined</TableCell><TableCell align="right">Access</TableCell></TableRow></TableHead><TableBody>{users.data?.map((user) => <TableRow key={user._id} hover><TableCell><Stack direction="row" spacing={1.5} alignItems="center"><Avatar sx={{ bgcolor: user.role === "user" ? "#e0f2fe" : "#ccfbf1", color: user.role === "user" ? "#0369a1" : "#0f766e", fontWeight: 800 }}>{user.name[0]?.toUpperCase()}</Avatar><Box><Typography fontWeight={750}>{user.name}</Typography><Typography variant="caption" color="text.secondary">ID {user._id.slice(-6).toUpperCase()}</Typography></Box></Stack></TableCell><TableCell><Typography variant="body2">{user.email}</Typography><Typography variant="caption" color="text.secondary">{user.phone || "No phone"}</Typography></TableCell><TableCell>{currentRole === "super-admin" && user.role !== "super-admin" ? <TextField select size="small" value={user.role ?? "user"} onChange={(e) => update.mutate({ id: user._id, body: { role: e.target.value } })} sx={{ minWidth: 125 }}><MenuItem value="user">User</MenuItem><MenuItem value="admin">Admin</MenuItem></TextField> : <Chip size="small" label={user.role ?? "user"} sx={{ textTransform: "capitalize" }} />}</TableCell><TableCell><Chip size="small" color={user.isActive === false ? "error" : "success"} label={user.isActive === false ? "Disabled" : "Active"} /></TableCell><TableCell>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</TableCell><TableCell align="right"><Button size="small" color={user.isActive === false ? "success" : "error"} startIcon={user.isActive === false ? <CheckCircleOutlineRounded /> : <BlockRounded />} disabled={user.role === "super-admin" && currentRole !== "super-admin"} onClick={() => update.mutate({ id: user._id, body: { isActive: user.isActive === false } })}>{user.isActive === false ? "Enable" : "Disable"}</Button></TableCell></TableRow>)}</TableBody></Table></TableContainer>}</Paper>
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm"><DialogTitle>Create user account</DialogTitle><DialogContent><Stack spacing={2.25} sx={{ pt: 1 }}>{create.error && <Alert severity="error">{create.error.message}</Alert>}<TextField label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /><TextField label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /><TextField label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /><TextField label="Temporary password" type="password" required helperText="At least 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />{currentRole === "super-admin" && <TextField select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><MenuItem value="user">User</MenuItem><MenuItem value="admin">Admin</MenuItem></TextField>}</Stack></DialogContent><DialogActions sx={{ p: 2.5 }}><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" startIcon={<PersonOutlineRounded />} disabled={create.isPending || !form.name || !form.email || form.password.length < 6} onClick={() => create.mutate()}>{create.isPending ? "Creating…" : "Create user"}</Button></DialogActions></Dialog>
  </Stack>;
}

export function OrdersPanel({ token }: { token: string }) {
  const queryClient = useQueryClient();
  const orders = useQuery({ queryKey: ["admin-orders"], queryFn: async () => (await api.adminOrders(token)).data ?? [] });
  const update = useMutation({ mutationFn: ({ id, status }: { id: string; status: string }) => api.adminUpdateOrderStatus(token, id, status), onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin-orders"] }); queryClient.invalidateQueries({ queryKey: ["admin-analytics"] }); } });
  return <Stack spacing={2.5}>
    <Box><Typography variant="h4" sx={{ fontSize: 28 }}>Orders</Typography><Typography color="text.secondary">Track fulfillment and update each order through its lifecycle.</Typography></Box>
    {update.error && <Alert severity="error">{update.error.message}</Alert>}
    <Paper variant="outlined" sx={{ overflow: "hidden", borderColor: "#e7ebe9" }}>{orders.isLoading ? <Skeleton variant="rectangular" height={440} /> : orders.data?.length ? <TableContainer><Table><TableHead><TableRow><TableCell>Order</TableCell><TableCell>Customer</TableCell><TableCell>Items</TableCell><TableCell>Total</TableCell><TableCell>Payment</TableCell><TableCell>Status</TableCell></TableRow></TableHead><TableBody>{orders.data.map((order: Order) => { const customer = typeof order.user_id === "string" ? undefined : order.user_id as User; return <TableRow key={order._id} hover><TableCell><Typography fontWeight={750}>{order.orderNumber}</Typography><Typography variant="caption" color="text.secondary">{new Date(order.createdAt).toLocaleString()}</Typography></TableCell><TableCell><Typography variant="body2" fontWeight={650}>{customer?.name ?? order.shippingAddress.fullName}</Typography><Typography variant="caption" color="text.secondary">{customer?.email ?? order.shippingAddress.phone}</Typography></TableCell><TableCell>{order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s)</TableCell><TableCell><Typography fontWeight={750}>{money.format(order.totalAmount)}</Typography></TableCell><TableCell><Chip size="small" label={`${order.paymentMethod} · ${order.paymentStatus}`} color={order.paymentStatus === "paid" ? "success" : "default"} sx={{ textTransform: "capitalize" }} /></TableCell><TableCell><TextField select size="small" value={order.orderStatus} disabled={order.orderStatus === "cancelled" || update.isPending} onChange={(e) => update.mutate({ id: order._id, status: e.target.value })} sx={{ minWidth: 140, "& .MuiSelect-select": { textTransform: "capitalize" } }}>{statuses.map((status) => <MenuItem key={status} value={status} disabled={order.orderStatus === "delivered" && status !== "delivered"}><Chip size="small" label={status} color={statusColor(status)} sx={{ textTransform: "capitalize" }} /></MenuItem>)}</TextField></TableCell></TableRow>; })}</TableBody></Table></TableContainer> : <Stack alignItems="center" sx={{ py: 10 }}><Typography variant="h6">No orders yet</Typography><Typography color="text.secondary">Customer orders will appear here.</Typography></Stack>}</Paper>
  </Stack>;
}
