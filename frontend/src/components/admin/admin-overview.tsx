"use client";

import CategoryRounded from "@mui/icons-material/CategoryRounded";
import Inventory2Rounded from "@mui/icons-material/Inventory2Rounded";
import PeopleAltRounded from "@mui/icons-material/PeopleAltRounded";
import ShoppingBagRounded from "@mui/icons-material/ShoppingBagRounded";
import TrendingUpRounded from "@mui/icons-material/TrendingUpRounded";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import { Box, Card, CardContent, Chip, Skeleton } from "@mui/material";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import type { AdminAnalytics, User } from "@/lib/types";
import Stack from "./admin-stack";
import Typography from "./admin-typography";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Filler, Tooltip, Legend);

const money = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });
const monthLabel = (value: string) => new Date(`${value}-01T00:00:00`).toLocaleDateString("en", { month: "short", year: "2-digit" });

function StatusChip({ status }: { status: string }) {
  const colors: Record<string, "default" | "warning" | "info" | "success" | "error"> = {
    pending: "warning", confirmed: "info", processing: "info", shipped: "info", delivered: "success", cancelled: "error",
  };
  return <Chip size="small" label={status} color={colors[status] ?? "default"} sx={{ textTransform: "capitalize", fontWeight: 700 }} />;
}

export default function AdminOverview({ data, loading }: { data?: AdminAnalytics; loading: boolean }) {
  if (loading || !data) {
    return <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", xl: "repeat(4,1fr)" } }}>{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} variant="rounded" height={i < 4 ? 145 : 330} />)}</Box>;
  }

  const cards = [
    { label: "Gross revenue", value: money.format(data.summary.revenue), detail: "Non-cancelled orders", icon: TrendingUpRounded, color: "#0f766e", bg: "#ccfbf1" },
    { label: "Total orders", value: data.summary.totalOrders.toLocaleString(), detail: "All-time orders", icon: ShoppingBagRounded, color: "#2563eb", bg: "#dbeafe" },
    { label: "Customers", value: data.summary.totalUsers.toLocaleString(), detail: `${data.summary.activeUsers} active`, icon: PeopleAltRounded, color: "#7c3aed", bg: "#ede9fe" },
    { label: "Inventory", value: data.summary.totalProducts.toLocaleString(), detail: `${data.summary.lowStockProducts} low stock`, icon: Inventory2Rounded, color: "#c2410c", bg: "#ffedd5" },
  ];

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: "rgba(15,23,42,.07)" } } } } as const;

  return (
    <Stack spacing={3}>
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", xl: "repeat(4,1fr)" } }}>
        {cards.map(({ label, value, detail, icon: Icon, color, bg }) => (
          <Card key={label} variant="outlined" sx={{ borderColor: "#e7ebe9" }}><CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
            <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start" }}><Box><Typography color="text.secondary" variant="body2" fontWeight={650}>{label}</Typography><Typography variant="h4" sx={{ mt: 1, fontWeight: 800, fontSize: 28 }}>{value}</Typography><Typography variant="caption" color="text.secondary">{detail}</Typography></Box><Box sx={{ width: 44, height: 44, borderRadius: 2.5, display: "grid", placeItems: "center", color, bgcolor: bg }}><Icon /></Box></Stack>
          </CardContent></Card>
        ))}
      </Box>

      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "1.8fr 1fr" } }}>
        <Card variant="outlined" sx={{ borderColor: "#e7ebe9" }}><CardContent sx={{ p: 3 }}><Typography variant="h6">Revenue trend</Typography><Typography variant="body2" color="text.secondary">Monthly non-cancelled order value</Typography><Box sx={{ height: 280, mt: 3 }}><Line options={chartOptions} data={{ labels: data.salesByMonth.map((x) => monthLabel(x._id)), datasets: [{ label: "Revenue", data: data.salesByMonth.map((x) => x.revenue), borderColor: "#0f766e", backgroundColor: "rgba(15,118,110,.13)", fill: true, tension: .38, pointRadius: 4 }] }} /></Box></CardContent></Card>
        <Card variant="outlined" sx={{ borderColor: "#e7ebe9" }}><CardContent sx={{ p: 3 }}><Typography variant="h6">Order status</Typography><Typography variant="body2" color="text.secondary">Distribution across the pipeline</Typography><Box sx={{ height: 280, mt: 3 }}><Doughnut options={{ responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { position: "bottom" } } }} data={{ labels: data.ordersByStatus.map((x) => x._id), datasets: [{ data: data.ordersByStatus.map((x) => x.count), backgroundColor: ["#f59e0b", "#3b82f6", "#8b5cf6", "#06b6d4", "#10b981", "#ef4444"], borderWidth: 0 }] }} /></Box></CardContent></Card>
      </Box>

      <Box sx={{ display: "grid", gap: 2.5, gridTemplateColumns: { xs: "1fr", lg: "1fr 1.35fr" } }}>
        <Card variant="outlined" sx={{ borderColor: "#e7ebe9" }}><CardContent sx={{ p: 3 }}><Stack direction="row" sx={{ justifyContent: "space-between" }}><Box><Typography variant="h6">Catalog mix</Typography><Typography variant="body2" color="text.secondary">Products per category</Typography></Box><Stack direction="row" spacing={.75} sx={{ alignItems: "center" }}><CategoryRounded color="primary" /><Typography fontWeight={800}>{data.summary.totalCategories}</Typography></Stack></Stack><Box sx={{ height: 260, mt: 3 }}><Bar options={{ ...chartOptions, indexAxis: "y" as const }} data={{ labels: data.productsByCategory.map((x) => x.name), datasets: [{ label: "Products", data: data.productsByCategory.map((x) => x.count), backgroundColor: "#2dd4bf", borderRadius: 6 }] }} /></Box></CardContent></Card>
        <Card variant="outlined" sx={{ borderColor: "#e7ebe9" }}><CardContent sx={{ p: 3 }}><Typography variant="h6">Recent orders</Typography><Typography variant="body2" color="text.secondary">Latest activity from your customers</Typography><Stack spacing={1} sx={{ mt: 2.5 }}>{data.recentOrders.length ? data.recentOrders.map((order) => { const customer = typeof order.user_id === "string" ? undefined : order.user_id as User; return <Stack key={order._id} direction="row" sx={{ alignItems: "center", justifyContent: "space-between", py: 1.35, borderBottom: "1px solid #edf0ef" }}><Box><Typography fontWeight={750}>{order.orderNumber}</Typography><Typography variant="caption" color="text.secondary">{customer?.name ?? "Customer"} · {new Date(order.createdAt).toLocaleDateString()}</Typography></Box><Stack spacing={.5} sx={{ alignItems: "flex-end" }}><Typography fontWeight={800}>{money.format(order.totalAmount)}</Typography><StatusChip status={order.orderStatus} /></Stack></Stack>; }) : <Box sx={{ py: 7, textAlign: "center" }}><WarningAmberRounded color="disabled" /><Typography color="text.secondary">No orders yet</Typography></Box>}</Stack></CardContent></Card>
      </Box>
    </Stack>
  );
}
