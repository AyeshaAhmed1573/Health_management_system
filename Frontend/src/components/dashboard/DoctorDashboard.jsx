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
import { openProtectedFile } from "@/lib/session";
import { getSocket } from "@/lib/socket";
import { friendlyError } from '../../lib/errors';
import { C, font, numFont, patient, MetricCard, Panel, PAYMENT_KIND_LABELS, PAYMENT_STATUS_COLORS, ChartEmpty, tooltipStyle, LineC, AreaC, BarC, PIE_COLORS, PieC, RadarC, ListPanel, ORDER_STEPS, OrderStatusSteps, QuickActions, grid } from "./ui";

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

      setError(friendlyError(err, 'Could not load dashboard data'));

    } finally {

      setLoading(false);

    }

  }, []);



  useEffect(() => {

    load();

    const interval = window.setInterval(load, 30000);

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

  const displayValue = (value) => (isLoading ? "…" : value ?? 0);



  const metrics = [

    { label: "Total appointments", value: displayValue(stats.totalAppointments), icon: CalendarCheck },

    { label: "Pending appointments", value: displayValue(stats.pendingAppointments), icon: Clock },

    { label: "Confirmed appointments", value: displayValue(stats.confirmedAppointments), icon: CheckCircle2 },

    { label: "Completed appointments", value: displayValue(stats.completedAppointments), icon: CheckCircle },

    { label: "Total patients", value: displayValue(stats.totalPatients), icon: Users },

    { label: "Prescriptions written", value: displayValue(stats.prescriptionsWritten), icon: Pill },

    { label: "Average rating", value: isLoading ? "…" : stats.averageRating == null ? "N/A" : stats.averageRating.toFixed(1), icon: Star },

    { label: "Today's appointments", value: displayValue(stats.todaysAppointments), icon: Activity },

    { label: "Pending lab reports", value: displayValue(stats.pendingLabReports), icon: FileText },

    { label: "Completed lab reports", value: displayValue(stats.completedLabReports), icon: FlaskConical },

  ];



  return (

    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {error && (

        <div style={{ background: "#FFF4F0", border: "1px solid #F3C7B8", color: C.down, borderRadius: 12, padding: "10px 14px", fontSize: 13, fontWeight: 600 }}>

          {error}

        </div>

      )}

      <div style={grid(3)} className="responsive-grid-6">

        {metrics.map((m, i) => (

          <MetricCard key={i} m={m} />

        ))}

      </div>

      <div style={grid(2)} className="responsive-grid-2">

        <Panel title="Weekly appointment schedule">

          {(charts.weeklySchedule || []).length ? <BarC data={charts.weeklySchedule} xKey="d" yKey="v" /> : <ChartEmpty />}

        </Panel>

        <Panel title="Patient demographics" subtitle="By age group">

          {(charts.demographics || []).length ? <PieC data={charts.demographics} nameKey="n" valueKey="v" /> : <ChartEmpty />}

        </Panel>

        <Panel title="Common diagnoses" subtitle="Prescription diagnoses, last 90 days">

          {(charts.diagnoses || []).length ? <BarC data={charts.diagnoses} xKey="d" yKey="v" horizontal color={C.accent} /> : <ChartEmpty />}

        </Panel>

        <Panel title="Appointment outcomes" subtitle="Status distribution">

          {(charts.appointmentOutcomes || []).some((item) => item.v > 0) ? <PieC data={charts.appointmentOutcomes} nameKey="n" valueKey="v" /> : <ChartEmpty />}

        </Panel>

        <Panel title="Prescription trends" subtitle="Monthly volume">

          {(charts.prescriptionTrend || []).some((item) => item.v > 0) ? <BarC data={charts.prescriptionTrend} xKey="m" yKey="v" /> : <ChartEmpty />}

        </Panel>

        <Panel title="Monthly activity" subtitle="Appointments by month">

          {(charts.monthlyActivity || []).some((item) => item.v > 0) ? <LineC data={charts.monthlyActivity} xKey="m" yKey="v" color={C.primaryDark} /> : <ChartEmpty />}

        </Panel>

      </div>

      <div style={grid(3)} className="responsive-grid-3">

        <div style={{ gridColumn: "span 2" }} className="responsive-span-2">

          <Panel title="Today's queue">

            <div style={{ display: "flex", flexDirection: "column" }}>

              {todaySchedule.length === 0 ? (

                <p style={{ margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }}>

                  No appointments scheduled for today.

                </p>

              ) : (

                todaySchedule.map((s, i) => (

                  <div

                    key={s.id || i}

                    style={{

                      display: "flex", alignItems: "center", gap: 14, padding: "10px 0",

                      borderBottom: i < todaySchedule.length - 1 ? `1px solid ${C.secondary}` : "none",

                    }}

                  >

                    <span style={{ fontFamily: numFont, fontWeight: 700, fontSize: 13, color: C.primaryDark, width: 50 }}>{s.time}</span>

                    <div style={{ flex: 1, minWidth: 0 }}>

                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{s.patient}</p>

                      <p style={{ margin: 0, fontSize: 11.5, color: C.muted }}>{s.type}{s.reason ? ` · ${s.reason}` : ""}</p>

                    </div>

                    <span

                      style={{

                        fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,

                        background: C.secondary, color: C.primaryDark, flexShrink: 0, textTransform: "capitalize",

                      }}

                    >

                      {s.status?.replace("_", " ")}

                    </span>

                  </div>

                ))

              )}

            </div>

          </Panel>

        </div>

        <QuickActions

          actions={[

            { icon: CalendarCheck, label: "View appointments", onClick: () => navigate("/doctor/appointments") },

            { icon: Pill, label: "Write prescription", onClick: () => navigate("/doctor/appointments") },

            { icon: ClipboardList, label: "Patient records", onClick: () => navigate("/doctor/appointments") },

          ]}

        />

      </div>

      <div style={grid(2)} className="responsive-grid-2">

        <Panel title="Pending lab reports" subtitle="Reports awaiting completion for your patients">

          <div style={{ display: "flex", flexDirection: "column" }}>

            {stats.needsReviewReports > 0 && (

              <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 700, color: C.down }}>

                {stats.needsReviewReports} uploaded {stats.needsReviewReports === 1 ? "report needs" : "reports need"} manual review.

              </p>

            )}

            {pendingReports.length === 0 ? (

              <p style={{ margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }}>

                No pending lab reports.

              </p>

            ) : (

              pendingReports.map((report, i) => (

                <div

                  key={`${report.orderId}-${report.subOrderId}-${i}`}

                  style={{ paddingBottom: 10, borderBottom: i < pendingReports.length - 1 ? `1px solid ${C.secondary}` : "none" }}

                >

                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>

                    <div style={{ minWidth: 0 }}>

                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{report.patient}</p>

                      <p style={{ margin: 0, fontSize: 11.5, color: C.muted }}>{report.tests}</p>

                      <p style={{ margin: "2px 0 0", fontSize: 11, color: C.muted }}>

                        {report.orderNumber}{report.scheduledAt ? ` · ${new Date(report.scheduledAt).toLocaleDateString()}` : ""}

                      </p>

                    </div>

                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, flexShrink: 0, textTransform: "capitalize" }}>

                      {report.status?.replace("_", " ")}

                    </span>

                  </div>

                </div>

              ))

            )}

          </div>

        </Panel>

        <Panel title="Recent patient activity">

          <div style={{ display: "flex", flexDirection: "column" }}>

            {recentActivity.length === 0 ? (

              <p style={{ margin: 0, padding: "18px 0", textAlign: "center", color: C.muted, fontSize: 13 }}>

                No recent activity yet.

              </p>

            ) : (

              recentActivity.map((item, i) => (

                <div

                  key={item.id || i}

                  style={{ paddingBottom: 10, borderBottom: i < recentActivity.length - 1 ? `1px solid ${C.secondary}` : "none" }}

                >

                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{item.title}</p>

                  <p style={{ margin: 0, fontSize: 11.5, color: C.muted }}>

                    {item.detail} · {new Date(item.time).toLocaleString()}

                  </p>

                </div>

              ))

            )}

          </div>

        </Panel>

      </div>

    </div>

  );

}

export default DoctorDashboard;
