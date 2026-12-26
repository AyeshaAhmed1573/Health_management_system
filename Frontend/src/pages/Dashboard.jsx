import React, { useState, useEffect, useRef, useCallback } from "react";

import { useLocation } from "wouter";

import {

  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,

  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,

  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,

} from "recharts";

import {

  LayoutDashboard, Users, DollarSign, BedDouble, Clock, CalendarCheck,

  Stethoscope, FileText, Star, Pill, FlaskConical, Activity, TrendingUp,

  TrendingDown, Bell, Search, Plus, Package, AlertTriangle, CheckCircle2,

  UserCog, ClipboardList, Beaker, Menu, X, HeartPulse, Syringe, ChevronRight,

  Settings, ShieldCheck, UserPlus, Upload, Activity as ActivityIcon,
  Droplet, Scale, Eye, CheckCircle, XCircle, RefreshCw,
} from "lucide-react";

import { useAuth } from "@/lib/authContext";

import { patientProfilesApi, healthReadingsApi, notificationsApi, reportsApi, doctorDashboardApi, paymentsApi, prescriptionsApi, appointmentsApi } from "@/lib/api";

import QuickActionUploadReport from "@/components/reports/QuickActionUploadReport";

import AddHealthReadingModal from "@/components/health/AddHealthReadingModal";

import ProductManagement from "@/pages/ProductManagement";
import LabTestManagement from "@/pages/LabTestManagement";
import AIInsightsPanel from "@/components/health/AIInsightsPanel";
import LogoutButton from "@/components/ui/LogoutButton";
import AddFamilyMemberModal from "@/components/profiles/AddFamilyMemberModal";
import { openProtectedFile } from "@/lib/session";
import { getSocket } from "@/lib/socket";
import { friendlyError } from '../lib/errors';
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import DoctorDashboard from "@/components/dashboard/DoctorDashboard";
import PatientDashboard from "@/components/dashboard/PatientDashboard";
import { LabDashboard, PharmacyDashboard } from "@/components/dashboard/VendorDashboards";
import { C, font, numFont, patient, MetricCard, Panel, PAYMENT_KIND_LABELS, PAYMENT_STATUS_COLORS, ChartEmpty, tooltipStyle, LineC, AreaC, BarC, PIE_COLORS, PieC, RadarC, ListPanel, ORDER_STEPS, OrderStatusSteps, QuickActions, grid } from "@/components/dashboard/ui";

/* ---------------------------------- App shell ---------------------------------- */



const ROLE_META = {

  admin: { label: "Admin", icon: LayoutDashboard },

  doctor: { label: "Doctor", icon: Stethoscope },

  patient: { label: "Patient", icon: HeartPulse },

  lab: { label: "Lab", icon: FlaskConical },

  pharmacy: { label: "Pharmacy", icon: Pill },

};



// The backend calls this role "laboratory"; the dashboard config below is keyed "lab".
const dashRole = (r) => (r === "laboratory" ? "lab" : r);

function greetingFor(user) {

  if (user.role === "admin") return "Facility overview";

  if (dashRole(user.role) === "lab") return user.name + " — Diagnostics";

  if (user.role === "pharmacy") return user.name + " — Pharmacy";

  return user.name;

}



function subtitleFor(user) {

  if (user.role === "doctor" && user.specialization) return `${ROLE_META[dashRole(user.role)].label} · ${user.specialization}`;

  if (user.role === "patient" && user.condition) return `Patient · ${user.condition}`;

  return (ROLE_META[dashRole(user.role)]?.label || "Account") + " dashboard";

}



