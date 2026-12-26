// src/components/dashboard/VendorDashboards.jsx
import React2, { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import {
  LineChart as LineChart2,
  Line as Line2,
  AreaChart as AreaChart2,
  Area as Area2,
  BarChart as BarChart2,
  Bar as Bar2,
  PieChart as PieChart2,
  Pie as Pie2,
  Cell as Cell2,
  RadarChart as RadarChart2,
  PolarGrid as PolarGrid2,
  PolarAngleAxis as PolarAngleAxis2,
  PolarRadiusAxis as PolarRadiusAxis2,
  Radar as Radar2,
  XAxis as XAxis2,
  YAxis as YAxis2,
  CartesianGrid as CartesianGrid2,
  Tooltip as Tooltip2,
  Legend as Legend2,
  ResponsiveContainer as ResponsiveContainer2
} from "recharts";
import {
  LayoutDashboard as LayoutDashboard2,
  Users as Users2,
  DollarSign as DollarSign2,
  BedDouble as BedDouble2,
  Clock as Clock2,
  CalendarCheck as CalendarCheck2,
  Stethoscope as Stethoscope2,
  FileText as FileText2,
  Star as Star2,
  Pill as Pill2,
  FlaskConical as FlaskConical2,
  Activity as Activity2,
  TrendingUp as TrendingUp2,
  TrendingDown as TrendingDown2,
  Bell as Bell2,
  Search as Search2,
  Plus as Plus2,
  Package as Package2,
  AlertTriangle as AlertTriangle2,
  CheckCircle2 as CheckCircle22,
  UserCog as UserCog2,
  ClipboardList as ClipboardList2,
  Beaker as Beaker2,
  Menu as Menu2,
  X as X2,
  HeartPulse as HeartPulse2,
  Syringe as Syringe2,
  ChevronRight as ChevronRight2,
  Settings as Settings2,
  ShieldCheck as ShieldCheck2,
  UserPlus as UserPlus2,
  Upload as Upload2,
  Activity as ActivityIcon2,
  Droplet as Droplet2,
  Scale as Scale2,
  Eye as Eye2,
  CheckCircle as CheckCircle3,
  XCircle as XCircle2,
  RefreshCw as RefreshCw2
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

// src/components/dashboard/ui.jsx
import React from "react";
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
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var C = {
  primary: "#6FB3B5",
  secondary: "#DCE8EE",
  accent: "#9BD3D5",
  bg: "#F4F6F8",
  card: "#FFFFFF",
  text: "#2F3A40",
  muted: "#7A8A92",
  up: "#5C9E7E",
  down: "#C97B63",
  primaryDark: "#4E8C8E"
};
var font = "'Manrope','Segoe UI',system-ui,-apple-system,sans-serif";
var numFont = "'Inter','Segoe UI',system-ui,-apple-system,sans-serif";
function MetricCard({ m }) {
  const Icon = m.icon;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        background: C.card,
        borderRadius: 14,
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        boxShadow: "0 1px 2px rgba(47,58,64,0.06)",
        borderTop: `3px solid ${C.primary}`,
        minWidth: 0
      },
      children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
          /* @__PURE__ */ jsx("span", { style: { color: C.muted, fontSize: 13, fontWeight: 600, letterSpacing: 0.2 }, children: m.label }),
          /* @__PURE__ */ jsx(
            "div",
            {
              style: {
                width: 32,
                height: 32,
                borderRadius: 10,
                background: C.secondary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              },
              children: /* @__PURE__ */ jsx(Icon, { size: 16, color: C.primaryDark })
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontFamily: numFont, fontSize: 24, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }, children: m.value }),
          m.change && /* @__PURE__ */ jsxs(
            "span",
            {
              style: {
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
                fontSize: 12,
                fontWeight: 700,
                color: m.up ? C.up : C.down
              },
              children: [
                m.up ? /* @__PURE__ */ jsx(TrendingUp, { size: 12 }) : /* @__PURE__ */ jsx(TrendingDown, { size: 12 }),
                m.change
              ]
            }
          )
        ] })
      ]
    }
  );
}
function Panel({ title, subtitle, children, span }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      style: {
        background: C.card,
        borderRadius: 14,
        padding: "18px 20px 12px",
        boxShadow: "0 1px 2px rgba(47,58,64,0.06)",
        gridColumn: span ? `span ${span}` : void 0,
        minWidth: 0
      },
      children: [
        /* @__PURE__ */ jsxs("div", { style: { marginBottom: 10 }, children: [
          /* @__PURE__ */ jsx("h3", { style: { margin: 0, fontSize: 14.5, fontWeight: 700, color: C.text }, children: title }),
          subtitle && /* @__PURE__ */ jsx("p", { style: { margin: "2px 0 0", fontSize: 12, color: C.muted }, children: subtitle })
        ] }),
        children
      ]
    }
  );
}
var PAYMENT_STATUS_COLORS = {
  succeeded: { bg: "#E3F0E9", fg: C.up },
  pending: { bg: C.secondary, fg: C.primaryDark },
  failed: { bg: "#F6E3DE", fg: C.down },
  refunded: { bg: "#ECEFF1", fg: C.muted }
};
function ChartEmpty({ label = "No data yet" }) {
  return /* @__PURE__ */ jsx("div", { style: { height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 13 }, children: label });
}
var tooltipStyle = {
  contentStyle: { borderRadius: 10, border: `1px solid ${C.secondary}`, fontSize: 12, fontFamily: font },
  labelStyle: { color: C.text, fontWeight: 700 }
};
function LineC({ data, xKey, yKey, color = C.primary, unit = "" }) {
  return /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 220, children: /* @__PURE__ */ jsxs(LineChart, { data, margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
    /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
    /* @__PURE__ */ jsx(XAxis, { dataKey: xKey, tick: { fontSize: 11, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
    /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 11, fill: C.muted }, axisLine: false, tickLine: false }),
    /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle, formatter: (v) => [`${v}${unit}`, ""] }),
    /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: yKey, stroke: color, strokeWidth: 2.5, dot: { r: 3, fill: color }, activeDot: { r: 5 } })
  ] }) });
}
function BarC({ data, xKey, yKey, color = C.primary, horizontal = false }) {
  return /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: horizontal ? Math.max(180, data.length * 42) : 220, children: /* @__PURE__ */ jsxs(
    BarChart,
    {
      data,
      layout: horizontal ? "vertical" : "horizontal",
      margin: { top: 5, right: 16, left: horizontal ? 10 : -18, bottom: 0 },
      children: [
        /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, horizontal: !horizontal, vertical: horizontal }),
        horizontal ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(XAxis, { type: "number", tick: { fontSize: 11, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx(YAxis, { type: "category", dataKey: xKey, width: 100, tick: { fontSize: 11, fill: C.text }, axisLine: false, tickLine: false })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(XAxis, { dataKey: xKey, tick: { fontSize: 11, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 11, fill: C.muted }, axisLine: false, tickLine: false })
        ] }),
        /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
        /* @__PURE__ */ jsx(Bar, { dataKey: yKey, fill: color, radius: horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0], maxBarSize: 28 })
      ]
    }
  ) });
}
var PIE_COLORS = [C.primary, C.accent, "#B7DCDD", C.primaryDark, C.secondary, "#89A9AB"];
function PieC({ data, nameKey, valueKey, donut = true }) {
  return /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 230, children: /* @__PURE__ */ jsxs(PieChart, { children: [
    /* @__PURE__ */ jsx(
      Pie,
      {
        data,
        dataKey: valueKey,
        nameKey,
        cx: "50%",
        cy: "48%",
        innerRadius: donut ? 52 : 0,
        outerRadius: 82,
        paddingAngle: 2,
        children: data.map((_, i) => /* @__PURE__ */ jsx(Cell, { fill: PIE_COLORS[i % PIE_COLORS.length] }, i))
      }
    ),
    /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
    /* @__PURE__ */ jsx(
      Legend,
      {
        verticalAlign: "bottom",
        height: 30,
        iconType: "circle",
        iconSize: 8,
        formatter: (v) => /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.muted }, children: v })
      }
    )
  ] }) });
}
function QuickActions({ actions }) {
  return /* @__PURE__ */ jsx(Panel, { title: "Quick actions", children: /* @__PURE__ */ jsx("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8 }, children: actions.map((a, i) => /* @__PURE__ */ jsxs(
    "button",
    {
      onClick: a.onClick,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 16px",
        background: C.bg,
        border: `1px solid ${C.secondary}`,
        borderRadius: 10,
        fontFamily: font,
        fontSize: 13,
        fontWeight: 600,
        color: C.text,
        cursor: "pointer",
        textAlign: "left",
        width: "100%"
      },
      onMouseEnter: (e) => e.currentTarget.style.background = C.secondary,
      onMouseLeave: (e) => e.currentTarget.style.background = C.bg,
      children: [
        /* @__PURE__ */ jsx(a.icon, { size: 15, color: C.primaryDark }),
        a.label,
        /* @__PURE__ */ jsx(ChevronRight, { size: 14, color: C.muted, style: { marginLeft: "auto" } })
      ]
    },
    i
  )) }) });
}
var grid = (cols) => ({
  display: "grid",
  gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
  gap: 16
});

