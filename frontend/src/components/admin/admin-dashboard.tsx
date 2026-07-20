"use client";

import AdminPanelSettingsRounded from "@mui/icons-material/AdminPanelSettingsRounded";
import CategoryOutlined from "@mui/icons-material/CategoryOutlined";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import LogoutRounded from "@mui/icons-material/LogoutRounded";
import MenuRounded from "@mui/icons-material/MenuRounded";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
import PeopleOutlineRounded from "@mui/icons-material/PeopleOutlineRounded";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import { useQuery } from "@tanstack/react-query";
import {
  Alert, AppBar, Avatar, Badge, Box, Divider, Drawer, IconButton, InputAdornment,
  List, ListItemButton, ListItemIcon, Toolbar,
  Tooltip, useMediaQuery, useTheme,
} from "@mui/material";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { api } from "@/lib/api";
import AdminOverview from "./admin-overview";
import { CategoriesPanel, ProductsPanel } from "./catalog-panels";
import { OrdersPanel, UsersPanel } from "./operations-panels";
import Stack from "./admin-stack";
import Typography from "./admin-typography";
import ListItemText from "./admin-list-item-text";
import TextField from "./admin-text-field";

type Section = "overview" | "products" | "categories" | "orders" | "users";
const drawerWidth = 254;
const navigation: Array<{ id: Section; label: string; icon: typeof DashboardRounded }> = [
  { id: "overview", label: "Overview", icon: DashboardRounded },
  { id: "products", label: "Products", icon: Inventory2Outlined },
  { id: "categories", label: "Categories", icon: CategoryOutlined },
  { id: "orders", label: "Orders", icon: ShoppingBagOutlined },
  { id: "users", label: "Users", icon: PeopleOutlineRounded },
];