export default function HealthcarePlatform({ currentUser }) {

  const { token } = useAuth();

  const [navOpen, setNavOpen] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);

  const [notifications, setNotifications] = useState([]);

  const notificationRef = useRef(null);

  const role = dashRole(currentUser.role);

  const meta = ROLE_META[role];

  const Icon = meta.icon;



  // Load notifications for admin users

  useEffect(() => {

    if (role === 'admin' && token) {

      loadAdminNotifications();

    }

  }, [role, token]);



  const loadAdminNotifications = async () => {

    try {

      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

      const response = await fetch(`${API_BASE_URL}/admin/approvals/pending`, {

        headers: { 'Authorization': `Bearer ${token}` }

      });



      if (response.ok) {

        const data = await response.json();

        const notificationList = [];



        data.pendingDoctors?.forEach(doctor => {

          notificationList.push({

            id: doctor._id,

            type: 'doctor',

            message: `New doctor registration: ${doctor.userId?.name || 'Unknown'}`,

            timestamp: doctor.createdAt,

            read: false

          });

        });



        data.pendingLaboratories?.forEach(lab => {

          notificationList.push({

            id: lab._id,

            type: 'laboratory',

            message: `New laboratory registration: ${lab.userId?.name || 'Unknown'}`,

            timestamp: lab.createdAt,

            read: false

          });

        });



        data.pendingPharmacies?.forEach(pharmacy => {

          notificationList.push({

            id: pharmacy._id,

            type: 'pharmacy',

            message: `New pharmacy registration: ${pharmacy.userId?.name || 'Unknown'}`,

            timestamp: pharmacy.createdAt,

            read: false

          });

        });



        setNotifications(notificationList.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));

        setUnreadCount(data.totalPending || 0);

      }

    } catch (error) {

      console.error('Failed to load admin notifications:', error);

    }

  };



  const markAsRead = (notificationId) => {

    setNotifications(prev =>

      prev.map(notif =>

        notif.id === notificationId ? { ...notif, read: true } : notif

      )

    );

    setUnreadCount(prev => Math.max(0, prev - 1));

  };



  const markAllAsRead = () => {

    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));

    setUnreadCount(0);

  };



  useEffect(() => {

    const handleClickOutside = (event) => {

      if (notificationRef.current && !notificationRef.current.contains(event.target)) {

        setNotificationOpen(false);

      }

    };



    const handleEscape = (event) => {

      if (event.key === 'Escape') {

        setNotificationOpen(false);

      }

    };



    if (notificationOpen) {

      document.addEventListener('mousedown', handleClickOutside);

      document.addEventListener('keydown', handleEscape);

    }



    return () => {

      document.removeEventListener('mousedown', handleClickOutside);

      document.removeEventListener('keydown', handleEscape);

    };

  }, [notificationOpen]);



  const dashboards = {

    admin: <AdminDashboard />,

    doctor: <DoctorDashboard currentUser={currentUser} />,

    patient: <PatientDashboard currentUser={currentUser} />,

    lab: <LabDashboard />,

    pharmacy: <PharmacyDashboard />,

  };



  const initials = currentUser.name.split(" ").map((w) => w[0]).slice(0, 2).join("");



  return (

    <div style={{ fontFamily: font, background: C.bg, minHeight: "100vh", color: C.text }}>

      <style>{`

        * { box-sizing: border-box; }

        @media (max-width: 980px) {

          .responsive-grid-2 { grid-template-columns: 1fr !important; }

          .responsive-grid-6 { grid-template-columns: repeat(2,minmax(0,1fr)) !important; }

          .responsive-grid-3 { grid-template-columns: 1fr !important; }

          .responsive-span-2 { grid-column: span 1 !important; }

          .sidebar-fixed { transform: translateX(-100%); position: fixed !important; height: 100vh; }

          .sidebar-fixed.open { transform: translateX(0); }

        }

        @media (max-width: 560px) {

          .responsive-grid-6 { grid-template-columns: 1fr !important; }

        }

        .mobile-menu-btn { display: none !important; }

        @media (max-width: 980px) {

          .mobile-menu-btn { display: flex !important; }

        }

      `}</style>



      <div style={{ display: "flex" }}>

        <aside

          className={`sidebar-fixed${navOpen ? " open" : ""}`}

          style={{

            width: 220, flexShrink: 0, background: C.card, minHeight: "100vh",

            padding: "22px 14px", position: "sticky", top: 0, alignSelf: "flex-start",

            borderRight: `1px solid ${C.secondary}`, transition: "transform .25s ease", zIndex: 20,

            display: "flex", flexDirection: "column",

          }}

        >

          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 22px" }}>

            <div style={{ width: 34, height: 34, borderRadius: 10, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>

              <HeartPulse size={18} color="#fff" />

            </div>

            <span style={{ fontWeight: 800, fontSize: 15.5, color: C.text }}>Intelli Health</span>

          </div>



          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>

            <button

              style={{

                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",

                borderRadius: 10, border: "none", cursor: "default", fontFamily: font,

                fontSize: 13.5, fontWeight: 700, textAlign: "left",

                background: C.primary, color: "#fff",

              }}

            >

              <Icon size={17} />

              {meta.label}

            </button>

          </nav>



          <div style={{ marginTop: 18, padding: "12px", borderRadius: 12, background: C.secondary }}>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>

              <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 12, flexShrink: 0 }}>

                {initials}

              </div>

              <div style={{ minWidth: 0 }}>

                <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{currentUser.name}</p>

                <p style={{ margin: 0, fontSize: 11, color: C.primaryDark, fontWeight: 600 }}>ID: {currentUser.id}</p>

              </div>

            </div>

          </div>



          <div style={{ marginTop: 14, padding: "12px", borderRadius: 12, background: C.secondary }}>

            <ShieldCheck size={16} color={C.primaryDark} />

            <p style={{ margin: "6px 0 0", fontSize: 11.5, color: C.primaryDark, fontWeight: 600, lineHeight: 1.5 }}>

              HIPAA-compliant · encrypted at rest.

            </p>

          </div>



          <LogoutButton variant="sidebar" />

        </aside>



        <main style={{ flex: 1, minWidth: 0 }}>

          <header

            style={{

              display: "flex", alignItems: "center", justifyContent: "space-between",

              padding: "16px 24px", background: C.card, borderBottom: `1px solid ${C.secondary}`,

              position: "sticky", top: 0, zIndex: 10,

            }}

          >

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>

              <button

                onClick={() => setNavOpen((v) => !v)}

                className="mobile-menu-btn"

                style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}

                aria-label="Toggle menu"

              >

                {navOpen ? <X size={20} /> : <Menu size={20} />}

              </button>

              <div>

                <p style={{ margin: 0, fontSize: 11.5, color: C.muted, fontWeight: 700, letterSpacing: 0.3, textTransform: "uppercase" }}>

                  {subtitleFor(currentUser)}

                </p>

                <h1 style={{ margin: "2px 0 0", fontSize: 19, fontWeight: 800, color: C.text }}>{greetingFor(currentUser)}</h1>

              </div>

            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>

              <div style={{ position: "relative", display: "flex", alignItems: "center" }}>

                <Search size={15} color={C.muted} style={{ position: "absolute", left: 10 }} />

                <input

                  placeholder="Search..."

                  style={{

                    padding: "8px 12px 8px 32px", borderRadius: 10, border: `1px solid ${C.secondary}`,

                    background: C.bg, fontSize: 13, fontFamily: font, width: 170, color: C.text, outline: "none",

                  }}

                />

              </div>

              <div style={{ position: "relative" }} ref={notificationRef}>

                <button

                  onClick={() => setNotificationOpen(!notificationOpen)}

                  style={{ position: "relative", background: C.bg, border: `1px solid ${C.secondary}`, borderRadius: 10, width: 36, height: 36, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}

                  aria-label="Notifications"

                  role="button"

                >

                  <Bell size={16} color={C.muted} />

                  {unreadCount > 0 && (

                    <span style={{ position: "absolute", top: 6, right: 7, width: 7, height: 7, borderRadius: "50%", background: C.down }} />

                  )}

                </button>



                {notificationOpen && (

                  <div

                    style={{

                      position: "absolute",

                      top: "calc(100% + 8px)",

                      right: 0,

                      width: 320,

                      background: C.card,

                      borderRadius: 12,

                      border: `1px solid ${C.secondary}`,

                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",

                      zIndex: 1000,

                      maxHeight: 400,

                      overflow: "hidden",

                    }}

                  >

                    <div style={{ padding: "12px 16px", borderBottom: `1px solid ${C.secondary}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>

                      <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>Notifications</h4>

                      {unreadCount > 0 && (

                        <button

                          onClick={markAllAsRead}

                          style={{

                            padding: "4px 8px",

                            borderRadius: 6,

                            border: "none",

                            background: C.primary + "15",

                            color: C.primary,

                            fontSize: 11,

                            fontWeight: 600,

                            cursor: "pointer",

                          }}

                        >

                          Mark all as read

                        </button>

                      )}

                    </div>



                    <div style={{ maxHeight: 300, overflowY: "auto" }}>

                      {notifications.length === 0 ? (

                        <div style={{ padding: 24, textAlign: "center" }}>

                          <CheckCircle2 size={32} color={C.up} style={{ marginBottom: 8 }} />

                          <p style={{ margin: 0, fontSize: 12, color: C.muted, fontWeight: 600 }}>No new notifications</p>

                        </div>

                      ) : (

                        notifications.slice(0, 5).map((notification) => (

                          <div

                            key={notification.id}

                            onClick={() => {

                              markAsRead(notification.id);

                              setNotificationOpen(false);

                            }}

                            style={{

                              padding: "12px 16px",

                              borderBottom: `1px solid ${C.secondary}`,

                              cursor: "pointer",

                              background: notification.read ? "transparent" : C.primary + "08",

                              transition: "background 0.2s",

                            }}

                            onMouseEnter={(e) => e.currentTarget.style.background = C.secondary}

                            onMouseLeave={(e) => e.currentTarget.style.background = notification.read ? "transparent" : C.primary + "08"}

                          >

                            <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>

                              <div

                                style={{

                                  width: 8,

                                  height: 8,

                                  borderRadius: "50%",

                                  background: notification.read ? "transparent" : C.down,

                                  marginTop: 6,

                                  flexShrink: 0,

                                }}

                              />

                              <div style={{ flex: 1 }}>

                                <p style={{ margin: 0, fontSize: 12, color: C.text, fontWeight: notification.read ? 400 : 600 }}>

                                  {notification.message}

                                </p>

                                <p style={{ margin: "4px 0 0", fontSize: 10, color: C.muted }}>

                                  {notification.timestamp ? new Date(notification.timestamp).toLocaleString() : 'Just now'}

                                </p>

                              </div>

                            </div>

                          </div>

                        ))

                      )}

                    </div>

                  </div>

                )}

              </div>

              <div

                style={{

                  width: 36, height: 36, borderRadius: "50%", background: C.primary,

                  display: "flex", alignItems: "center", justifyContent: "center",

                  color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0,

                }}

              >

                {initials}

              </div>

            </div>

          </header>



          <div style={{ padding: 24 }}>{dashboards[role]}</div>

        </main>

      </div>

    </div>

  );

}