// src/components/dashboard/AdminDashboard.jsx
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
var PAYMENT_STATUS_COLORS = {
  succeeded: { bg: "#E3F0E9", fg: C.up },
  pending: { bg: C.secondary, fg: C.primaryDark },
  failed: { bg: "#F6E3DE", fg: C.down },
  refunded: { bg: "#ECEFF1", fg: C.muted }
};
var tooltipStyle = {
  contentStyle: { borderRadius: 10, border: `1px solid ${C.secondary}`, fontSize: 12, fontFamily: font },
  labelStyle: { color: C.text, fontWeight: 700 }
};
var PIE_COLORS = [C.primary, C.accent, "#B7DCDD", C.primaryDark, C.secondary, "#89A9AB"];
var grid = (cols) => ({
  display: "grid",
  gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,
  gap: 16
});

// src/components/dashboard/AdminDashboard.jsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [pendingApprovals, setPendingApprovals] = useState(null);
  const [allRequests, setAllRequests] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [statusFilter, setStatusFilter] = useState("all");
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  useEffect(() => {
    fetchDashboardData();
  }, []);
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes, approvedRes, rejectedRes] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
          headers: { "Authorization": `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/admin/approvals/pending`, {
          headers: { "Authorization": `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/admin/approvals/approved`, {
          headers: { "Authorization": `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/admin/approvals/rejected`, {
          headers: { "Authorization": `Bearer ${token}` }
        })
      ]);
      if (statsRes.ok && pendingRes.ok && approvedRes.ok && rejectedRes.ok) {
        const statsData = await statsRes.json();
        const pendingData = await pendingRes.json();
        const approvedData = await approvedRes.json();
        const rejectedData = await rejectedRes.json();
        setStats(statsData);
        setPendingApprovals(pendingData);
        const allRequests2 = {
          doctors: [
            ...pendingData.pendingDoctors.map((d) => ({ ...d, status: "pending" })),
            ...approvedData.approvedDoctors.map((d) => ({ ...d, status: "approved" })),
            ...rejectedData.rejectedDoctors.map((d) => ({ ...d, status: "rejected" }))
          ],
          laboratories: [
            ...pendingData.pendingLaboratories.map((l) => ({ ...l, status: "pending" })),
            ...approvedData.approvedLaboratories.map((l) => ({ ...l, status: "approved" })),
            ...rejectedData.rejectedLaboratories.map((l) => ({ ...l, status: "rejected" }))
          ],
          pharmacies: [
            ...pendingData.pendingPharmacies.map((p) => ({ ...p, status: "pending" })),
            ...approvedData.approvedPharmacies.map((p) => ({ ...p, status: "approved" })),
            ...rejectedData.rejectedPharmacies.map((p) => ({ ...p, status: "rejected" }))
          ]
        };
        setAllRequests(allRequests2);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleApprove = async (entityType, entityId) => {
    setActionLoading(true);
    try {
      const endpoint = `${API_BASE_URL}/admin/${entityType}/${entityId}/approve`;
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ verificationNote: "Approved by admin" })
      });
      if (response.ok) {
        fetchDashboardData();
        setShowDetails(false);
      }
    } catch (error) {
      console.error("Failed to approve:", error);
    } finally {
      setActionLoading(false);
    }
  };
  const handleReject = async (entityType, entityId) => {
    setActionLoading(true);
    try {
      const endpoint = `${API_BASE_URL}/admin/${entityType}/${entityId}/reject`;
      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ verificationNote: "Rejected by admin" })
      });
      if (response.ok) {
        fetchDashboardData();
        setShowDetails(false);
      }
    } catch (error) {
      console.error("Failed to reject:", error);
    } finally {
      setActionLoading(false);
    }
  };
  const realMetrics = [
    { label: "Total Requests", value: (stats?.pending?.total || 0) + (stats?.approved?.total || 0) + (stats?.rejected?.total || 0), change: null, icon: ClipboardList2 },
    { label: "Pending Approvals", value: stats?.pending?.total || 0, change: null, icon: Clock2 },
    { label: "Approved Requests", value: stats?.approved?.total || 0, change: null, icon: CheckCircle22 },
    { label: "Rejected Requests", value: stats?.rejected?.total || 0, change: null, icon: XCircle2 },
    { label: "Total Doctors", value: stats?.approved?.doctors || 0, change: null, icon: Stethoscope2 },
    { label: "Total Laboratories", value: stats?.approved?.laboratories || 0, change: null, icon: FlaskConical2 }
  ];
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      approved: {
        background: "#dcfce7",
        color: "#166534",
        label: "Approved"
      },
      pending: {
        background: "#fef9c3",
        color: "#854d0e",
        label: "Pending"
      },
      rejected: {
        background: "#fee2e2",
        color: "#991b1b",
        label: "Rejected"
      }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return /* @__PURE__ */ jsx2(
      "span",
      {
        style: {
          fontSize: 11,
          fontWeight: 700,
          padding: "4px 10px",
          borderRadius: 12,
          background: config.background,
          color: config.color,
          textTransform: "capitalize"
        },
        children: config.label
      }
    );
  };
  const EntityCard = ({ entity, type }) => {
    const Icon = type === "doctors" ? Stethoscope2 : type === "laboratories" ? FlaskConical2 : Pill2;
    const getTypeLabel = () => type === "doctors" ? "Doctor" : type === "laboratories" ? "Laboratory" : "Pharmacy";
    const status = entity.status || "pending";
    return /* @__PURE__ */ jsxs2(
      "div",
      {
        style: {
          background: C.card,
          borderRadius: 12,
          padding: 16,
          border: `1px solid ${C.secondary}`,
          cursor: "pointer",
          transition: "all 0.2s"
        },
        onClick: () => {
          setSelectedEntity({ ...entity, type });
          setShowDetails(true);
        },
        onMouseEnter: (e) => e.currentTarget.style.borderColor = C.primary,
        onMouseLeave: (e) => e.currentTarget.style.borderColor = C.secondary,
        children: [
          /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }, children: [
            /* @__PURE__ */ jsx2(
              "div",
              {
                style: {
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: C.primary + "20",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                },
                children: /* @__PURE__ */ jsx2(Icon, { size: 18, color: C.primary })
              }
            ),
            /* @__PURE__ */ jsxs2("div", { style: { flex: 1 }, children: [
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text }, children: entity.userId?.name || "Unknown" }),
              /* @__PURE__ */ jsx2("p", { style: { margin: "2px 0 0", fontSize: 11, color: C.muted }, children: getTypeLabel() })
            ] }),
            /* @__PURE__ */ jsx2(StatusBadge, { status })
          ] }),
          /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 6 }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
              /* @__PURE__ */ jsx2(FileText2, { size: 12, color: C.muted }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, color: C.muted }, children: entity.licenseNumber || entity.registrationNumber || "N/A" })
            ] }),
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
              /* @__PURE__ */ jsx2(Activity2, { size: 12, color: C.muted }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, color: C.muted }, children: entity.hospitalName || entity.labName || entity.pharmacyName || "N/A" })
            ] }),
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
              /* @__PURE__ */ jsx2(Clock2, { size: 12, color: C.muted }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, color: C.muted }, children: new Date(entity.createdAt).toLocaleDateString() })
            ] })
          ] })
        ]
      }
    );
  };
  if (loading) {
    return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", padding: 40 }, children: [
      /* @__PURE__ */ jsx2(RefreshCw2, { size: 32, color: C.primary, style: { animation: "spin 1s linear infinite" } }),
      /* @__PURE__ */ jsx2("p", { style: { marginLeft: 16, color: C.muted, fontWeight: 600 }, children: "Loading dashboard..." })
    ] });
  }
  return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    /* @__PURE__ */ jsx2("div", { style: grid(3), className: "responsive-grid-6", children: realMetrics.map((m, i) => /* @__PURE__ */ jsx2(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsx2("div", { style: { borderBottom: `2px solid ${C.secondary}`, paddingBottom: 12 }, children: /* @__PURE__ */ jsxs2("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }, children: [
      /* @__PURE__ */ jsx2("div", { style: { display: "flex", gap: 8 }, children: ["overview", "doctors", "laboratories", "pharmacies"].map((tab) => /* @__PURE__ */ jsx2(
        "button",
        {
          onClick: () => setActiveTab(tab),
          style: {
            padding: "10px 20px",
            borderRadius: 8,
            border: "none",
            background: activeTab === tab ? C.primary : "transparent",
            color: activeTab === tab ? "#fff" : C.muted,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            textTransform: "capitalize"
          },
          children: tab
        },
        tab
      )) }),
      /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
        /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Filter by status:" }),
        /* @__PURE__ */ jsxs2(
          "select",
          {
            value: statusFilter,
            onChange: (e) => setStatusFilter(e.target.value),
            style: {
              padding: "8px 12px",
              borderRadius: 8,
              border: `1.5px solid ${C.secondary}`,
              background: C.card,
              fontSize: 13,
              fontWeight: 600,
              color: C.text,
              cursor: "pointer"
            },
            children: [
              /* @__PURE__ */ jsx2("option", { value: "all", children: "All Status" }),
              /* @__PURE__ */ jsx2("option", { value: "pending", children: "Pending" }),
              /* @__PURE__ */ jsx2("option", { value: "approved", children: "Approved" }),
              /* @__PURE__ */ jsx2("option", { value: "rejected", children: "Rejected" })
            ]
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs2("div", { children: [
      activeTab === "overview" && /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx2("h3", { style: { margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: C.text }, children: "All Requests Overview" }),
        !allRequests || allRequests.doctors.length === 0 && allRequests.laboratories.length === 0 && allRequests.pharmacies.length === 0 ? /* @__PURE__ */ jsxs2(
          "div",
          {
            style: {
              textAlign: "center",
              padding: 40,
              background: C.card,
              borderRadius: 12,
              border: `1px solid ${C.secondary}`
            },
            children: [
              /* @__PURE__ */ jsx2(CheckCircle22, { size: 48, color: C.up, style: { marginBottom: 16 } }),
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }, children: "No requests found" })
            ]
          }
        ) : /* @__PURE__ */ jsxs2("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }, children: [
          allRequests?.doctors.filter((doctor) => statusFilter === "all" || doctor.status === statusFilter).map((doctor) => /* @__PURE__ */ jsx2(EntityCard, { entity: doctor, type: "doctors" }, doctor._id)),
          allRequests?.laboratories.filter((lab) => statusFilter === "all" || lab.status === statusFilter).map((lab) => /* @__PURE__ */ jsx2(EntityCard, { entity: lab, type: "laboratories" }, lab._id)),
          allRequests?.pharmacies.filter((pharmacy) => statusFilter === "all" || pharmacy.status === statusFilter).map((pharmacy) => /* @__PURE__ */ jsx2(EntityCard, { entity: pharmacy, type: "pharmacies" }, pharmacy._id))
        ] })
      ] }),
      activeTab === "doctors" && /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx2("h3", { style: { margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: C.text }, children: "All Doctor Requests" }),
        !allRequests?.doctors || allRequests.doctors.length === 0 ? /* @__PURE__ */ jsxs2(
          "div",
          {
            style: {
              textAlign: "center",
              padding: 40,
              background: C.card,
              borderRadius: 12,
              border: `1px solid ${C.secondary}`
            },
            children: [
              /* @__PURE__ */ jsx2(CheckCircle22, { size: 48, color: C.up, style: { marginBottom: 16 } }),
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }, children: "No doctor requests found" })
            ]
          }
        ) : /* @__PURE__ */ jsx2("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }, children: allRequests?.doctors.filter((doctor) => statusFilter === "all" || doctor.status === statusFilter).map((doctor) => /* @__PURE__ */ jsx2(EntityCard, { entity: doctor, type: "doctors" }, doctor._id)) })
      ] }),
      activeTab === "laboratories" && /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx2("h3", { style: { margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: C.text }, children: "All Laboratory Requests" }),
        !allRequests?.laboratories || allRequests.laboratories.length === 0 ? /* @__PURE__ */ jsxs2(
          "div",
          {
            style: {
              textAlign: "center",
              padding: 40,
              background: C.card,
              borderRadius: 12,
              border: `1px solid ${C.secondary}`
            },
            children: [
              /* @__PURE__ */ jsx2(CheckCircle22, { size: 48, color: C.up, style: { marginBottom: 16 } }),
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }, children: "No laboratory requests found" })
            ]
          }
        ) : /* @__PURE__ */ jsx2("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }, children: allRequests?.laboratories.filter((lab) => statusFilter === "all" || lab.status === statusFilter).map((lab) => /* @__PURE__ */ jsx2(EntityCard, { entity: lab, type: "laboratories" }, lab._id)) })
      ] }),
      activeTab === "pharmacies" && /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx2("h3", { style: { margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: C.text }, children: "All Pharmacy Requests" }),
        !allRequests?.pharmacies || allRequests.pharmacies.length === 0 ? /* @__PURE__ */ jsxs2(
          "div",
          {
            style: {
              textAlign: "center",
              padding: 40,
              background: C.card,
              borderRadius: 12,
              border: `1px solid ${C.secondary}`
            },
            children: [
              /* @__PURE__ */ jsx2(CheckCircle22, { size: 48, color: C.up, style: { marginBottom: 16 } }),
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }, children: "No pharmacy requests found" })
            ]
          }
        ) : /* @__PURE__ */ jsx2("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }, children: allRequests?.pharmacies.filter((pharmacy) => statusFilter === "all" || pharmacy.status === statusFilter).map((pharmacy) => /* @__PURE__ */ jsx2(EntityCard, { entity: pharmacy, type: "pharmacies" }, pharmacy._id)) })
      ] })
    ] }),
    showDetails && selectedEntity && /* @__PURE__ */ jsx2(
      "div",
      {
        style: {
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1e3
        },
        onClick: () => setShowDetails(false),
        children: /* @__PURE__ */ jsxs2(
          "div",
          {
            style: {
              background: C.card,
              borderRadius: 16,
              padding: 24,
              maxWidth: 500,
              width: "90%",
              maxHeight: "80vh",
              overflowY: "auto"
            },
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }, children: [
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsxs2("h3", { style: { margin: 0, fontSize: 18, fontWeight: 700, color: C.text }, children: [
                    selectedEntity.type === "doctors" ? "Doctor" : selectedEntity.type === "laboratories" ? "Laboratory" : "Pharmacy",
                    " Details"
                  ] }),
                  selectedEntity.status && /* @__PURE__ */ jsx2("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ jsx2(StatusBadge, { status: selectedEntity.status }) })
                ] }),
                /* @__PURE__ */ jsx2(
                  "button",
                  {
                    onClick: () => setShowDetails(false),
                    style: {
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: "none",
                      background: C.bg,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    },
                    children: /* @__PURE__ */ jsx2(X2, { size: 18, color: C.muted })
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Name" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.userId?.name || "N/A" })
                ] }),
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Email" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.userId?.email || "N/A" })
                ] }),
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Phone" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.userId?.phone || "N/A" })
                ] }),
                selectedEntity.licenseNumber && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "License Number" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.licenseNumber })
                ] }),
                selectedEntity.registrationNumber && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Registration Number" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.registrationNumber })
                ] }),
                selectedEntity.specialization && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Specialization" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.specialization })
                ] }),
                selectedEntity.hospitalName && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Hospital/Clinic Name" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.hospitalName })
                ] }),
                selectedEntity.labName && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Laboratory Name" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.labName })
                ] }),
                selectedEntity.address && (selectedEntity.address.street || selectedEntity.address.city) && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Address" }),
                  /* @__PURE__ */ jsxs2("div", { style: { background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }, children: [
                    selectedEntity.address.street && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Street: ",
                      selectedEntity.address.street
                    ] }),
                    selectedEntity.address.city && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "City: ",
                      selectedEntity.address.city
                    ] }),
                    selectedEntity.address.province && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Province: ",
                      selectedEntity.address.province
                    ] }),
                    selectedEntity.address.postalCode && /* @__PURE__ */ jsxs2("p", { style: { margin: 0, color: C.text }, children: [
                      "Postal Code: ",
                      selectedEntity.address.postalCode
                    ] })
                  ] })
                ] }),
                selectedEntity.phone && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Phone" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.phone })
                ] }),
                selectedEntity.email && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Email" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.email })
                ] }),
                selectedEntity.operatingHours && (selectedEntity.operatingHours.open || selectedEntity.operatingHours.close) && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Operating Hours" }),
                  /* @__PURE__ */ jsxs2("div", { style: { background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }, children: [
                    selectedEntity.operatingHours.open && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Opens: ",
                      selectedEntity.operatingHours.open
                    ] }),
                    selectedEntity.operatingHours.close && /* @__PURE__ */ jsxs2("p", { style: { margin: 0, color: C.text }, children: [
                      "Closes: ",
                      selectedEntity.operatingHours.close
                    ] })
                  ] })
                ] }),
                selectedEntity.pharmacyName && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Pharmacy Name" }),
                  /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }, children: selectedEntity.pharmacyName })
                ] }),
                selectedEntity.hospital && (selectedEntity.hospital.name || selectedEntity.hospital.address) && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Hospital Details" }),
                  /* @__PURE__ */ jsxs2("div", { style: { background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }, children: [
                    selectedEntity.hospital.name && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text, fontWeight: 600 }, children: [
                      "Name: ",
                      selectedEntity.hospital.name
                    ] }),
                    selectedEntity.hospital.address && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Address: ",
                      selectedEntity.hospital.address
                    ] }),
                    selectedEntity.hospital.city && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "City: ",
                      selectedEntity.hospital.city
                    ] }),
                    selectedEntity.hospital.phone && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Phone: ",
                      selectedEntity.hospital.phone
                    ] }),
                    selectedEntity.hospital.workingHours && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Working Hours: ",
                      selectedEntity.hospital.workingHours
                    ] }),
                    selectedEntity.hospital.consultationFee && /* @__PURE__ */ jsxs2("p", { style: { margin: 0, color: C.text, fontWeight: 600 }, children: [
                      "Consultation Fee: PKR ",
                      selectedEntity.hospital.consultationFee
                    ] })
                  ] })
                ] }),
                selectedEntity.clinic && (selectedEntity.clinic.name || selectedEntity.clinic.address) && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Clinic Details" }),
                  /* @__PURE__ */ jsxs2("div", { style: { background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }, children: [
                    selectedEntity.clinic.name && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text, fontWeight: 600 }, children: [
                      "Name: ",
                      selectedEntity.clinic.name
                    ] }),
                    selectedEntity.clinic.address && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Address: ",
                      selectedEntity.clinic.address
                    ] }),
                    selectedEntity.clinic.city && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "City: ",
                      selectedEntity.clinic.city
                    ] }),
                    selectedEntity.clinic.phone && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Phone: ",
                      selectedEntity.clinic.phone
                    ] }),
                    selectedEntity.clinic.workingHours && /* @__PURE__ */ jsxs2("p", { style: { margin: "0 0 4px", color: C.text }, children: [
                      "Working Hours: ",
                      selectedEntity.clinic.workingHours
                    ] }),
                    selectedEntity.clinic.consultationFee && /* @__PURE__ */ jsxs2("p", { style: { margin: 0, color: C.text, fontWeight: 600 }, children: [
                      "Consultation Fee: PKR ",
                      selectedEntity.clinic.consultationFee
                    ] })
                  ] })
                ] }),
                selectedEntity.documents && typeof selectedEntity.documents === "object" && /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: "block" }, children: "Uploaded Documents" }),
                  /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
                    selectedEntity.documents.licenseDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.licenseDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "License Certificate"
                        ]
                      }
                    ),
                    selectedEntity.documents.medicalDegreeDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.medicalDegreeDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "Medical Degree"
                        ]
                      }
                    ),
                    selectedEntity.documents.hospitalProofDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.hospitalProofDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "Hospital Affiliation Proof"
                        ]
                      }
                    ),
                    selectedEntity.documents.clinicProofDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.clinicProofDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "Clinic Affiliation Proof"
                        ]
                      }
                    ),
                    selectedEntity.documents.registrationDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.registrationDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "Registration Document"
                        ]
                      }
                    ),
                    selectedEntity.documents.addressProofDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.addressProofDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "Address Proof Document"
                        ]
                      }
                    ),
                    selectedEntity.documents.idProofDocument && /* @__PURE__ */ jsxs2(
                      "a",
                      {
                        href: "#",
                        onClick: (e) => {
                          e.preventDefault();
                          openProtectedFile(selectedEntity.documents.idProofDocument).catch((err) => alert(friendlyError(err)));
                        },
                        style: {
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: C.primary + "15",
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: "none",
                          display: "flex",
                          alignItems: "center",
                          gap: 6
                        },
                        children: [
                          /* @__PURE__ */ jsx2(Eye2, { size: 14 }),
                          "ID Proof / CNIC"
                        ]
                      }
                    )
                  ] })
                ] })
              ] }),
              /* @__PURE__ */ jsx2("div", { style: { display: "flex", gap: 12, marginTop: 24 }, children: selectedEntity.status === "pending" ? /* @__PURE__ */ jsxs2(Fragment2, { children: [
                /* @__PURE__ */ jsxs2(
                  "button",
                  {
                    onClick: () => handleApprove(selectedEntity.type, selectedEntity._id),
                    disabled: actionLoading,
                    style: {
                      flex: 1,
                      padding: "12px",
                      borderRadius: 8,
                      border: "none",
                      background: C.up,
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: actionLoading ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      opacity: actionLoading ? 0.7 : 1
                    },
                    children: [
                      /* @__PURE__ */ jsx2(CheckCircle3, { size: 16 }),
                      actionLoading ? "Processing..." : "Approve"
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs2(
                  "button",
                  {
                    onClick: () => handleReject(selectedEntity.type, selectedEntity._id),
                    disabled: actionLoading,
                    style: {
                      flex: 1,
                      padding: "12px",
                      borderRadius: 8,
                      border: "none",
                      background: C.down,
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 14,
                      cursor: actionLoading ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      opacity: actionLoading ? 0.7 : 1
                    },
                    children: [
                      /* @__PURE__ */ jsx2(XCircle2, { size: 16 }),
                      actionLoading ? "Processing..." : "Reject"
                    ]
                  }
                )
              ] }) : /* @__PURE__ */ jsxs2(
                "button",
                {
                  onClick: () => setShowDetails(false),
                  style: {
                    flex: 1,
                    padding: "12px",
                    borderRadius: 8,
                    border: `1px solid ${C.secondary}`,
                    background: C.bg,
                    color: C.text,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6
                  },
                  children: [
                    /* @__PURE__ */ jsx2(Eye2, { size: 16, color: C.muted }),
                    "Close"
                  ]
                }
              ) })
            ]
          }
        )
      }
    )
  ] });
}
var AdminDashboard_default = AdminDashboard;
export {
  AdminDashboard_default as default
};