export default function AdminDashboard() {
  const { data: session } = useSession();
  const token = session?.accessToken ?? "";
  const role = session?.user?.role ?? "admin";
  const [section, setSection] = useState<Section>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up("lg"));
  const analytics = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: async () => (await api.adminAnalytics(token)).data,
    enabled: Boolean(token),
  });

  const choose = (next: Section) => { setSection(next); setMobileOpen(false); };
  const drawer = <Box sx={{ height: "100%", display: "flex", flexDirection: "column", bgcolor: "#0a1c18", color: "white" }}>
    <Stack direction="row" spacing={1.4} alignItems="center" sx={{ px: 2.5, height: 76 }}><Box sx={{ width: 39, height: 39, borderRadius: 2, bgcolor: "#2dd4bf", color: "#06352d", display: "grid", placeItems: "center" }}><AdminPanelSettingsRounded /></Box><Box><Typography fontWeight={850} lineHeight={1.1}>LuxeCart</Typography><Typography variant="caption" sx={{ color: "rgba(255,255,255,.5)" }}>ADMIN CONSOLE</Typography></Box></Stack>
    <Divider sx={{ borderColor: "rgba(255,255,255,.08)" }} />
    <Typography variant="overline" sx={{ px: 2.5, pt: 3, pb: 1, color: "rgba(255,255,255,.38)", fontWeight: 800, letterSpacing: 1.4 }}>WORKSPACE</Typography>
    <List sx={{ px: 1.25 }}>{navigation.map(({ id, label, icon: Icon }) => <ListItemButton key={id} selected={section === id} onClick={() => choose(id)} sx={{ borderRadius: 2, mb: .5, color: "rgba(255,255,255,.72)", "&.Mui-selected": { bgcolor: "rgba(45,212,191,.15)", color: "#5eead4", "&:hover": { bgcolor: "rgba(45,212,191,.2)" } } }}><ListItemIcon sx={{ minWidth: 40, color: "inherit" }}><Icon /></ListItemIcon><ListItemText primary={label} primaryTypographyProps={{ fontWeight: 700, fontSize: 14 }} /></ListItemButton>)}</List>
    <Box sx={{ mt: "auto", p: 1.5 }}><Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: "rgba(255,255,255,.055)" }}><Stack direction="row" spacing={1.25} alignItems="center"><Avatar sx={{ width: 38, height: 38, bgcolor: "#2dd4bf", color: "#073b33", fontWeight: 800 }}>{session?.user?.name?.[0]?.toUpperCase() ?? "A"}</Avatar><Box sx={{ minWidth: 0, flex: 1 }}><Typography noWrap variant="body2" fontWeight={750}>{session?.user?.name ?? "Administrator"}</Typography><Typography noWrap variant="caption" sx={{ color: "rgba(255,255,255,.46)", textTransform: "capitalize" }}>{role}</Typography></Box><Tooltip title="Sign out"><IconButton size="small" sx={{ color: "rgba(255,255,255,.6)" }} onClick={() => signOut({ callbackUrl: "/admin/login" })}><LogoutRounded fontSize="small" /></IconButton></Tooltip></Stack></Box></Box>
  </Box>;

  return <Box sx={{ minHeight: "100vh", bgcolor: "#f5f7f6" }}>
    <Drawer variant={desktop ? "permanent" : "temporary"} open={desktop || mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ width: { lg: drawerWidth }, flexShrink: 0, "& .MuiDrawer-paper": { width: drawerWidth, border: 0 } }}>{drawer}</Drawer>
    <AppBar elevation={0} position="fixed" sx={{ width: { lg: `calc(100% - ${drawerWidth}px)` }, ml: { lg: `${drawerWidth}px` }, bgcolor: "rgba(255,255,255,.92)", color: "text.primary", borderBottom: "1px solid #e5e9e7", backdropFilter: "blur(12px)" }}><Toolbar sx={{ minHeight: "76px!important", gap: 1.5 }}><IconButton onClick={() => setMobileOpen(true)} sx={{ display: { lg: "none" } }}><MenuRounded /></IconButton><TextField size="small" placeholder="Search dashboard" sx={{ display: { xs: "none", sm: "block" }, width: 280, "& .MuiOutlinedInput-root": { bgcolor: "#f5f7f6" } }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRounded color="disabled" /></InputAdornment> }} /><Box sx={{ flex: 1 }} /><Tooltip title="Refresh data"><IconButton onClick={() => analytics.refetch()}><RefreshRounded /></IconButton></Tooltip><IconButton><Badge color="error" variant={analytics.data?.summary.lowStockProducts ? "dot" : "standard"}><NotificationsNoneRounded /></Badge></IconButton><Stack direction="row" spacing={1.25} alignItems="center" sx={{ ml: 1 }}><Avatar sx={{ width: 37, height: 37, bgcolor: "primary.main", fontSize: 15 }}>{session?.user?.name?.[0]?.toUpperCase() ?? "A"}</Avatar><Box sx={{ display: { xs: "none", md: "block" } }}><Typography variant="body2" fontWeight={750}>{session?.user?.name}</Typography><Typography variant="caption" color="text.secondary">Store administrator</Typography></Box></Stack></Toolbar></AppBar>
    <Box component="main" sx={{ ml: { lg: `${drawerWidth}px` }, pt: "76px", minHeight: "100vh" }}><Box sx={{ p: { xs: 2, sm: 3, xl: 4 }, maxWidth: 1600, mx: "auto" }}>{section === "overview" && <><Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "flex-end" }} sx={{ mb: 3 }}><Box><Typography variant="h4" sx={{ fontSize: 30 }}>Dashboard overview</Typography><Typography color="text.secondary" sx={{ mt: .5 }}>Here&apos;s what&apos;s happening across your store.</Typography></Box><Typography variant="body2" color="text.secondary">{new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}</Typography></Stack>{analytics.error && <Alert severity="error" sx={{ mb: 2 }}>{analytics.error.message}</Alert>}<AdminOverview data={analytics.data} loading={analytics.isLoading} /></>}{section === "products" && <ProductsPanel token={token} />}{section === "categories" && <CategoriesPanel token={token} />}{section === "orders" && <OrdersPanel token={token} />}{section === "users" && <UsersPanel token={token} currentRole={role} />}</Box></Box>
  </Box>;
}
