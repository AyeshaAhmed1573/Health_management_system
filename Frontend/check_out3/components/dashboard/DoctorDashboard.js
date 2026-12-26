// src/components/dashboard/DoctorDashboard.jsx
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
import { jsx, jsxs } from "react/jsx-runtime";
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
    { label: "Total appointments", value: displayValue(stats.totalAppointments), icon: CalendarCheck },
    { label: "Pending appointments", value: displayValue(stats.pendingAppointments), icon: Clock },
    { label: "Confirmed appointments", value: displayValue(stats.confirmedAppointments), icon: CheckCircle2 },
    { label: "Completed appointments", value: displayValue(stats.completedAppointments), icon: CheckCircle },
    { label: "Total patients", value: displayValue(stats.totalPatients), icon: Users },
    { label: "Prescriptions written", value: displayValue(stats.prescriptionsWritten), icon: Pill },
    { label: "Average rating", value: isLoading ? "\u2026" : stats.averageRating == null ? "N/A" : stats.averageRating.toFixed(1), icon: Star },
    { label: "Today's appointments", value: displayValue(stats.todaysAppointments), icon: Activity },
    { label: "Pending lab reports", value: displayValue(stats.pendingLabReports), icon: FileText },
    { label: "Completed lab reports", value: displayValue(stats.completedLabReports), icon: FlaskConical }
  ];
  return /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    error && /* @__PURE__ */ jsx("div", { style: { background: "#FFF4F0", border: "1px solid #F3C7B8", color: C.down, borderRadius: 12, padding: "10px 14px", fontSize: 13, fontWeight: 600 }, children: error }),
    /* @__PURE__ */ jsx("div", { style: grid(3), className: "responsive-grid-6", children: metrics.map((m, i) => /* @__PURE__ */ jsx(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx(Panel, { title: "Weekly appointment schedule", children: (charts.weeklySchedule || []).length ? /* @__PURE__ */ jsx(BarC, { data: charts.weeklySchedule, xKey: "d", yKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Patient demographics", subtitle: "By age group", children: (charts.demographics || []).length ? /* @__PURE__ */ jsx(PieC, { data: charts.demographics, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Common diagnoses", subtitle: "Prescription diagnoses, last 90 days", children: (charts.diagnoses || []).length ? /* @__PURE__ */ jsx(BarC, { data: charts.diagnoses, xKey: "d", yKey: "v", horizontal: true, color: C.accent }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Appointment outcomes", subtitle: "Status distribution", children: (charts.appointmentOutcomes || []).some((item) => item.v > 0) ? /* @__PURE__ */ jsx(PieC, { data: charts.appointmentOutcomes, nameKey: "n", valueKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Prescription trends", subtitle: "Monthly volume", children: (charts.prescriptionTrend || []).some((item) => item.v > 0) ? /* @__PURE__ */ jsx(BarC, { data: charts.prescriptionTrend, xKey: "m", yKey: "v" }) : /* @__PURE__ */ jsx(ChartEmpty, {}) }),
      /* @__PURE__ */ jsx(Panel, { title: "Monthly activity", subtitle: "Appointments by month", children: (charts.monthlyActivity || []).some((item) => item.v > 0) ? /* @__PURE__ */ jsx(LineC, { data: charts.monthlyActivity, xKey: "m", yKey: "v", color: C.primaryDark }) : /* @__PURE__ */ jsx(ChartEmpty, {}) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx("div", { style: { gridColumn: "span 2" }, className: "responsive-span-2", children: /* @__PURE__ */ jsx(Panel, { title: "Today's queue", children: /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column" }, children: todaySchedule.length === 0 ? /* @__PURE__ */ jsx("p", { style: { margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }, children: "No appointments scheduled for today." }) : todaySchedule.map((s, i) => /* @__PURE__ */ jsxs(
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
            /* @__PURE__ */ jsx("span", { style: { fontFamily: numFont, fontWeight: 700, fontSize: 13, color: C.primaryDark, width: 50 }, children: s.time }),
            /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: s.patient }),
              /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: [
                s.type,
                s.reason ? ` \xB7 ${s.reason}` : ""
              ] })
            ] }),
            /* @__PURE__ */ jsx(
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
      /* @__PURE__ */ jsx(
        QuickActions,
        {
          actions: [
            { icon: CalendarCheck, label: "View appointments", onClick: () => navigate("/doctor/appointments") },
            { icon: Pill, label: "Write prescription", onClick: () => navigate("/doctor/appointments") },
            { icon: ClipboardList, label: "Patient records", onClick: () => navigate("/doctor/appointments") }
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx(Panel, { title: "Pending lab reports", subtitle: "Reports awaiting completion for your patients", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column" }, children: [
        stats.needsReviewReports > 0 && /* @__PURE__ */ jsxs("p", { style: { margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: C.down }, children: [
          stats.needsReviewReports,
          " uploaded ",
          stats.needsReviewReports === 1 ? "report needs" : "reports need",
          " manual review."
        ] }),
        pendingReports.length === 0 ? /* @__PURE__ */ jsx("p", { style: { margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }, children: "No pending lab reports." }) : pendingReports.map((report, i) => /* @__PURE__ */ jsx(
          "div",
          {
            style: { paddingBottom: 10, borderBottom: i < pendingReports.length - 1 ? `1px solid ${C.secondary}` : "none" },
            children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }, children: [
              /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: report.patient }),
                /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: report.tests }),
                /* @__PURE__ */ jsxs("p", { style: { margin: "2px 0 0", fontSize: 11, color: C.muted }, children: [
                  report.orderNumber,
                  report.scheduledAt ? ` \xB7 ${new Date(report.scheduledAt).toLocaleDateString()}` : ""
                ] })
              ] }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, flexShrink: 0, textTransform: "capitalize" }, children: report.status?.replace("_", " ") })
            ] })
          },
          `${report.orderId}-${report.subOrderId}-${i}`
        ))
      ] }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Recent patient activity", children: /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column" }, children: recentActivity.length === 0 ? /* @__PURE__ */ jsx("p", { style: { margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }, children: "No recent activity yet." }) : recentActivity.map((item, i) => /* @__PURE__ */ jsxs(
        "div",
        {
          style: { paddingBottom: 10, borderBottom: i < recentActivity.length - 1 ? `1px solid ${C.secondary}` : "none" },
          children: [
            /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: item.title }),
            /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 11.5, color: C.muted }, children: [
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
