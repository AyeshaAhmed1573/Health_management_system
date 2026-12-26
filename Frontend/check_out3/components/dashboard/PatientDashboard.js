// src/components/dashboard/PatientDashboard.jsx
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
    { label: "Medical Reports", value: reports.length.toString(), change: null, icon: FileText },
    { label: "Upcoming Appointments", value: appointments.length.toString(), change: null, icon: CalendarCheck },
    { label: "Lab Bookings", value: "0", change: null, icon: FlaskConical },
    { label: "Active Prescriptions", value: prescriptions.length.toString(), change: null, icon: Pill },
    { label: "Medicine Orders", value: "0", change: null, icon: Package },
    { label: "Recent Readings", value: healthReadings.length.toString(), change: null, icon: ActivityIcon }
  ];
  return /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }, children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("h2", { style: { margin: 0, fontSize: 24, fontWeight: 800, color: C.text }, children: [
          "Welcome back, ",
          user?.name || "Patient",
          "!"
        ] }),
        /* @__PURE__ */ jsx("p", { style: { margin: "4px 0 0", fontSize: 13, color: C.muted }, children: (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) })
      ] }),
      profiles.length > 0 && /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Viewing:" }),
        /* @__PURE__ */ jsx(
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
            children: profiles.map((profile) => /* @__PURE__ */ jsxs("option", { value: profile._id, children: [
              profile.name,
              " (",
              profile.relationship,
              ")"
            ] }, profile._id))
          }
        ),
        /* @__PURE__ */ jsx(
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
            children: /* @__PURE__ */ jsx(UserPlus, { size: 16, color: C.primaryDark })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: grid(3), className: "responsive-grid-6", children: dynamicMetrics.map((m, i) => /* @__PURE__ */ jsx(MetricCard, { m }, i)) }),
    /* @__PURE__ */ jsx("div", { style: grid(1), className: "responsive-grid-6", children: /* @__PURE__ */ jsx(
      QuickActions,
      {
        actions: [
          {
            icon: Upload,
            label: "Upload Report",
            onClick: () => setShowUploadModal(true)
          },
          { icon: CalendarCheck, label: "Book Appointment", onClick: () => navigate("/doctors") },
          { icon: CalendarCheck, label: "My Appointments", onClick: () => navigate("/appointments") },
          { icon: FileText, label: "My Prescriptions", onClick: () => navigate("/prescriptions") },
          { icon: FlaskConical, label: "Book Lab Test", onClick: () => navigate("/lab") },
          { icon: Pill, label: "Order Medicines", onClick: () => navigate("/pharmacy") },
          { icon: Package, label: "My Orders", onClick: () => navigate("/my-orders") },
          { icon: ActivityIcon, label: "Add Reading", onClick: () => setShowAddReadingModal(true) },
          { icon: UserPlus, label: "Add Family Member", onClick: () => setShowAddFamilyModal(true) }
        ]
      }
    ) }),
    /* @__PURE__ */ jsxs(Panel, { title: "Medical Reports", subtitle: "AI-analyzed reports", children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }, children: [
        /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 12, color: C.muted }, children: [
          "You have ",
          reports.length,
          " report(s) uploaded"
        ] }),
        /* @__PURE__ */ jsx(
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
      /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 12, maxHeight: 250, overflowY: "auto" }, children: reports.length === 0 ? /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: 'No reports uploaded yet. Click "Upload Report" to add your first report.' }) : reports.slice(0, 3).map((report) => /* @__PURE__ */ jsxs(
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
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }, children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: report.title }),
                /* @__PURE__ */ jsx("p", { style: { margin: "4px 0 0", fontSize: 11, color: C.muted }, children: report.category })
              ] }),
              /* @__PURE__ */ jsx(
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
            report.aiSummary && /* @__PURE__ */ jsxs("p", { style: { margin: "8px 0 0", fontSize: 11, color: C.muted, lineHeight: 1.4 }, children: [
              report.aiSummary.substring(0, 80),
              "..."
            ] })
          ]
        },
        report._id
      )) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx(Panel, { title: "Health metrics over time", subtitle: "Weight (kg), BP (systolic), sugar (mg/dL)", children: /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 230, children: /* @__PURE__ */ jsxs(LineChart, { data: getHealthMetricsChartData(), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
        /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
        /* @__PURE__ */ jsx(XAxis, { dataKey: "m", tick: { fontSize: 11, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
        /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 11, fill: C.muted }, axisLine: false, tickLine: false }),
        /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
        /* @__PURE__ */ jsx(Legend, { iconType: "circle", iconSize: 8, formatter: (v) => /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.muted }, children: v }) }),
        /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "weight", name: "Weight", stroke: C.primary, strokeWidth: 2.5, dot: { r: 3 }, connectNulls: true }),
        /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "bp", name: "Blood pressure", stroke: C.primaryDark, strokeWidth: 2.5, dot: { r: 3 }, connectNulls: true }),
        /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "sugar", name: "Sugar", stroke: "#C9A24E", strokeWidth: 2.5, dot: { r: 3 }, connectNulls: true })
      ] }) }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Current Health Readings", subtitle: "Latest recorded values", children: /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 16 }, children: (() => {
        const bpReading = getLatestReadingByType("blood_pressure");
        const sugarReading = getLatestReadingByType("blood_sugar");
        const weightReading = getLatestReadingByType("weight");
        const bmiReading = getLatestReadingByType("bmi");
        return /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx(HeartPulse, { size: 16, color: C.primaryDark }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Blood Pressure" })
            ] }),
            bpReading ? /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: [
                bpReading.systolic,
                "/",
                bpReading.diastolic
              ] }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: "mmHg" })
            ] }) : /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] }),
          /* @__PURE__ */ jsxs("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx(Droplet, { size: 16, color: "#C9A24E" }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Blood Sugar" })
            ] }),
            sugarReading ? /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: sugarReading.value }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: sugarReading.unit }),
              sugarReading.mealContext && /* @__PURE__ */ jsxs("span", { style: { fontSize: 10, color: C.muted, marginLeft: 8 }, children: [
                "(",
                sugarReading.mealContext,
                ")"
              ] })
            ] }) : /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] }),
          /* @__PURE__ */ jsxs("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx(Scale, { size: 16, color: C.primary }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "Weight" })
            ] }),
            weightReading ? /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: weightReading.value }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: weightReading.unit })
            ] }) : /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] }),
          /* @__PURE__ */ jsxs("div", { style: { padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx(Activity, { size: 16, color: C.accent }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600, color: C.muted }, children: "BMI" })
            ] }),
            bmiReading ? /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 20, fontWeight: 700, color: C.text }, children: bmiReading.value }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted, marginLeft: 4 }, children: bmiReading.unit })
            ] }) : /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted }, children: "No reading recorded" })
          ] })
        ] });
      })() }) })
    ] }),
    /* @__PURE__ */ jsx(AIInsightsPanel, { profileId: activeProfile?._id, refreshKey: `${reports.length}-${healthReadings.length}` }),
    /* @__PURE__ */ jsx(Panel, { title: "Health Readings Trends", subtitle: "Track each parameter over time", children: /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsxs("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "Blood Pressure" }),
        /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs(LineChart, { data: getChartDataByType("blood_pressure"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx(XAxis, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
          /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "systolic", name: "Systolic", stroke: C.primaryDark, strokeWidth: 2, dot: { r: 3 }, connectNulls: true }),
          /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "diastolic", name: "Diastolic", stroke: C.primary, strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "Blood Sugar" }),
        /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs(LineChart, { data: getChartDataByType("blood_sugar"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx(XAxis, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
          /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "value", name: "Blood Sugar", stroke: "#C9A24E", strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "Weight" }),
        /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs(LineChart, { data: getChartDataByType("weight"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx(XAxis, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
          /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "value", name: "Weight", stroke: C.primary, strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx("h4", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }, children: "BMI" }),
        /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs(LineChart, { data: getChartDataByType("bmi"), margin: { top: 5, right: 10, left: -18, bottom: 0 }, children: [
          /* @__PURE__ */ jsx(CartesianGrid, { stroke: C.secondary, vertical: false }),
          /* @__PURE__ */ jsx(XAxis, { dataKey: "date", tick: { fontSize: 10, fill: C.muted }, axisLine: { stroke: C.secondary }, tickLine: false }),
          /* @__PURE__ */ jsx(YAxis, { tick: { fontSize: 10, fill: C.muted }, axisLine: false, tickLine: false }),
          /* @__PURE__ */ jsx(Tooltip, { ...tooltipStyle }),
          /* @__PURE__ */ jsx(Line, { type: "monotone", dataKey: "value", name: "BMI", stroke: C.accent, strokeWidth: 2, dot: { r: 3 }, connectNulls: true })
        ] }) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(Panel, { title: "Family Profiles", subtitle: "Manage your family members", children: /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }, children: [
      profiles.map((profile) => /* @__PURE__ */ jsxs(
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
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }, children: [
              /* @__PURE__ */ jsx("div", { style: { width: 40, height: 40, borderRadius: "50%", background: C.secondary, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx("span", { style: { fontSize: 16, fontWeight: 700, color: C.primaryDark }, children: profile.name.charAt(0) }) }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: profile.name }),
                /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: profile.relationship })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, fontSize: 11, color: C.muted }, children: [
              /* @__PURE__ */ jsxs("span", { children: [
                "Blood: ",
                profile.bloodGroup
              ] }),
              /* @__PURE__ */ jsxs("span", { children: [
                "Age: ",
                calculateAge(profile.dateOfBirth)
              ] })
            ] })
          ]
        },
        profile._id
      )),
      /* @__PURE__ */ jsxs(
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
            /* @__PURE__ */ jsx(UserPlus, { size: 24 }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600 }, children: "Add Family Member" })
          ]
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxs("div", { style: grid(2), className: "responsive-grid-2", children: [
      /* @__PURE__ */ jsx(
        ListPanel,
        {
          title: "Notifications",
          items: notifications.slice(0, 5),
          render: (n) => /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6 }, children: [
              /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: n.title }),
              n.isRead === false && /* @__PURE__ */ jsx("span", { style: { fontSize: 9, fontWeight: 700, color: "#fff", background: C.down, borderRadius: 8, padding: "1px 6px", textTransform: "uppercase" }, children: "New" })
            ] }),
            /* @__PURE__ */ jsx("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: n.message }),
            n.createdAt && /* @__PURE__ */ jsx("p", { style: { margin: "2px 0 0", fontSize: 10.5, color: C.muted }, children: new Date(n.createdAt).toLocaleString() })
          ] })
        }
      ),
      /* @__PURE__ */ jsx(Panel, { title: "Emergency Information", subtitle: "Quick access to critical info", children: activeProfile && /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 12 }, children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }, children: "BLOOD GROUP" }),
          /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 14, fontWeight: 700, color: C.text }, children: activeProfile.bloodGroup })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }, children: "ALLERGIES" }),
          /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: activeProfile.allergies?.length > 0 ? activeProfile.allergies.map((allergy, i) => /* @__PURE__ */ jsx("span", { style: { padding: "4px 8px", borderRadius: 12, background: "#F7E7E1", color: "#8C4A32", fontSize: 11, fontWeight: 600 }, children: allergy }, i)) : /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted }, children: "No known allergies" }) })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }, children: "MEDICAL CONDITIONS" }),
          /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 }, children: activeProfile.medicalConditions?.length > 0 ? activeProfile.medicalConditions.map((condition, i) => /* @__PURE__ */ jsx("span", { style: { padding: "4px 8px", borderRadius: 12, background: "#E4F1EA", color: "#2E6B4E", fontSize: 11, fontWeight: 600 }, children: condition }, i)) : /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.muted }, children: "No known conditions" }) })
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: grid(3), className: "responsive-grid-3", children: [
      /* @__PURE__ */ jsx(
        ListPanel,
        {
          title: "Upcoming appointments",
          items: personalizedUpcoming,
          render: (u) => /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: u.type }),
            /* @__PURE__ */ jsxs("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: [
              u.doctor,
              " \xB7 ",
              u.date
            ] })
          ] }),
          action: appointments.length === 0 && /* @__PURE__ */ jsx(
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
      /* @__PURE__ */ jsx(Panel, { title: "Medication reminder", children: /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 10 }, children: prescriptions.length === 0 ? /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }, children: "No active prescriptions" }) : prescriptions.flatMap(
        (prescription) => prescription.medicines.map((med, i) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
          /* @__PURE__ */ jsx(Pill, { size: 15, color: C.primaryDark }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text }, children: [
              med.name,
              " ",
              med.dosage
            ] }),
            /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: [
              med.frequency,
              " \xB7 ",
              med.reminderTimes?.join(", ") || med.instructions || "As prescribed"
            ] })
          ] })
        ] }, `${prescription._id}-${i}`))
      ) }) }),
      /* @__PURE__ */ jsx(Panel, { title: "Lab test results", subtitle: "Recent test results", children: /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: reports.slice(0, 3).map((report) => /* @__PURE__ */ jsxs("div", { style: { padding: 8, borderRadius: 6, background: C.secondary, border: `1px solid ${C.secondary}` }, children: [
        /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 12, fontWeight: 600, color: C.text }, children: report.title }),
        /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 11, color: C.muted }, children: report.category })
      ] }, report._id)) }) })
    ] }),
    /* @__PURE__ */ jsx(
      ListPanel,
      {
        title: "Payment history",
        items: payments.slice(0, 6),
        empty: "No payments yet.",
        render: (p) => {
          const statusColor = PAYMENT_STATUS_COLORS[p.status] || PAYMENT_STATUS_COLORS.pending;
          return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [
            /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
              /* @__PURE__ */ jsx("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: PAYMENT_KIND_LABELS[p.kind] || p.kind }),
              /* @__PURE__ */ jsxs("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: [
                new Date(p.createdAt).toLocaleDateString(),
                " \xB7 ",
                p.currency,
                " ",
                p.amount.toLocaleString()
              ] })
            ] }),
            /* @__PURE__ */ jsx(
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
        action: /* @__PURE__ */ jsx(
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
    /* @__PURE__ */ jsx(
      ListPanel,
      {
        title: "Order status",
        items: orders.flatMap((o) => (o.subOrders || []).map((so) => ({ order: o, so }))),
        empty: "No orders yet.",
        render: ({ order, so }) => {
          const status = so.orderStatus || so.bookingStatus;
          return /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }, children: [
              /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
                /* @__PURE__ */ jsxs("p", { style: { margin: 0, fontSize: 13, fontWeight: 700, color: C.text }, children: [
                  so.vendorName,
                  " \xB7 ",
                  so.vendorType === "laboratory" ? "Lab booking" : "Pharmacy order"
                ] }),
                /* @__PURE__ */ jsxs("p", { style: { margin: "2px 0 0", fontSize: 11.5, color: C.muted }, children: [
                  order.orderNumber,
                  " \xB7 ",
                  new Date(order.createdAt).toLocaleDateString()
                ] })
              ] }),
              /* @__PURE__ */ jsx("span", { style: {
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
            /* @__PURE__ */ jsx(OrderStatusSteps, { vendorType: so.vendorType, status })
          ] });
        },
        action: /* @__PURE__ */ jsx(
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
    showAddFamilyModal && /* @__PURE__ */ jsx(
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
        children: /* @__PURE__ */ jsxs(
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
              /* @__PURE__ */ jsx("h3", { style: { margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: C.text }, children: "Add Family Member" }),
              /* @__PURE__ */ jsxs("form", { onSubmit: handleAddFamilyMember, style: { display: "flex", flexDirection: "column", gap: 16 }, children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Name *" }),
                  /* @__PURE__ */ jsx(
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
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Relationship *" }),
                  /* @__PURE__ */ jsxs(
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
                        /* @__PURE__ */ jsx("option", { value: "", children: "Select relationship" }),
                        /* @__PURE__ */ jsx("option", { value: "self", children: "Self" }),
                        /* @__PURE__ */ jsx("option", { value: "spouse", children: "Spouse" }),
                        /* @__PURE__ */ jsx("option", { value: "child", children: "Child" }),
                        /* @__PURE__ */ jsx("option", { value: "mother", children: "Mother" }),
                        /* @__PURE__ */ jsx("option", { value: "father", children: "Father" }),
                        /* @__PURE__ */ jsx("option", { value: "sibling", children: "Sibling" }),
                        /* @__PURE__ */ jsx("option", { value: "other", children: "Other" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Date of Birth *" }),
                  /* @__PURE__ */ jsx(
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
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Blood Group" }),
                  /* @__PURE__ */ jsxs(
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
                        /* @__PURE__ */ jsx("option", { value: "", children: "Select blood group" }),
                        /* @__PURE__ */ jsx("option", { value: "A+", children: "A+" }),
                        /* @__PURE__ */ jsx("option", { value: "A-", children: "A-" }),
                        /* @__PURE__ */ jsx("option", { value: "B+", children: "B+" }),
                        /* @__PURE__ */ jsx("option", { value: "B-", children: "B-" }),
                        /* @__PURE__ */ jsx("option", { value: "AB+", children: "AB+" }),
                        /* @__PURE__ */ jsx("option", { value: "AB-", children: "AB-" }),
                        /* @__PURE__ */ jsx("option", { value: "O+", children: "O+" }),
                        /* @__PURE__ */ jsx("option", { value: "O-", children: "O-" })
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("label", { style: { display: "block", fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }, children: "Gender" }),
                  /* @__PURE__ */ jsxs(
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
                        /* @__PURE__ */ jsx("option", { value: "", children: "Select gender" }),
                        /* @__PURE__ */ jsx("option", { value: "male", children: "Male" }),
                        /* @__PURE__ */ jsx("option", { value: "female", children: "Female" }),
                        /* @__PURE__ */ jsx("option", { value: "other", children: "Other" })
                      ]
                    }
                  )
                ] }),
                newFamilyMember.relationship && newFamilyMember.relationship !== "self" && /* @__PURE__ */ jsxs("label", { style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12, color: C.text, cursor: "pointer" }, children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      required: true,
                      checked: newFamilyMember.consentConfirmed,
                      onChange: (e) => setNewFamilyMember({ ...newFamilyMember, consentConfirmed: e.target.checked }),
                      style: { marginTop: 2 }
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { children: "I have consent to manage this person's health records and will keep their information private." })
                ] }),
                /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 12, marginTop: 8 }, children: [
                  /* @__PURE__ */ jsx(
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
                  /* @__PURE__ */ jsx(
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
    /* @__PURE__ */ jsx(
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
    /* @__PURE__ */ jsx(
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
