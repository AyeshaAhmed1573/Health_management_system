// src/components/dashboard/DoctorDashboard.jsx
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

// src/lib/errors.js
var GENERIC = "Something went wrong. Please try again.";
var NETWORK = "No internet connection. Check your connection and try again.";
var SERVER_DOWN = "The server isn't responding right now. Please try again in a moment.";
var SESSION_EXPIRED = "Your session has expired. Please log in again.";
var FORBIDDEN = "You don't have permission to do that.";
var NOT_FOUND = "We couldn't find what you were looking for.";
var RATE_LIMITED = "Too many attempts. Please wait a moment and try again.";
var UPLOAD_FAILED = "The file could not be uploaded. Please try a smaller file or a different format.";
var TECHNICAL_PATTERNS = [
  /stack/i,
  /at\s+\w+\s*\(/,
  /errno/i,
  /econnrefused|enotfound|etimedout|socket hang up/i,
  /mongoose|mongodb|mongoerror|casterror|validationerror|objectid|bson/i,
  /duplicate key|e11000|writeerror/i,
  /typeerror|referenceerror|syntaxerror|is not a function|is not defined/i,
  /cannot read propert|cannot set propert|undefined is not/i,
  /multer|formidable|busboy|payload too large|request entity/i,
  /jwt|jsonwebtoken|token.*expired.*malformed/i,
  /\[object object\]|\bundefined\b|\bnull\b(?![a-z])/i,
  /http\s*\d{3}|status(code)?\s*\d{3}|\b40[0-9]\b|\b50[0-9]\b/
];
var looksTechnical = (msg) => TECHNICAL_PATTERNS.some((re) => re.test(msg));
var fromStatus = (status) => {
  if (status === 400 || status === 422) return null;
  if (status === 401) return SESSION_EXPIRED;
  if (status === 403) return FORBIDDEN;
  if (status === 404) return NOT_FOUND;
  if (status === 408 || status === 429) return RATE_LIMITED;
  if (status === 413) return UPLOAD_FAILED;
  if (status >= 500) return SERVER_DOWN;
  return null;
};
function friendlyError(error, fallback = GENERIC) {
  if (error == null || error === "") return fallback;
  if (typeof error === "string") {
    const msg = error.trim();
    return msg && !looksTechnical(msg) ? msg : fallback;
  }
  const status = error.status || error.statusCode || error.response?.status;
  const raw = typeof error.message === "string" && error.message || typeof error.error === "string" && error.error || typeof error === "object" && error.data?.error || "";
  const isNetwork = error instanceof TypeError || /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(raw) || /econnrefused|enotfound|etimedout|socket hang up/i.test(raw);
  if (isNetwork) return NETWORK;
  const statusMsg = fromStatus(status);
  if (statusMsg) return statusMsg;
  if (raw && !looksTechnical(raw)) return raw;
  if (/upload|file/i.test(raw) && status) return UPLOAD_FAILED;
  return fallback;
}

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

// src/components/dashboard/DoctorDashboard.jsx
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function DoctorDashboard({ currentUser }) {
  const [, navigate] = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const result = await doctorDashboardApi.overview();
      setData(result.data || null);
      setError("");
    } catch (err) {
      setError(friendlyError(err, "Could not load dashboard data"));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
    const interval = window.setInterval(load, 3e4);
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    const socket = getSocket();
    const onRefresh = () => load();
    document.addEventListener("visibilitychange", onVisible);
    socket?.on("doctor-dashboard:refresh", onRefresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      socket?.off("doctor-dashboard:refresh", onRefresh);
    };
  }, [load]);
  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const todaySchedule = data?.todaySchedule || [];
  const recentActivity = data?.recentActivity || [];
  const pendingReports = data?.pendingReports || [];
  const isLoading = loading && !data;
  const displayValue = (value) => isLoading ? "\u2026" : value ?? 0;
  const metrics = [
    { label: "Total appointments", value: displayValue(stats.totalAppointments), icon: CalendarCheck2 },
    { label: "Pending appointments", value: displayValue(stats.pendingAppointments), icon: Clock2 },
    { label: "Confirmed appointments", value: displayValue(stats.confirmedAppointments), icon: CheckCircle22 },
    { label: "Completed appointments", value: displayValue(stats.completedAppointments), icon: CheckCircle3 },
    { label: "Total patients", value: displayValue(stats.totalPatients), icon: Users2 },
    { label: "Prescriptions written", value: displayValue(stats.prescriptionsWritten), icon: Pill2 },
    { label: "Average rating", value: isLoading ? "\u2026" : stats.averageRating == null ? "N/A" : stats.averageRating.toFixed(1), icon: Star2 },
    { label: "Today's appointments", value: displayValue(stats.todaysAppointments), icon: Activity2 },
    { label: "Pending lab reports", value: displayValue(stats.pendingLabReports), icon: FileText2 },
    { label: "Completed lab reports", value: displayValue(stats.completedLabReports), icon: FlaskConical2 }
  ];
  return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    error && /* @__PURE__ */ jsx2("div", { style: { background: "#FFF4F0", border: "1px solid #F3C7B8", color: C.down, borderRadius: 12, padding: "10px 14px", fontSize: 13, fontWeight: 600 }, children: error }),
    /* @__PURE__ */ jsx2("div", { style: grid(3), className: "responsive-grid-6", children: metrics.map((m, i) => /* @__PURE__ */ jsx2(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx2(Panel, { title: "Weekly appointment schedule", children: (charts.weeklySchedule || []).length ? /* @__PURE__ */ jsx2(BarC, { data: charts.weeklySchedule, xKey: "d", yKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Patient demographics", subtitle: "By age group", children: (charts.demographics || []).length ? /* @__PURE__ */ jsx2(PieC, { data: charts.demographics, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Common diagnoses", subtitle: "Prescription diagnoses, last 90 days", children: (charts.diagnoses || []).length ? /* @__PURE__ */ jsx2(BarC, { data: charts.diagnoses, xKey: "d", yKey: "v", horizontal: true, color: C.accent }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Appointment outcomes", subtitle: "Status distribution", children: (charts.appointmentOutcomes || []).some((item) => item.v > 0) ? /* @__PURE__ */ jsx2(PieC, { data: charts.appointmentOutcomes, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Prescription trends", subtitle: "Monthly volume", children: (charts.prescriptionTrend || []).some((item) => item.v > 0) ? /* @__PURE__ */ jsx2(BarC, { data: charts.prescriptionTrend, xKey: "m", yKey: "v" }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Monthly activity", subtitle: "Appointments by month", children: (charts.monthlyActivity || []).some((item) => item.v > 0) ? /* @__PURE__ */ jsx2(LineC, { data: charts.monthlyActivity, xKey: "m", yKey: "v", color: C.primaryDark }) : /* @__PURE__ */ jsx2(ChartEmpty, {}) })
    ] }),
    /* @__PURE__ */ jsxs2("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx2("div", { style: { gridColumn: "span 2" }, className: "responsive-span-2", children: /* @__PURE__ */ jsx2(Panel, { title: "Today's queue", children: /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column" }, children: todaySchedule.length === 0 ? /* @__PURE__ */ jsx2("p", { style: { margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }, children: "No appointments scheduled for today." }) : todaySchedule.map((s, i) => /* @__PURE__ */ jsxs2(
        "div",
        {
          style: {
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 0",
            borderBottom: i < todaySchedule.length - 1 ? `1px solid ${C.secondary}` : "none"
          },
          children: [
            /* @__PURE__ */ jsx2("span", { style: { fontFamily: numFont, fontWeight: 700, fontSize: 13, color: C.primaryDark, width: 50 }, children: s.time }),
            /* @__PURE__ */ jsxs2("div", { style: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: s.patient }),
              /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: [
                s.type,
                s.reason ? ` \xB7 ${s.reason}` : ""
              ] })
            ] }),
            /* @__PURE__ */ jsx2(
              "span",
              {
                style: {
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: 20,
                  background: C.secondary,
                  color: C.primaryDark,
                  flexShrink: 0,
                  textTransform: "capitalize"
                },
                children: s.status?.replace("_", " ")
              }
            )
          ]
        },
        s.id || i
      )) }) }) }),
      /* @__PURE__ */ jsx2(
        QuickActions,
        {
          actions: [
            { icon: CalendarCheck2, label: "View appointments", onClick: () => navigate("/doctor/appointments") },
            { icon: Pill2, label: "Write prescription", onClick: () => navigate("/doctor/appointments") },
            { icon: ClipboardList2, label: "Patient records", onClick: () => navigate("/doctor/appointments") }
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx2(Panel, { title: "Pending lab reports", subtitle: "Reports awaiting completion for your patients", children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column" }, children: [
        stats.needsReviewReports > 0 && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: C.down }, children: [
          stats.needsReviewReports,
          " uploaded ",
          stats.needsReviewReports === 1 ? "report needs" : "reports need",
          " manual review."
        ] }),
        pendingReports.length === 0 ? /* @__PURE__ */ jsx2("p", { style: { margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }, children: "No pending lab reports." }) : pendingReports.map((report, i) => /* @__PURE__ */ jsx2(
          "div",
          {
            style: { paddingBottom: 10, borderBottom: i < pendingReports.length - 1 ? `1px solid ${C.secondary}` : "none" },
            children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }, children: [
              /* @__PURE__ */ jsxs2("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: report.patient }),
                /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: report.tests }),
                /* @__PURE__ */ jsxs2("p", { style: { margin: "2px 0 0", fontSize: 11, color: C.muted }, children: [
                  report.orderNumber,
                  report.scheduledAt ? ` \xB7 ${new Date(report.scheduledAt).toLocaleDateString()}` : ""
                ] })
              ] }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, flexShrink: 0, textTransform: "capitalize" }, children: report.status?.replace("_", " ") })
            ] })
          },
          `${report.orderId}-${report.subOrderId}-${i}`
        ))
      ] }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Recent patient activity", children: /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column" }, children: recentActivity.length === 0 ? /* @__PURE__ */ jsx2("p", { style: { margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }, children: "No recent activity yet." }) : recentActivity.map((item, i) => /* @__PURE__ */ jsxs2(
        "div",
        {
          style: { paddingBottom: 10, borderBottom: i < recentActivity.length - 1 ? `1px solid ${C.secondary}` : "none" },
          children: [
            /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: item.title }),
            /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: [
              item.detail,
              " \xB7 ",
              new Date(item.time).toLocaleString()
            ] })
          ]
        },
        item.id || i
      )) }) })
    ] })
  ] });
}
var DoctorDashboard_default = DoctorDashboard;
export {
  DoctorDashboard_default as default
};
