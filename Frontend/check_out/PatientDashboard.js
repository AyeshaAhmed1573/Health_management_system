// src/components/dashboard/PatientDashboard.jsx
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
var tooltipStyle = {
  contentStyle: { borderRadius: 10, border: `1px solid ${C.secondary}`, fontSize: 12, fontFamily: font },
  labelStyle: { color: C.text, fontWeight: 700 }
};
var PIE_COLORS = [C.primary, C.accent, "#B7DCDD", C.primaryDark, C.secondary, "#89A9AB"];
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

// src/components/dashboard/PatientDashboard.jsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function PatientDashboard({ currentUser }) {
  console.log("PatientDashboard component mounted");
  const { user, token } = useAuth();
  console.log("Auth user:", user);
  const [, navigate] = useLocation();
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [healthReadings, setHealthReadings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [uploadingReport, setUploadingReport] = useState(false);
  const [showAddFamilyModal, setShowAddFamilyModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddReadingModal, setShowAddReadingModal] = useState(false);
  const [newFamilyMember, setNewFamilyMember] = useState({
    name: "",
    relationship: "",
    dateOfBirth: "",
    bloodGroup: "",
    gender: "",
    consentConfirmed: false
  });
  useEffect(() => {
    console.log("User effect triggered, user:", user);
    const userId = user?._id || user?.id;
    console.log("Extracted userId:", userId);
    if (userId) {
      console.log("Calling loadProfiles");
      loadProfiles();
      loadNotifications();
      loadPayments();
      loadOrders();
    } else {
      console.log("No userId available, skipping loadProfiles");
    }
  }, [user]);
  useEffect(() => {
    console.log("Active profile changed:", activeProfile);
    if (activeProfile?._id) {
      loadHealthReadings(activeProfile._id);
      loadReports(activeProfile._id);
      loadPrescriptions(activeProfile._id);
      loadAppointments();
    }
  }, [activeProfile]);
  useEffect(() => {
    if (activeProfile?._id) {
      loadHealthReadings(activeProfile._id);
    }
  }, []);
  const loadProfiles = async () => {
    console.log("loadProfiles called");
    try {
      const userId = user?._id || user?.id;
      console.log("Loading profiles for user:", userId);
      if (!userId) {
        console.error("User ID is undefined");
        return;
      }
      const data = await patientProfilesApi.getAll(userId);
      console.log("Profiles API response:", data);
      if (data.patientProfiles) {
        console.log("Setting profiles:", data.patientProfiles);
        setProfiles(data.patientProfiles);
        setActiveProfile(data.patientProfiles[0]);
        console.log("Active profile set to:", data.patientProfiles[0]);
      } else {
        console.log("No patientProfiles in response");
      }
    } catch (error) {
      console.error("Failed to load profiles:", error);
    }
  };
  const loadHealthReadings = async (profileId) => {
    try {
      const thirtyDaysAgo = /* @__PURE__ */ new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const data = await healthReadingsApi.getByProfile(profileId, {
        startDate: thirtyDaysAgo.toISOString()
      });
      console.log("Health readings API response:", data);
      if (data.readings) {
        setHealthReadings(data.readings);
        console.log("Health readings set:", data.readings);
      } else {
        console.log("No readings in response");
      }
    } catch (error) {
      console.error("Failed to load health readings:", error);
    }
  };
  const loadNotifications = async () => {
    try {
      const userId = user?._id || user?.id;
      if (!userId) {
        console.log("No user ID available for notifications");
        return;
      }
      const data = await notificationsApi.getByUser(userId);
      if (data.notifications) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };
  const loadPayments = async () => {
    try {
      const data = await paymentsApi.history();
      if (data.transactions) {
        setPayments(data.transactions);
      }
    } catch (error) {
      console.error("Failed to load payments:", error);
    }
  };
  const loadOrders = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/marketplace/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.data?.orders || []);
      }
    } catch (error) {
      console.error("Failed to load orders:", error);
    }
  };
  const loadReports = async (profileId) => {
    try {
      console.log("Loading reports for profileId:", profileId);
      const data = await reportsApi.getFolders(profileId);
      console.log("Reports API response:", data);
      if (data) {
        const allReports = Object.values(data).flatMap((folder) => folder.reports || []);
        console.log("Flattened reports:", allReports);
        console.log("Number of reports:", allReports.length);
        setReports(allReports);
      }
    } catch (error) {
      console.error("Failed to load reports:", error);
    }
  };
  const loadPrescriptions = async (profileId) => {
    try {
      console.log("Loading prescriptions for profileId:", profileId);
      const data = await prescriptionsApi.byProfile(profileId);
      console.log("Prescriptions API response:", data);
      if (data && data.prescriptions) {
        setPrescriptions(data.prescriptions);
      } else if (Array.isArray(data)) {
        setPrescriptions(data);
      }
    } catch (error) {
      console.error("Failed to load prescriptions:", error);
    }
  };
  const loadAppointments = async () => {
    try {
      console.log("Loading appointments for user");
      const data = await appointmentsApi.mine({ status: "scheduled", upcoming: true });
      console.log("Appointments API response:", data);
      if (data && data.appointments) {
        setAppointments(data.appointments);
      } else if (Array.isArray(data)) {
        setAppointments(data);
      }
    } catch (error) {
      console.error("Failed to load appointments:", error);
    }
  };
  const handleReportUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeProfile?._id) return;
    setUploadingReport(true);
    try {
      console.log("Uploading report:", file.name);
      const cloudinaryResult = await reportsApi.uploadToCloudinary(file, activeProfile._id);
      console.log("Cloudinary result:", cloudinaryResult);
      const reportData = {
        title: file.name.split(".")[0],
        profileId: activeProfile._id,
        fileUrl: cloudinaryResult.fileUrl,
        publicId: cloudinaryResult.publicId,
        fileName: file.name,
        fileType: file.name.split(".").pop(),
        fileSize: file.size,
        extractedText: ""
        // You may want to add OCR later
      };
      console.log("Sending report data:", reportData);
      const result = await reportsApi.upload(reportData);
      console.log("Upload result:", result);
      if (result.success || result.report) {
        loadReports(activeProfile._id);
        alert("Report uploaded and analyzed successfully!");
      } else {
        alert("Failed to upload report: " + friendlyError(result.message, "Please try again."));
      }
    } catch (error) {
      console.error("Failed to upload report:", error);
      alert("Failed to upload report: " + friendlyError(error));
    } finally {
      setUploadingReport(false);
      e.target.value = "";
    }
  };
  const handleAddFamilyMember = async (e) => {
    e.preventDefault();
    try {
      const userId = user?._id || user?.id;
      console.log("Current user:", user);
      console.log("User ID being used:", userId);
      const profileData = {
        ...newFamilyMember,
        userId,
        relationship: newFamilyMember.relationship.toLowerCase(),
        gender: newFamilyMember.gender.toLowerCase(),
        consentConfirmed: newFamilyMember.relationship.toLowerCase() === "self" ? void 0 : newFamilyMember.consentConfirmed
      };
      console.log("Creating family member with data:", profileData);
      const result = await patientProfilesApi.create(profileData);
      console.log("Create result:", result);
      if (result.patientProfile || result.success) {
        loadProfiles();
        setShowAddFamilyModal(false);
        setNewFamilyMember({
          name: "",
          relationship: "",
          dateOfBirth: "",
          bloodGroup: "",
          gender: "",
          consentConfirmed: false
        });
        alert("Family member added successfully!");
      } else {
        alert("Failed to add family member: " + friendlyError(result.message, "Please try again."));
      }
    } catch (error) {
      console.error("Failed to add family member:", error);
      alert("Failed to add family member: " + friendlyError(error));
    }
  };
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return "N/A";
    const today = /* @__PURE__ */ new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || m === 0 && today.getDate() < birthDate.getDate()) {
      age--;
    }
    return age;
  };
  const getLatestReadingByType = (type) => {
    return healthReadings.find((r) => r.type === type);
  };
  const getHealthMetricsChartData = () => {
    if (!healthReadings || healthReadings.length === 0) {
      return [];
    }
    console.log("Health readings for chart:", healthReadings);
    const readingsByDate = {};
    healthReadings.forEach((reading) => {
      const date = new Date(reading.measuredAt);
      const dateKey = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (!readingsByDate[dateKey]) {
        readingsByDate[dateKey] = {
          m: dateKey,
          ts: date.getTime(),
          weight: null,
          bp: null,
          sugar: null,
          bmi: null
        };
      }
      if (reading.type === "weight" && reading.value) {
        readingsByDate[dateKey].weight = reading.value;
      } else if (reading.type === "blood_pressure" && reading.systolic) {
        readingsByDate[dateKey].bp = reading.systolic;
      } else if (reading.type === "blood_sugar" && reading.value) {
        readingsByDate[dateKey].sugar = reading.value;
      } else if (reading.type === "bmi" && reading.value) {
        readingsByDate[dateKey].bmi = reading.value;
      }
    });
    console.log("Chart data:", Object.values(readingsByDate));
    return Object.values(readingsByDate).sort((a, b) => {
      return a.ts - b.ts;
    });
  };
  const getChartDataByType = (type) => {
    if (!healthReadings || healthReadings.length === 0) {
      return [];
    }
    const typeReadings = healthReadings.filter((r) => r.type === type);
    if (typeReadings.length === 0) {
      return [];
    }
    return typeReadings.map((reading) => {
      const date = new Date(reading.measuredAt);
      const dateKey = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const dataPoint = { date: dateKey };
      if (type === "blood_pressure") {
        dataPoint.systolic = reading.systolic;
        dataPoint.diastolic = reading.diastolic;
      } else {
        dataPoint.value = reading.value;
      }
      return dataPoint;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  };
  const doctorNames = {
    doc1: "Dr. Sarah Johnson",
    doc2: "Dr. Michael Chen",
    doc3: "Dr. Emily Rodriguez",
    doc4: "Dr. James Wilson"
  };
  const myDoctor = currentUser?.doctorId ? doctorNames[currentUser.doctorId] ?? "Assigned Doctor" : "Assigned Doctor";
  const myCondition = currentUser?.condition;
  const personalizedUpcoming = appointments.length > 0 ? appointments.map((apt) => ({
    date: new Date(apt.scheduledDateTime || apt.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    doctor: apt.doctorName || myDoctor,
    type: apt.reason || apt.type || "Appointment"
  })) : currentUser ? [
    { date: "Dec 15", doctor: myDoctor, type: myCondition ? `${myCondition} follow-up` : "Follow-up" },
    { date: "Dec 22", doctor: myDoctor, type: "General check-up" }
  ] : patient.upcoming;
  const dynamicMetrics = [
    { label: "Medical Reports", value: reports.length.toString(), change: null, icon: FileText2 },
    { label: "Upcoming Appointments", value: appointments.length.toString(), change: null, icon: CalendarCheck2 },
    { label: "Lab Bookings", value: "0", change: null, icon: FlaskConical2 },
    { label: "Active Prescriptions", value: prescriptions.length.toString(), change: null, icon: Pill2 },
    { label: "Medicine Orders", value: "0", change: null, icon: Package2 },
    { label: "Recent Readings", value: healthReadings.length.toString(), change: null, icon: ActivityIcon2 }
  ];
  return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    /* @__PURE__ */ jsxs2("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }, children: [
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsxs2("h2", { style: { margin: 0, fontSize: 24, fontWeight: 800, color: C.text }, children: [
          "Welcome back, ",
          user?.name || "Patient",
          "!"
        ] }),
        /* @__PURE__ */ jsx2("p", { style: { margin: "4px 0 0", fontSize: 13, color: C.muted }, children: (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) })
      ] }),
      profiles.length > 0 && /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
        /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Viewing:" }),
        /* @__PURE__ */ jsx2(
          "select",
          {
            value: activeProfile?._id,
            onChange: (e) => setActiveProfile(profiles.find((p) => p._id === e.target.value)),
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
            children: profiles.map((profile) => /* @__PURE__ */ jsxs2("option", { value: profile._id, children: [
              profile.name,
              " (",
              profile.relationship,
              ")"
            ] }, profile._id))
          }
        ),
        /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: () => {
            },
            style: {
              padding: "8px",
              borderRadius: 8,
              border: `1.5px solid ${C.secondary}`,
              background: C.card,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            },
            children: /* @__PURE__ */ jsx2(UserPlus2, { size: 16, color: C.primaryDark })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx2("div", { style: grid(3), className: "responsive-grid-6", children: dynamicMetrics.map((m, i) => /* @__PURE__ */ jsx2(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsx2("div", { style: grid(1), className: "responsive-grid-6", children: /* @__PURE__ */ jsx2(
      QuickActions,
      {
        actions: [
          {
            icon: Upload2,
            label: "Upload Report",
            onClick: () => setShowUploadModal(true)
          },
          { icon: CalendarCheck2, label: "Book Appointment", onClick: () => navigate("/doctors") },
          { icon: CalendarCheck2, label: "My Appointments", onClick: () => navigate("/appointments") },
          { icon: FileText2, label: "My Prescriptions", onClick: () => navigate("/prescriptions") },
          { icon: FlaskConical2, label: "Book Lab Test", onClick: () => navigate("/lab") },
          { icon: Pill2, label: "Order Medicines", onClick: () => navigate("/pharmacy") },
          { icon: Package2, label: "My Orders", onClick: () => navigate("/my-orders") },
          { icon: ActivityIcon2, label: "Add Reading", onClick: () => setShowAddReadingModal(true) },
          { icon: UserPlus2, label: "Add Family Member", onClick: () => setShowAddFamilyModal(true) }
        ]
      }
    ) }),
    /* @__PURE__ */ jsxs2(Panel, { title: "Medical Reports", subtitle: "AI-analyzed reports", children: [
      /* @__PURE__ */ jsxs2("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }, children: [
        /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 12, color: C.muted }, children: [
          "You have ",
          reports.length,
          " report(s) uploaded"
        ] }),
        /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: () => navigate("/medical-reports"),
            style: {
              padding: "8px 16px",
              borderRadius: 8,
              border: `1.5px solid ${C.primary}`,
              background: "transparent",
              color: C.primary,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s"
            },
            onMouseEnter: (e) => {
              e.currentTarget.style.background = C.primary;
              e.currentTarget.style.color = "white";
            },
            onMouseLeave: (e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = C.primary;
            },
            children: "View All Reports"
          }
        )
      ] }),
      /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column", gap: 12, maxHeight: 250, overflowY: "auto" }, children: reports.length === 0 ? /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: 'No reports uploaded yet. Click "Upload Report" to add your first report.' }) : reports.slice(0, 3).map((report) => /* @__PURE__ */ jsxs2(
        "div",
        {
          style: {
            padding: 12,
            borderRadius: 8,
            border: `1px solid ${C.secondary}`,
            background: C.card,
            cursor: "pointer",
            transition: "all 0.2s"
          },
          onClick: () => navigate("/medical-reports"),
          children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }, children: [
              /* @__PURE__ */ jsxs2("div", { children: [
                /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: report.title }),
                /* @__PURE__ */ jsx2("p", { style: { margin: "4px 0 0", fontSize: 11, color: C.muted }, children: report.category })
              ] }),
              /* @__PURE__ */ jsx2(
                "span",
                {
                  style: {
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: 12,
                    background: report.aiOverallStatus === "Normal" ? "#E4F1EA" : report.aiOverallStatus === "Needs Attention" ? "#FFF4E5" : report.aiOverallStatus === "Concerning" ? "#FEE2E2" : "#FECACA",
                    color: report.aiOverallStatus === "Normal" ? "#2E6B4E" : report.aiOverallStatus === "Needs Attention" ? "#92400E" : report.aiOverallStatus === "Concerning" ? "#991B1B" : "#7F1D1D"
                  },
                  children: report.aiOverallStatus || "Normal"
                }
              )
            ] }),
            report.aiSummary && /* @__PURE__ */ jsxs2("p", { style: { margin: "8px 0 0", fontSize: 11, color: C.muted, lineHeight: 1.4 }, children: [
              report.aiSummary.substring(0, 80),
              "..."
            ] })
          ]
        },
        report._id
      )) })
    ] }),
    /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx2(Panel, { title: "Health metrics over time", subtitle: "Weight (kg), BP (systolic), sugar (mg/dL)", children: /* @__PURE__ */ jsx2(ResponsiveContainer2, { width: "100%", height: 230, children: /* @__PURE__ */ jsxs2(LineChart2, { data: getHealthMetricsChartData(), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
        /* @__PURE__ */ jsx2(CartesianGrid2, { stroke: C.secondary, vertical: false }),
        /* @__PURE__ */ jsx2(XAxis2, { dataKey: "m", tick: { fontSize: 11, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
        /* @__PURE__ */ jsx2(YAxis2, { tick: { fontSize: 11, fill: C.muted }, axisLine: false, tickLine: false }),
        /* @__PURE__ */ jsx2(Tooltip2, { ...tooltipStyle }),
        /* @__PURE__ */ jsx2(Legend2, { iconType: "circle", iconSize: 8, formatter: (v) => /* @__PURE__ */ jsx2("span", { style: { fontSize: 11, color: C.muted }, children: v }) }),
        /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "weight", name: "Weight", stroke: C.primary, strokeWidth: 2.5, dot: { r: 3 }, connectNulls: true }),
        /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "bp", name: "Blood pressure", stroke: C.primaryDark, strokeWidth: 2.5, dot: { r: 3 }, connectNulls: true }),
        /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "sugar", name: "Sugar", stroke: "#C9A24E", strokeWidth: 2.5, dot: { r: 3 }, connectNulls: true })
      ] }) }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Current Health Readings", subtitle: "Latest recorded values", children: /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: (() => {
        const bpReading = getLatestReadingByType("blood_pressure");
        const sugarReading = getLatestReadingByType("blood_sugar");
        const weightReading = getLatestReadingByType("weight");
        const bmiReading = getLatestReadingByType("bmi");
        return /* @__PURE__ */ jsxs2(Fragment2, { children: [
          /* @__PURE__ */ jsxs2("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx2(HeartPulse2, { size: 16, color: C.primaryDark }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Blood Pressure" })
            ] }),
            bpReading ? /* @__PURE__ */ jsxs2("div", { children: [
              /* @__PURE__ */ jsxs2("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: [
                bpReading.systolic,
                "/",
                bpReading.diastolic
              ] }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: "mmHg" })
            ] }) : /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] }),
          /* @__PURE__ */ jsxs2("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx2(Droplet2, { size: 16, color: "#C9A24E" }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Blood Sugar" })
            ] }),
            sugarReading ? /* @__PURE__ */ jsxs2("div", { children: [
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: sugarReading.value }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: sugarReading.unit }),
              sugarReading.mealContext && /* @__PURE__ */ jsxs2("span", { style: { fontSize: 10, color: C.muted, marginLeft: 8 }, children: [
                "(",
                sugarReading.mealContext,
                ")"
              ] })
            ] }) : /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] }),
          /* @__PURE__ */ jsxs2("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx2(Scale2, { size: 16, color: C.primary }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Weight" })
            ] }),
            weightReading ? /* @__PURE__ */ jsxs2("div", { children: [
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: weightReading.value }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: weightReading.unit })
            ] }) : /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] }),
          /* @__PURE__ */ jsxs2("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx2(Activity2, { size: 16, color: C.accent }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "BMI" })
            ] }),
            bmiReading ? /* @__PURE__ */ jsxs2("div", { children: [
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: bmiReading.value }),
              /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: bmiReading.unit })
            ] }) : /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] })
        ] });
      })() }) })
    ] }),
    /* @__PURE__ */ jsx2(AIInsightsPanel, { profileId: activeProfile?._id, refreshKey: `${reports.length}-${healthReadings.length}` }),
    /* @__PURE__ */ jsx2(Panel, { title: "Health Readings Trends", subtitle: "Track each parameter over time", children: /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsxs2("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx2("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "Blood Pressure" }),
        /* @__PURE__ */ jsx2(ResponsiveContainer2, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs2(LineChart2, { data: getChartDataByType("blood_pressure"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx2(CartesianGrid2, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx2(XAxis2, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx2(YAxis2, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx2(Tooltip2, { ...tooltipStyle }),
          /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "systolic", name: "Systolic", stroke: C.primaryDark, strokeWidth: 2, dot: { r: 3 }, connectNulls: true }),
          /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "diastolic", name: "Diastolic", stroke: C.primary, strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx2("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "Blood Sugar" }),
        /* @__PURE__ */ jsx2(ResponsiveContainer2, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs2(LineChart2, { data: getChartDataByType("blood_sugar"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx2(CartesianGrid2, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx2(XAxis2, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx2(YAxis2, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx2(Tooltip2, { ...tooltipStyle }),
          /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "value", name: "Blood Sugar", stroke: "#C9A24E", strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx2("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "Weight" }),
        /* @__PURE__ */ jsx2(ResponsiveContainer2, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs2(LineChart2, { data: getChartDataByType("weight"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx2(CartesianGrid2, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx2(XAxis2, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx2(YAxis2, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx2(Tooltip2, { ...tooltipStyle }),
          /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "value", name: "Weight", stroke: C.primary, strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx2("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "BMI" }),
        /* @__PURE__ */ jsx2(ResponsiveContainer2, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs2(LineChart2, { data: getChartDataByType("bmi"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx2(CartesianGrid2, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx2(XAxis2, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx2(YAxis2, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx2(Tooltip2, { ...tooltipStyle }),
          /* @__PURE__ */ jsx2(Line2, { type: "monotone", dataKey: "value", name: "BMI", stroke: C.accent, strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx2(Panel, { title: "Family Profiles", subtitle: "Manage your family members", children: /* @__PURE__ */ jsxs2("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }, children: [
      profiles.map((profile) => /* @__PURE__ */ jsxs2(
        "div",
        {
          style: {
            padding: 16,
            borderRadius: 12,
            border: `1px solid ${C.secondary}`,
            background: C.card,
            cursor: "pointer",
            transition: "all 0.2s"
          },
          onClick: () => setActiveProfile(profile),
          children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx2("div", { style: { width: 40, height: 40, borderRadius: "50%", background: C.secondary, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx2("span", { style: { fontSize: 16, fontWeight: 700, color: C.primaryDark }, children: profile.name.charAt(0) }) }),
              /* @__PURE__ */ jsxs2("div", { children: [
                /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: profile.name }),
                /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: profile.relationship })
              ] })
            ] }),
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", gap: 8, fontSize: 11, color: C.muted }, children: [
              /* @__PURE__ */ jsxs2("span", { children: [
                "Blood: ",
                profile.bloodGroup
              ] }),
              /* @__PURE__ */ jsxs2("span", { children: [
                "Age: ",
                calculateAge(profile.dateOfBirth)
              ] })
            ] })
          ]
        },
        profile._id
      )),
      /* @__PURE__ */ jsxs2(
        "button",
        {
          onClick: () => setShowAddFamilyModal(true),
          style: {
            padding: 16,
            borderRadius: 12,
            border: `1.5px dashed ${C.secondary}`,
            background: "transparent",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            color: C.muted
          },
          children: [
            /* @__PURE__ */ jsx2(UserPlus2, { size: 24 }),
            /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, fontWeight: 600 }, children: "Add Family Member" })
          ]
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxs2("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx2(
        ListPanel,
        {
          title: "Notifications",
          items: notifications.slice(0, 5),
          render: (n) => /* @__PURE__ */ jsxs2(Fragment2, { children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: n.title }),
              n.isRead === false && /* @__PURE__ */ jsx2("span", { style: { fontSize: 9, fontWeight: 700, color: "#fff", background: C.down, borderRadius: 8, padding: "1px 6px", textTransform: "uppercase" }, children: "New" })
            ] }),
            /* @__PURE__ */ jsx2("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: n.message }),
            n.createdAt && /* @__PURE__ */ jsx2("p", { style: { margin: "2px 0 0", fontSize: 10.5, color: C.muted }, children: new Date(n.createdAt).toLocaleString() })
          ] })
        }
      ),
      /* @__PURE__ */ jsx2(Panel, { title: "Emergency Information", subtitle: "Quick access to critical info", children: activeProfile && /* @__PURE__ */ jsxs2("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }, children: "BLOOD GROUP" }),
          /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text }, children: activeProfile.bloodGroup })
        ] }),
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }, children: "ALLERGIES" }),
          /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: activeProfile.allergies?.length > 0 ? activeProfile.allergies.map((allergy, i) => /* @__PURE__ */ jsx2("span", { style: { padding: "4px 8px", borderRadius: 12, background: "#F7E7E1", color: "#8C4A32", fontSize: 11, fontWeight: 600 }, children: allergy }, i)) : /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted }, children: "No known allergies" }) })
        ] }),
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }, children: "MEDICAL CONDITIONS" }),
          /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: activeProfile.medicalConditions?.length > 0 ? activeProfile.medicalConditions.map((condition, i) => /* @__PURE__ */ jsx2("span", { style: { padding: "4px 8px", borderRadius: 12, background: "#E4F1EA", color: "#2E6B4E", fontSize: 11, fontWeight: 600 }, children: condition }, i)) : /* @__PURE__ */ jsx2("span", { style: { fontSize: 12, color: C.muted }, children: "No known conditions" }) })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs2("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx2(
        ListPanel,
        {
          title: "Upcoming appointments",
          items: personalizedUpcoming,
          render: (u) => /* @__PURE__ */ jsxs2(Fragment2, { children: [
            /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: u.type }),
            /* @__PURE__ */ jsxs2("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: [
              u.doctor,
              " \xB7 ",
              u.date
            ] })
          ] }),
          action: appointments.length === 0 && /* @__PURE__ */ jsx2(
            "button",
            {
              onClick: () => navigate("/doctors"),
              style: {
                padding: "8px 16px",
                borderRadius: 8,
                border: `1.5px solid ${C.primary}`,
                background: "transparent",
                color: C.primary,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                marginTop: 12,
                width: "100%"
              },
              children: "Book Appointment"
            }
          )
        }
      ),
      /* @__PURE__ */ jsx2(Panel, { title: "Medication reminder", children: /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: prescriptions.length === 0 ? /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: "No active prescriptions" }) : prescriptions.flatMap(
        (prescription) => prescription.medicines.map((med, i) => /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
          /* @__PURE__ */ jsx2(Pill2, { size: 15, color: C.primaryDark }),
          /* @__PURE__ */ jsxs2("div", { children: [
            /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text }, children: [
              med.name,
              " ",
              med.dosage
            ] }),
            /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: [
              med.frequency,
              " \xB7 ",
              med.reminderTimes?.join(", ") || med.instructions || "As prescribed"
            ] })
          ] })
        ] }, `${prescription._id}-${i}`))
      ) }) }),
      /* @__PURE__ */ jsx2(Panel, { title: "Lab test results", subtitle: "Recent test results", children: /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: reports.slice(0, 3).map((report) => /* @__PURE__ */ jsxs2("div", { style: { padding: 8, borderRadius: 6, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 12, fontWeight: 600, color: C.text }, children: report.title }),
        /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: report.category })
      ] }, report._id)) }) })
    ] }),
    /* @__PURE__ */ jsx2(
      ListPanel,
      {
        title: "Payment history",
        items: payments.slice(0, 6),
        empty: "No payments yet.",
        render: (p) => {
          const statusColor = PAYMENT_STATUS_COLORS[p.status] || PAYMENT_STATUS_COLORS.pending;
          return /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [
            /* @__PURE__ */ jsxs2("div", { style: { minWidth: 0 }, children: [
              /* @__PURE__ */ jsx2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: PAYMENT_KIND_LABELS[p.kind] || p.kind }),
              /* @__PURE__ */ jsxs2("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: [
                new Date(p.createdAt).toLocaleDateString(),
                " \xB7 ",
                p.currency,
                " ",
                p.amount.toLocaleString()
              ] })
            ] }),
            /* @__PURE__ */ jsx2(
              "span",
              {
                style: {
                  padding: "3px 10px",
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "capitalize",
                  background: statusColor.bg,
                  color: statusColor.fg,
                  flexShrink: 0
                },
                children: p.status
              }
            )
          ] });
        },
        action: /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: () => navigate("/payments"),
            style: {
              padding: "8px 16px",
              borderRadius: 8,
              border: `1.5px solid ${C.primary}`,
              background: "transparent",
              color: C.primary,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              marginTop: 12,
              width: "100%"
            },
            children: "View all payments"
          }
        )
      }
    ),
    /* @__PURE__ */ jsx2(
      ListPanel,
      {
        title: "Order status",
        items: orders.flatMap((o) => (o.subOrders || []).map((so) => ({ order: o, so }))),
        empty: "No orders yet.",
        render: ({ order, so }) => {
          const status = so.orderStatus || so.bookingStatus;
          return /* @__PURE__ */ jsxs2("div", { children: [
            /* @__PURE__ */ jsxs2("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [
              /* @__PURE__ */ jsxs2("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ jsxs2("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: [
                  so.vendorName,
                  " \xB7 ",
                  so.vendorType === "laboratory" ? "Lab booking" : "Pharmacy order"
                ] }),
                /* @__PURE__ */ jsxs2("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: [
                  order.orderNumber,
                  " \xB7 ",
                  new Date(order.createdAt).toLocaleDateString()
                ] })
              ] }),
              /* @__PURE__ */ jsx2("span", { style: {
                padding: "3px 10px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                textTransform: "capitalize",
                flexShrink: 0,
                background: status === "cancelled" ? "#F6E3DE" : C.secondary,
                color: status === "cancelled" ? C.down : C.primaryDark
              }, children: String(status || "").replace(/_/g, " ") })
            ] }),
            /* @__PURE__ */ jsx2(OrderStatusSteps, { vendorType: so.vendorType, status })
          ] });
        },
        action: /* @__PURE__ */ jsx2(
          "button",
          {
            onClick: () => navigate("/my-orders"),
            style: {
              marginTop: 12,
              width: "100%"
            },
            children: "View all orders"
          }
        )
      }
    ),
    showAddFamilyModal && /* @__PURE__ */ jsx2(
      "div",
      {
        style: {
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1e3
        },
        onClick: () => setShowAddFamilyModal(false),
        children: /* @__PURE__ */ jsxs2(
          "div",
          {
            style: {
              background: C.card,
              borderRadius: 16,
              padding: 24,
              width: "100%",
              maxWidth: 400,
              maxHeight: "90vh",
              overflowY: "auto"
            },
            onClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ jsx2("h3", { style: { margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: C.text }, children: "Add Family Member" }),
              /* @__PURE__ */ jsxs2("form", { onSubmit: handleAddFamilyMember, style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Name *" }),
                  /* @__PURE__ */ jsx2(
                    "input",
                    {
                      type: "text",
                      required: true,
                      value: newFamilyMember.name,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, name: e.target.value }),
                      style: {
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: `1.5px solid ${C.secondary}`,
                        background: C.bg,
                        color: C.text,
                        fontSize: 13
                      }
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Relationship *" }),
                  /* @__PURE__ */ jsxs2(
                    "select",
                    {
                      required: true,
                      value: newFamilyMember.relationship,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, relationship: e.target.value }),
                      style: {
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: `1.5px solid ${C.secondary}`,
                        background: C.bg,
                        color: C.text,
                        fontSize: 13
                      },
                      children: [
                        /* @__PURE__ */ jsx2("option", { value: "", children: "Select relationship" }),
                        /* @__PURE__ */ jsx2("option", { value: "self", children: "Self" }),
                        /* @__PURE__ */ jsx2("option", { value: "spouse", children: "Spouse" }),
                        /* @__PURE__ */ jsx2("option", { value: "child", children: "Child" }),
                        /* @__PURE__ */ jsx2("option", { value: "mother", children: "Mother" }),
                        /* @__PURE__ */ jsx2("option", { value: "father", children: "Father" }),
                        /* @__PURE__ */ jsx2("option", { value: "sibling", children: "Sibling" }),
                        /* @__PURE__ */ jsx2("option", { value: "other", children: "Other" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Date of Birth *" }),
                  /* @__PURE__ */ jsx2(
                    "input",
                    {
                      type: "date",
                      required: true,
                      value: newFamilyMember.dateOfBirth,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, dateOfBirth: e.target.value }),
                      style: {
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: `1.5px solid ${C.secondary}`,
                        background: C.bg,
                        color: C.text,
                        fontSize: 13
                      }
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Blood Group" }),
                  /* @__PURE__ */ jsxs2(
                    "select",
                    {
                      value: newFamilyMember.bloodGroup,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, bloodGroup: e.target.value }),
                      style: {
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: `1.5px solid ${C.secondary}`,
                        background: C.bg,
                        color: C.text,
                        fontSize: 13
                      },
                      children: [
                        /* @__PURE__ */ jsx2("option", { value: "", children: "Select blood group" }),
                        /* @__PURE__ */ jsx2("option", { value: "A+", children: "A+" }),
                        /* @__PURE__ */ jsx2("option", { value: "A-", children: "A-" }),
                        /* @__PURE__ */ jsx2("option", { value: "B+", children: "B+" }),
                        /* @__PURE__ */ jsx2("option", { value: "B-", children: "B-" }),
                        /* @__PURE__ */ jsx2("option", { value: "AB+", children: "AB+" }),
                        /* @__PURE__ */ jsx2("option", { value: "AB-", children: "AB-" }),
                        /* @__PURE__ */ jsx2("option", { value: "O+", children: "O+" }),
                        /* @__PURE__ */ jsx2("option", { value: "O-", children: "O-" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs2("div", { children: [
                  /* @__PURE__ */ jsx2("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Gender" }),
                  /* @__PURE__ */ jsxs2(
                    "select",
                    {
                      value: newFamilyMember.gender,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, gender: e.target.value }),
                      style: {
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: `1.5px solid ${C.secondary}`,
                        background: C.bg,
                        color: C.text,
                        fontSize: 13
                      },
                      children: [
                        /* @__PURE__ */ jsx2("option", { value: "", children: "Select gender" }),
                        /* @__PURE__ */ jsx2("option", { value: "male", children: "Male" }),
                        /* @__PURE__ */ jsx2("option", { value: "female", children: "Female" }),
                        /* @__PURE__ */ jsx2("option", { value: "other", children: "Other" })
                      ]
                    }
                  )
                ] }),
                newFamilyMember.relationship && newFamilyMember.relationship !== "self" && /* @__PURE__ */ jsxs2("label", { style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12, color: C.text, cursor: "pointer" }, children: [
                  /* @__PURE__ */ jsx2(
                    "input",
                    {
                      type: "checkbox",
                      required: true,
                      checked: newFamilyMember.consentConfirmed,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, consentConfirmed: e.target.checked }),
                      style: { marginTop: 2 }
                    }
                  ),
                  /* @__PURE__ */ jsx2("span", { children: "I have consent to manage this person's health records and will keep their information private." })
                ] }),
                /* @__PURE__ */ jsxs2("div", { style: { display: "flex", gap: 12, marginTop: 8 }, children: [
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      type: "button",
                      onClick: () => setShowAddFamilyModal(false),
                      style: {
                        flex: 1,
                        padding: "12px",
                        borderRadius: 8,
                        border: `1.5px solid ${C.secondary}`,
                        background: "transparent",
                        color: C.text,
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer"
                      },
                      children: "Cancel"
                    }
                  ),
                  /* @__PURE__ */ jsx2(
                    "button",
                    {
                      type: "submit",
                      style: {
                        flex: 1,
                        padding: "12px",
                        borderRadius: 8,
                        border: "none",
                        background: C.primary,
                        color: "white",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer"
                      },
                      children: "Add Member"
                    }
                  )
                ] })
              ] })
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsx2(
      QuickActionUploadReport,
      {
        isOpen: showUploadModal,
        onClose: () => setShowUploadModal(false),
        profileId: activeProfile?._id,
        onSuccess: () => {
          loadReports(activeProfile._id);
        }
      }
    ),
    /* @__PURE__ */ jsx2(
      AddHealthReadingModal,
      {
        isOpen: showAddReadingModal,
        onClose: () => setShowAddReadingModal(false),
        profileId: activeProfile?._id,
        onAdd: () => {
          loadHealthReadings(activeProfile._id);
        }
      }
    )
  ] });
}
var PatientDashboard_default = PatientDashboard;
export {
  PatientDashboard_default as default
};
