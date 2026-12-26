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
var patient = {
  upcoming: [
    { date: "Dec 15", doctor: "Dr. Amina Raza", type: "Cardiology follow-up" },
    { date: "Dec 22", doctor: "Dr. Sana Iqbal", type: "General check-up" }
  ]
};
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
var PAYMENT_KIND_LABELS = {
  appointment: "Doctor consultation",
  lab_booking: "Laboratory booking",
  pharmacy_order: "Pharmacy order",
  marketplace_order: "Marketplace order"
};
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
function AreaC({ data, xKey, yKey, color = C.primary }) {
  return /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 220, children: /* @__PURE__ */ jsxs(AreaChart, { data, margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: `grad-${yKey}`, x1: "0", y1: "0", x2: "0", y2: "1", children: [
      /* @__PURE__ */ jsx("stop", { offset: "5%", stopColor: color, stopOpacity: 0.35 }),
      /* @__PURE__ */ jsx("stop", { offset: "95%", stopColor: color, stopOpacity: 0.02 })
    ] }) }),
    /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
    /* @__PURE__ */ jsx(XAxis, { dataKey: xKey, tick: { fontSize: 11, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
    /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 11, fill: C.muted }, axisLine: false, tickLine: false }),
    /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
    /* @__PURE__ */ jsx(Area, { type: "monotone", dataKey: yKey, stroke: color, strokeWidth: 2.5, fill: `url(#grad-${yKey})` })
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
function RadarC({ data }) {
  return /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 240, children: /* @__PURE__ */ jsxs(RadarChart, { data, outerRadius: 80, children: [
    /* @__PURE__ */ jsx(PolarGrid, { stroke: C.secondary }),
    /* @__PURE__ */ jsx(PolarAngleAxis, { dataKey: "subject", tick: { fontSize: 10.5, fill: C.muted } }),
    /* @__PURE__ */ jsx(PolarRadiusAxis, { tick: false, axisLine: false }),
    /* @__PURE__ */ jsx(Radar, { dataKey: "v", stroke: C.primary, fill: C.accent, fillOpacity: 0.5 }),
    /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle })
  ] }) });
}
function ListPanel({ title, items, render, action, empty }) {
  return /* @__PURE__ */ jsxs(Panel, { title, children: [
    items.length === 0 && empty ? /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: empty }) : /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: items.map((it, i) => /* @__PURE__ */ jsx("div", { style: { paddingBottom: 10, borderBottom: i < items.length - 1 ? `1px solid ${C.secondary}` : "none" }, children: render(it) }, i)) }),
    action
  ] });
}
var ORDER_STEPS = {
  pharmacy: ["placed", "verified", "packed", "shipped", "delivered"],
  laboratory: ["booked", "sample_collected", "processing", "report_ready"]
};
function OrderStatusSteps({ vendorType, status }) {
  if (status === "cancelled") {
    return /* @__PURE__ */ jsx("span", { style: { display: "inline-block", marginTop: 8, padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: "#F6E3DE", color: C.down }, children: "Cancelled" });
  }
  const steps = ORDER_STEPS[vendorType] || ORDER_STEPS.pharmacy;
  const current = steps.indexOf(status);
  return /* @__PURE__ */ jsx("div", { style: { display: "flex", alignItems: "flex-start", marginTop: 10 }, children: steps.map((s, i) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "flex-start", flex: i < steps.length - 1 ? 1 : "none" }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 54 }, children: [
      /* @__PURE__ */ jsx("div", { style: {
        width: 10,
        height: 10,
        borderRadius: "50%",
        background: i <= current ? C.primary : C.secondary,
        boxShadow: i === current ? `0 0 0 3px ${C.accent}` : "none"
      } }),
      /* @__PURE__ */ jsx("span", { style: { fontSize: 9.5, fontWeight: i === current ? 700 : 500, color: i <= current ? C.text : C.muted, textAlign: "center", textTransform: "capitalize", whiteSpace: "nowrap" }, children: s.replace(/_/g, " ") })
    ] }),
    i < steps.length - 1 && /* @__PURE__ */ jsx("div", { style: { flex: 1, height: 2, background: i < current ? C.primary : C.secondary, margin: "4px 4px 0" } })
  ] }, s)) });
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
export {
  AreaC,
  BarC,
  C,
  ChartEmpty,
  LineC,
  ListPanel,
  MetricCard,
  ORDER_STEPS,
  OrderStatusSteps,
  PAYMENT_KIND_LABELS,
  PAYMENT_STATUS_COLORS,
  PIE_COLORS,
  Panel,
  PieC,
  QuickActions,
  RadarC,
  font,
  grid,
  numFont,
  patient,
  tooltipStyle
};
