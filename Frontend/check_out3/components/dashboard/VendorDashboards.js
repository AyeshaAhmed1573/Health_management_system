// src/components/dashboard/VendorDashboards.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "../node_modules/wouter/src/index.js";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import {
  LayoutDashboard,
  Users,
  DollarSign,
  BedDouble,
  Clock,
  CalendarCheck,
  Stethoscope,
  FileText,
  Star,
  Pill,
  FlaskConical,
  Activity,
  TrendingUp,
  TrendingDown,
  Bell,
  Search,
  Plus,
  Package,
  AlertTriangle,
  CheckCircle2,
  UserCog,
  ClipboardList,
  Beaker,
  Menu,
  X,
  HeartPulse,
  Syringe,
  ChevronRight,
  Settings,
  ShieldCheck,
  UserPlus,
  Upload,
  Activity as ActivityIcon,
  Droplet,
  Scale,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { patientProfilesApi, healthReadingsApi, notificationsApi, reportsApi, doctorDashboardApi, paymentsApi, prescriptionsApi, appointmentsApi } from "@/lib/api";
import QuickActionUploadReport from "@/components/reports/QuickActionUploadReport";
import AddHealthReadingModal from "@/components/health/AddHealthReadingModal";
import ProductManagement from "@/pages/ProductManagement";
import LabTestManagement from "@/pages/LabTestManagement";
import AIInsightsPanel from "@/components/health/AIInsightsPanel";
import LogoutButton from "@/components/ui/LogoutButton";
import { openProtectedFile } from "@/lib/session";
import { getSocket } from "@/lib/socket";
import { friendlyError } from "../lib/errors";
import { C, font, numFont, patient, MetricCard, Panel, PAYMENT_KIND_LABELS, PAYMENT_STATUS_COLORS, ChartEmpty, tooltipStyle, LineC, AreaC, BarC, PIE_COLORS, PieC, RadarC, ListPanel, ORDER_STEPS, OrderStatusSteps, QuickActions, grid } from "./ui";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function LabOverview({ onManageTests }) {
  const { token } = useAuth();
  const [, navigate] = useLocation();
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  const [d, setD] = useState({ overview: null, sales: [], orders: [], reviews: [], tests: [] });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!token) return;
    const get = async (path) => {
      try {
        const r = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });
        return r.ok ? (await r.json()).data : null;
      } catch {
        return null;
      }
    };
    (async () => {
      const [overview, sales, orders, reviews, tests] = await Promise.all([
        get("/dashboard/overview"),
        get("/dashboard/sales-chart?period=30d"),
        get("/dashboard/recent-orders?limit=8"),
        get("/dashboard/recent-reviews?limit=5"),
        get("/lab-tests/tests?limit=100")
      ]);
      setD({
        overview,
        sales: sales || [],
        orders: orders || [],
        reviews: reviews || [],
        tests: tests?.tests || []
      });
      setLoading(false);
    })();
  }, [token]);
  if (loading) {
    return /* @__PURE__ */ jsx("div", { style: { padding: 40, textAlign: "center", color: C.muted }, children: "Loading dashboard\u2026" });
  }
  const ov = d.overview || {};
  const revenueTrend = d.sales.map((s) => ({ m: String(s._id).slice(5), v: s.revenue }));
  const bookingsTrend = d.sales.map((s) => ({ d: String(s._id).slice(5), v: s.orders }));
  const categoryCounts = {};
  d.tests.forEach((t) => {
    const c = t.category || "Other";
    categoryCounts[c] = (categoryCounts[c] || 0) + 1;
  });
  const testTypes = Object.entries(categoryCounts).map(([n, v]) => ({ n, v }));
  const metrics = [
    { label: "Bookings today", value: ov.orders?.today ?? 0, icon: CalendarCheck },
    { label: "This week", value: ov.orders?.thisWeek ?? 0, icon: Clock },
    { label: "Pending actions", value: ov.orders?.pendingActions ?? 0, icon: AlertTriangle },
    { label: "Revenue this month", value: `PKR ${Math.round(ov.revenue?.thisMonth || 0).toLocaleString()}`, icon: DollarSign },
    { label: "Tests listed", value: d.tests.length, icon: FlaskConical },
    { label: "Avg. rating", value: (ov.reviews?.averageRating || 0).toFixed(1), icon: Star }
  ];
  return /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    /* @__PURE__ */ jsx("div", { style: grid(3), className: "responsive-grid-6", children: metrics.map((m, i) => /* @__PURE__ */ jsx(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx(Panel, { title: "Revenue trend", subtitle: "Daily booking revenue, last 30 days", children: revenueTrend.length ? /* @__PURE__ */ jsx(LineC, { data: revenueTrend, xKey: "m", yKey: "v", color: C.primaryDark }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Daily bookings", subtitle: "Orders per day, last 30 days", children: bookingsTrend.length ? /* @__PURE__ */ jsx(BarC, { data: bookingsTrend, xKey: "d", yKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Test categories", subtitle: "Your listed tests by category", children: testTypes.length ? /* @__PURE__ */ jsx(PieC, { data: testTypes, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, { label: "No tests listed yet" }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Recent reviews", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.reviews.length === 0 && /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "No reviews yet." }),
        d.reviews.map((r, i) => /* @__PURE__ */ jsxs("div", { style: { paddingBottom: 10, borderBottom: i < d.reviews.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            /* @__PURE__ */ jsx(Star, { size: 13, color: "#EAB308", fill: "#EAB308" }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 12.5, fontWeight: 700, color: C.text }, children: Number(r.rating || 0).toFixed(1) }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: C.muted }, children: r.userId?.name || "Patient" })
          ] }),
          r.comment && /* @__PURE__ */ jsx("p", { style: { margin: "4px 0 0", fontSize: 12, color: C.muted }, children: r.comment })
        ] }, r._id || i))
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx("div", { style: { gridColumn: "span 2" }, className: "responsive-span-2", children: /* @__PURE__ */ jsx(Panel, { title: "Recent bookings", subtitle: "Latest lab orders for your laboratory", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column" }, children: [
        d.orders.length === 0 && /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: "No bookings yet." }),
        d.orders.map((o, i) => {
          const so = o.subOrders?.[0] || {};
          const items = (so.items || []).map((it) => it.name).join(", ");
          const status = so.bookingStatus || o.status || "booked";
          return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderBottom: i < d.orders.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
            /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: o.orderNumber }),
              /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: [
                o.userId?.name || "Patient",
                o.profileId?.name ? ` \xB7 ${o.profileId.name}` : "",
                items ? ` \xB7 ${items}` : ""
              ] })
            ] }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, textTransform: "capitalize", whiteSpace: "nowrap" }, children: String(status).replace(/_/g, " ") }),
            /* @__PURE__ */ jsxs("span", { style: { fontFamily: numFont, fontSize: 12, fontWeight: 700, color: C.text, whiteSpace: "nowrap" }, children: [
              "PKR ",
              Number(so.totalAmount ?? o.totalAmount ?? 0).toLocaleString()
            ] })
          ] }, o._id);
        })
      ] }) }) }),
      /* @__PURE__ */ jsx(
        QuickActions,
        {
          actions: [
            { icon: Package, label: "Manage Lab Tests", onClick: onManageTests },
            { icon: ClipboardList, label: "View bookings", onClick: () => navigate("/lab/orders") },
            { icon: FlaskConical, label: "Refresh", onClick: () => window.location.reload() }
          ]
        }
      )
    ] })
  ] });
}
function LabDashboard() {
  const [showTests, setShowTests] = useState(false);
  return showTests ? /* @__PURE__ */ jsxs("div", { style: { background: C.card, borderRadius: 12, padding: 24 }, children: [
    /* @__PURE__ */ jsx("div", { style: { marginBottom: 16 }, children: /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => setShowTests(false),
        style: { padding: "8px 16px", background: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: C.text },
        children: "\u2190 Back to Dashboard"
      }
    ) }),
    /* @__PURE__ */ jsx(LabTestManagement, {})
  ] }) : /* @__PURE__ */ jsx(LabOverview, { onManageTests: () => setShowTests(true) });
}
function PharmacyDashboard() {
  const [, navigate] = useLocation();
  const { token } = useAuth();
  const [showProductManagement, setShowProductManagement] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  const [d, setD] = useState({
    overview: null,
    sales: [],
    orders: [],
    reviews: [],
    lowStock: [],
    nearExpiry: [],
    products: []
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!token) return;
    const get = async (path) => {
      try {
        const r = await fetch(`${API_BASE_URL}${path}`, { headers: { Authorization: `Bearer ${token}` } });
        return r.ok ? (await r.json()).data : null;
      } catch {
        return null;
      }
    };
    (async () => {
      const [overview, sales, orders, reviews, lowStock, nearExpiry, products] = await Promise.all([
        get("/dashboard/overview"),
        get("/dashboard/sales-chart?period=30d"),
        get("/dashboard/recent-orders?limit=8"),
        get("/dashboard/recent-reviews?limit=5"),
        get("/products/alerts/low-stock"),
        get("/products/alerts/near-expiry"),
        get("/products?limit=100")
      ]);
      setD({
        overview,
        sales: sales || [],
        orders: orders || [],
        reviews: reviews || [],
        lowStock: lowStock || [],
        nearExpiry: nearExpiry || [],
        products: products?.products || []
      });
      setLoading(false);
    })();
  }, [token]);
  if (loading) {
    return /* @__PURE__ */ jsx("div", { style: { padding: 40, textAlign: "center", color: C.muted }, children: "Loading dashboard\u2026" });
  }
  const ov = d.overview || {};
  const revenueTrend = d.sales.map((s) => ({ m: String(s._id).slice(5), v: s.revenue }));
  const ordersTrend = d.sales.map((s) => ({ d: String(s._id).slice(5), v: s.orders }));
  const categoryCounts = {};
  d.products.forEach((p) => {
    const c = p.category || "Other";
    categoryCounts[c] = (categoryCounts[c] || 0) + 1;
  });
  const categoryDist = Object.entries(categoryCounts).map(([n, v]) => ({ n, v }));
  const stockDist = [
    { n: "In stock", v: d.products.filter((p) => p.stock > (p.lowStockThreshold || 0)).length },
    { n: "Low stock", v: d.products.filter((p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 0)).length },
    { n: "Out of stock", v: d.products.filter((p) => p.stock === 0).length }
  ];
  const topProductsMap = {};
  d.orders.forEach(
    (o) => (o.subOrders || []).forEach(
      (so) => (so.items || []).forEach((it) => {
        topProductsMap[it.name] = (topProductsMap[it.name] || 0) + (it.quantity || 0);
      })
    )
  );
  const topProducts = Object.entries(topProductsMap).map(([n, v]) => ({ n, v })).sort((a, b) => b.v - a.v).slice(0, 6);
  const daysToExpiry = (date) => Math.ceil((new Date(date) - Date.now()) / 864e5);
  const metrics = [
    { label: "Orders today", value: ov.orders?.today ?? 0, icon: Package },
    { label: "This week", value: ov.orders?.thisWeek ?? 0, icon: Clock },
    { label: "Pending actions", value: ov.orders?.pendingActions ?? 0, icon: AlertTriangle },
    { label: "Revenue this month", value: `PKR ${Math.round(ov.revenue?.thisMonth || 0).toLocaleString()}`, icon: DollarSign },
    { label: "Products listed", value: d.products.length, icon: Pill },
    { label: "Avg. rating", value: (ov.reviews?.averageRating || 0).toFixed(1), icon: Star }
  ];
  return /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: showProductManagement ? /* @__PURE__ */ jsxs("div", { style: { background: C.card, borderRadius: 12, padding: 24 }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx("h2", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: C.text }, children: "Product Management" }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setShowProductManagement(false),
          style: { padding: "8px 16px", background: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: C.text },
          children: "\u2190 Back to Dashboard"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(ProductManagement, {})
  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { style: grid(3), className: "responsive-grid-6", children: metrics.map((m, i) => /* @__PURE__ */ jsx(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx(Panel, { title: "Revenue trend", subtitle: "Daily order revenue, last 30 days", children: revenueTrend.length ? /* @__PURE__ */ jsx(LineC, { data: revenueTrend, xKey: "m", yKey: "v", color: C.primaryDark }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Daily orders", subtitle: "Orders per day, last 30 days", children: ordersTrend.length ? /* @__PURE__ */ jsx(BarC, { data: ordersTrend, xKey: "d", yKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Category distribution", subtitle: "Your products by category", children: categoryDist.length ? /* @__PURE__ */ jsx(PieC, { data: categoryDist, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, { label: "No products listed yet" }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Inventory status", subtitle: "Stock level across products", children: d.products.length ? /* @__PURE__ */ jsx(BarC, { data: stockDist, xKey: "n", yKey: "v", horizontal: true, color: C.accent }) : /* @__PURE__ */ jsx(ChartEmpty, { label: "No products listed yet" }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Top products", subtitle: "Units ordered recently", children: topProducts.length ? /* @__PURE__ */ jsx(BarC, { data: topProducts, xKey: "n", yKey: "v", horizontal: true }) : /* @__PURE__ */ jsx(ChartEmpty, { label: "No orders yet" }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Low stock alerts", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.lowStock.length === 0 && /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "No low stock items." }),
        d.lowStock.slice(0, 6).map((p) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
          /* @__PURE__ */ jsx(AlertTriangle, { size: 15, color: C.down }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text }, children: p.name }),
            /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: [
              p.stock,
              " unit",
              p.stock === 1 ? "" : "s",
              " left"
            ] })
          ] })
        ] }, p._id))
      ] }) })
    ] }),
    /* @__PURE__ */ jsx(
      QuickActions,
      {
        actions: [
          { icon: Package, label: "Manage Products", onClick: () => setShowProductManagement(true) },
          { icon: ClipboardList, label: "View orders", onClick: () => navigate("/pharmacy/orders") },
          { icon: FileText, label: "View Prescriptions", onClick: () => navigate("/prescriptions") }
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx(Panel, { title: "Expiry tracking", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.nearExpiry.length === 0 && /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "Nothing expiring soon." }),
        d.nearExpiry.slice(0, 6).map((p) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.text }, children: p.name }),
          /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: C.muted }, children: daysToExpiry(p.expiryDate) <= 0 ? "Expires today" : `Expires in ${daysToExpiry(p.expiryDate)} days` })
        ] }, p._id))
      ] }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Recent orders", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column" }, children: [
        d.orders.length === 0 && /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: "No orders yet." }),
        d.orders.slice(0, 6).map((o, i) => {
          const so = o.subOrders?.[0] || {};
          const status = so.orderStatus || o.status || "placed";
          return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: i < Math.min(d.orders.length, 6) - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
            /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
              /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: o.orderNumber }),
              /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: o.userId?.name || "Customer" })
            ] }),
            /* @__PURE__ */ jsxs("div", { style: { textAlign: "right" }, children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, textTransform: "capitalize", whiteSpace: "nowrap" }, children: String(status).replace(/_/g, " ") }),
              /* @__PURE__ */ jsxs("p", { style: { margin: "4px 0 0", fontFamily: numFont, fontSize: 12, fontWeight: 700, color: C.text }, children: [
                "PKR ",
                Number(so.totalAmount ?? o.totalAmount ?? 0).toLocaleString()
              ] })
            ] })
          ] }, o._id);
        })
      ] }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Recent reviews", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.reviews.length === 0 && /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "No reviews yet." }),
        d.reviews.map((r, i) => /* @__PURE__ */ jsxs("div", { style: { paddingBottom: 10, borderBottom: i < d.reviews.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            /* @__PURE__ */ jsx(Star, { size: 13, color: "#EAB308", fill: "#EAB308" }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 12.5, fontWeight: 700, color: C.text }, children: Number(r.rating || 0).toFixed(1) }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: C.muted }, children: r.userId?.name || "Customer" })
          ] }),
          r.comment && /* @__PURE__ */ jsx("p", { style: { margin: "4px 0 0", fontSize: 12, color: C.muted }, children: r.comment })
        ] }, r._id || i))
      ] }) })
    ] })
  ] }) });
}
export {
  LabDashboard,
  PharmacyDashboard
};