// src/components/dashboard/VendorDashboards.jsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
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
    return /* @__PURE__ */ jsx2("div", { style: { padding: 40, textAlign: "center", color: C.muted }, children: "Loading dashboard\u2026" });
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
    { label: "Bookings today", value: ov.orders?.today ?? 0, icon: CalendarCheck2 },
    { label: "This week", value: ov.orders?.thisWeek ?? 0, icon: Clock2 },
    { label: "Pending actions", value: ov.orders?.pendingActions ?? 0, icon: AlertTriangle2 },
    { label: "Revenue this month", value: `PKR ${Math.round(ov.revenue?.thisMonth || 0).toLocaleString()}`, icon: DollarSign2 },
    { label: "Tests listed", value: d.tests.length, icon: FlaskConical2 },
    { label: "Avg. rating", value: (ov.reviews?.averageRating || 0).toFixed(1), icon: Star2 }
  ];
  return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    /* @__PURE__ */ jsx2("div", { style: grid(3), className: "responsive-grid-6", children: metrics.map((m, i) => /* @__PURE__ */ jsx2(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx2(Panel, { title: "Revenue trend", subtitle: "Daily booking revenue, last 30 days", children: revenueTrend.length ? /* @__PURE__ */ jsx2(LineC, { data: revenueTrend, xKey: "m", yKey: "v", color: C.primaryDark }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Daily bookings", subtitle: "Orders per day, last 30 days", children: bookingsTrend.length ? /* @__PURE__ */ jsx2(BarC, { data: bookingsTrend, xKey: "d", yKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Test categories", subtitle: "Your listed tests by category", children: testTypes.length ? /* @__PURE__ */ jsx2(PieC, { data: testTypes, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, { label: "No tests listed yet" }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Recent reviews", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.reviews.length === 0 && /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "No reviews yet." }),
        d.reviews.map((r, i) => /* @__PURE__ */ jsxs2("div", { style: { paddingBottom: 10, borderBottom: i < d.reviews.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
          /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            /* @__PURE__ */ jsx2(Star2, { size: 13, color: "#EAB308", fill: "#EAB308" }),
            /* @__PURE__ */ jsx2("span", { style: { fontSize: 12.5, fontWeight: 700, color: C.text }, children: Number(r.rating || 0).toFixed(1) }),
            /* @__PURE__ */ jsx2("span", { style: { fontSize: 11.5, color: C.muted }, children: r.userId?.name || "Patient" })
          ] }),
          r.comment && /* @__PURE__ */ jsx2("p", { style: { margin: "4px 0 0", fontSize: 12, color: C.muted }, children: r.comment })
        ] }, r._id || i))
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs2("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx2("div", { style: { gridColumn: "span 2" }, className: "responsive-span-2", children: /* @__PURE__ */ jsx2(Panel, { title: "Recent bookings", subtitle: "Latest lab orders for your laboratory", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column" }, children: [
        d.orders.length === 0 && /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: "No bookings yet." }),
        d.orders.map((o, i) => {
          const so = o.subOrders?.[0] || {};
          const items = (so.items || []).map((it) => it.name).join(", ");
          const status = so.bookingStatus || o.status || "booked";
          return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderBottom: i < d.orders.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: o.orderNumber }),
              /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: [
                o.userId?.name || "Patient",
                o.profileId?.name ? ` \xB7 ${o.profileId.name}` : "",
                items ? ` \xB7 ${items}` : ""
              ] })
            ] }),
            /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, textTransform: "capitalize", whiteSpace: "nowrap" }, children: String(status).replace(/_/g, " ") }),
            /* @__PURE__ */ jsxs2("span", { style: { fontFamily: numFont, fontSize: 12, fontWeight: 700, color: C.text, whiteSpace: "nowrap" }, children: [
              "PKR ",
              Number(so.totalAmount ?? o.totalAmount ?? 0).toLocaleString()
            ] })
          ] }, o._id);
        })
      ] }) }) }),
      /* @__PURE__ */ jsx2(
        QuickActions,
        {
          actions: [
            { icon: Package2, label: "Manage Lab Tests", onClick: onManageTests },
            { icon: ClipboardList2, label: "View bookings", onClick: () => navigate("/lab/orders") },
            { icon: FlaskConical2, label: "Refresh", onClick: () => window.location.reload() }
          ]
        }
      )
    ] })
  ] });
}
function LabDashboard() {
  const [showTests, setShowTests] = useState(false);
  return showTests ? /* @__PURE__ */ jsxs2("div", { style: { background: C.card, borderRadius: 12, padding: 24 }, children: [
    /* @__PURE__ */ jsx2("div", { style: { marginBottom: 16 }, children: /* @__PURE__ */ jsx2(
      "button",
      {
        onClick: () => setShowTests(false),
        style: { padding: "8px 16px", background: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: C.text },
        children: "\u2190 Back to Dashboard"
      }
    ) }),
    /* @__PURE__ */ jsx2(LabTestManagement, {})
  ] }) : /* @__PURE__ */ jsx2(LabOverview, { onManageTests: () => setShowTests(true) });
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
    return /* @__PURE__ */ jsx2("div", { style: { padding: 40, textAlign: "center", color: C.muted }, children: "Loading dashboard\u2026" });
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
    { label: "Orders today", value: ov.orders?.today ?? 0, icon: Package2 },
    { label: "This week", value: ov.orders?.thisWeek ?? 0, icon: Clock2 },
    { label: "Pending actions", value: ov.orders?.pendingActions ?? 0, icon: AlertTriangle2 },
    { label: "Revenue this month", value: `PKR ${Math.round(ov.revenue?.thisMonth || 0).toLocaleString()}`, icon: DollarSign2 },
    { label: "Products listed", value: d.products.length, icon: Pill2 },
    { label: "Avg. rating", value: (ov.reviews?.averageRating || 0).toFixed(1), icon: Star2 }
  ];
  return /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: showProductManagement ? /* @__PURE__ */ jsxs2("div", { style: { background: C.card, borderRadius: 12, padding: 24 }, children: [
    /* @__PURE__ */ jsxs2("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx2("h2", { style: { margin: 0, fontSize: 20, fontWeight: 700, color: C.text }, children: "Product Management" }),
      /* @__PURE__ */ jsx2(
        "button",
        {
          onClick: () => setShowProductManagement(false),
          style: { padding: "8px 16px", background: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: C.text },
          children: "\u2190 Back to Dashboard"
        }
      )
    ] }),
    /* @__PURE__ */ jsx2(ProductManagement, {})
  ] }) : /* @__PURE__ */ jsxs2(Fragment2, { children: [
    /* @__PURE__ */ jsx2("div", { style: grid(3), className: "responsive-grid-6", children: metrics.map((m, i) => /* @__PURE__ */ jsx2(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx2(Panel, { title: "Revenue trend", subtitle: "Daily order revenue, last 30 days", children: revenueTrend.length ? /* @__PURE__ */ jsx2(LineC, { data: revenueTrend, xKey: "m", yKey: "v", color: C.primaryDark }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Daily orders", subtitle: "Orders per day, last 30 days", children: ordersTrend.length ? /* @__PURE__ */ jsx2(BarC, { data: ordersTrend, xKey: "d", yKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Category distribution", subtitle: "Your products by category", children: categoryDist.length ? /* @__PURE__ */ jsx2(PieC, { data: categoryDist, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, { label: "No products listed yet" }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Inventory status", subtitle: "Stock level across products", children: d.products.length ? /* @__PURE__ */ jsx2(BarC, { data: stockDist, xKey: "n", yKey: "v", horizontal: true, color: C.accent }) : /* @__PURE__ */ jsx2(ChartEmpty, { label: "No products listed yet" }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Top products", subtitle: "Units ordered recently", children: topProducts.length ? /* @__PURE__ */ jsx2(BarC, { data: topProducts, xKey: "n", yKey: "v", horizontal: true }) : /* @__PURE__ */ jsx2(ChartEmpty, { label: "No orders yet" }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Low stock alerts", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.lowStock.length === 0 && /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "No low stock items." }),
        d.lowStock.slice(0, 6).map((p) => /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
          /* @__PURE__ */ jsx2(AlertTriangle2, { size: 15, color: C.down }),
          /* @__PURE__ */ jsxs2("div", { children: [
            /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text }, children: p.name }),
            /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: [
              p.stock,
              " unit",
              p.stock === 1 ? "" : "s",
              " left"
            ] })
          ] })
        ] }, p._id))
      ] }) })
    ] }),
    /* @__PURE__ */ jsx2(
      QuickActions,
      {
        actions: [
          { icon: Package2, label: "Manage Products", onClick: () => setShowProductManagement(true) },
          { icon: ClipboardList2, label: "View orders", onClick: () => navigate("/pharmacy/orders") },
          { icon: FileText2, label: "View Prescriptions", onClick: () => navigate("/prescriptions") }
        ]
      }
    ),
    /* @__PURE__ */ jsxs2("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx2(Panel, { title: "Expiry tracking", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.nearExpiry.length === 0 && /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "Nothing expiring soon." }),
        d.nearExpiry.slice(0, 6).map((p) => /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
          /* @__PURE__ */ jsx2("span", { style: { fontSize: 13, color: C.text }, children: p.name }),
          /* @__PURE__ */ jsx2("span", { style: { fontSize: 11.5, color: C.muted }, children: daysToExpiry(p.expiryDate) <= 0 ? "Expires today" : `Expires in ${daysToExpiry(p.expiryDate)} days` })
        ] }, p._id))
      ] }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Recent orders", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column" }, children: [
        d.orders.length === 0 && /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: "No orders yet." }),
        d.orders.slice(0, 6).map((o, i) => {
          const so = o.subOrders?.[0] || {};
          const status = so.orderStatus || o.status || "placed";
          return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: i < Math.min(d.orders.length, 6) - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { minWidth: 0 }, children: [
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: o.orderNumber }),
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: o.userId?.name || "Customer" })
            ] }),
            /* @__PURE__ */ jsxs2("div", { style: { textAlign: "right" }, children: [
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, textTransform: "capitalize", whiteSpace: "nowrap" }, children: String(status).replace(/_/g, " ") }),
              /* @__PURE__ */ jsxs2("p", { style: { margin: "4px 0 0", fontFamily: numFont, fontSize: 12, fontWeight: 700, color: C.text }, children: [
                "PKR ",
                Number(so.totalAmount ?? o.totalAmount ?? 0).toLocaleString()
              ] })
            ] })
          ] }, o._id);
        })
      ] }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Recent reviews", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: [
        d.reviews.length === 0 && /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }, children: "No reviews yet." }),
        d.reviews.map((r, i) => /* @__PURE__ */ jsxs2("div", { style: { paddingBottom: 10, borderBottom: i < d.reviews.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: [
          /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
            /* @__PURE__ */ jsx2(Star2, { size: 13, color: "#EAB308", fill: "#EAB308" }),
            /* @__PURE__ */ jsx2("span", { style: { fontSize: 12.5, fontWeight: 700, color: C.text }, children: Number(r.rating || 0).toFixed(1) }),
            /* @__PURE__ */ jsx2("span", { style: { fontSize: 11.5, color: C.muted }, children: r.userId?.name || "Customer" })
          ] }),
          r.comment && /* @__PURE__ */ jsx2("p", { style: { margin: "4px 0 0", fontSize: 12, color: C.muted }, children: r.comment })
        ] }, r._id || i))
      ] }) })
    ] })
  ] }) });
}
export {
  LabDashboard,
  PharmacyDashboard
};
