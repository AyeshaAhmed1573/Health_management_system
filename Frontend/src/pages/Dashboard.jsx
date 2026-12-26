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

  Settings, ShieldCheck, LogOut, UserPlus, Upload, Activity as ActivityIcon,
  Droplet, Scale, Eye, CheckCircle, XCircle, RefreshCw,
} from "lucide-react";

import { useAuth } from "@/lib/authContext";

import { patientProfilesApi, healthReadingsApi, notificationsApi, reportsApi, doctorDashboardApi, paymentsApi } from "@/lib/api";

import QuickActionUploadReport from "@/components/reports/QuickActionUploadReport";

import AddHealthReadingModal from "@/components/health/AddHealthReadingModal";

import ProductManagement from "@/pages/ProductManagement";
import LabTestManagement from "@/pages/LabTestManagement";
import AIInsightsPanel from "@/components/health/AIInsightsPanel";
import { openProtectedFile } from "@/lib/session";
import { getSocket } from "@/lib/socket";



/* ---------------------------------- Design tokens ---------------------------------- */

const C = {

  primary: "#6FB3B5",

  secondary: "#DCE8EE",

  accent: "#9BD3D5",

  bg: "#F4F6F8",

  card: "#FFFFFF",

  text: "#2F3A40",

  muted: "#7A8A92",

  up: "#5C9E7E",

  down: "#C97B63",

  primaryDark: "#4E8C8E",

};



const font =

  "'Manrope','Segoe UI',system-ui,-apple-system,sans-serif";

const numFont =

  "'Inter','Segoe UI',system-ui,-apple-system,sans-serif";



/* ---------------------------------- Mock data ---------------------------------- */



// Fallback data for patient dashboard when no real data is available
const patient = {

  upcoming: [

    { date: "Dec 15", doctor: "Dr. Amina Raza", type: "Cardiology follow-up" },

    { date: "Dec 22", doctor: "Dr. Sana Iqbal", type: "General check-up" },

  ],

};



/* ---------------------------------- Reusable pieces ---------------------------------- */



function MetricCard({ m }) {

  const Icon = m.icon;

  return (

    <div

      style={{

        background: C.card,

        borderRadius: 14,

        padding: "18px 20px",

        display: "flex",

        flexDirection: "column",

        gap: 10,

        boxShadow: "0 1px 2px rgba(47,58,64,0.06)",

        borderTop: `3px solid ${C.primary}`,

        minWidth: 0,

      }}

    >

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>

        <span style={{ color: C.muted, fontSize: 13, fontWeight: 600, letterSpacing: 0.2 }}>

          {m.label}

        </span>

        <div

          style={{

            width: 32, height: 32, borderRadius: 10, background: C.secondary,

            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,

          }}

        >

          <Icon size={16} color={C.primaryDark} />

        </div>

      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>

        <span style={{ fontFamily: numFont, fontSize: 24, fontWeight: 700, color: C.text, fontVariantNumeric: "tabular-nums" }}>

          {m.value}

        </span>

        {m.change && (

          <span

            style={{

              display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 700,

              color: m.up ? C.up : C.down,

            }}

          >

            {m.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}

            {m.change}

          </span>

        )}

      </div>

    </div>

  );

}



function Panel({ title, subtitle, children, span }) {

  return (

    <div

      style={{

        background: C.card,

        borderRadius: 14,

        padding: "18px 20px 12px",

        boxShadow: "0 1px 2px rgba(47,58,64,0.06)",

        gridColumn: span ? `span ${span}` : undefined,

        minWidth: 0,

      }}

    >

      <div style={{ marginBottom: 10 }}>

        <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: C.text }}>{title}</h3>

        {subtitle && <p style={{ margin: "2px 0 0", fontSize: 12, color: C.muted }}>{subtitle}</p>}

      </div>

      {children}

    </div>

  );

}



const PAYMENT_KIND_LABELS = {
  appointment: "Doctor consultation",
  lab_booking: "Laboratory booking",
  pharmacy_order: "Pharmacy order",
  marketplace_order: "Marketplace order",
};

const PAYMENT_STATUS_COLORS = {
  succeeded: { bg: "#E3F0E9", fg: C.up },
  pending: { bg: C.secondary, fg: C.primaryDark },
  failed: { bg: "#F6E3DE", fg: C.down },
  refunded: { bg: "#ECEFF1", fg: C.muted },
};



function ChartEmpty({ label = "No data yet" }) {

  return (

    <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: C.muted, fontSize: 13 }}>

      {label}

    </div>

  );

}



const tooltipStyle = {

  contentStyle: { borderRadius: 10, border: `1px solid ${C.secondary}`, fontSize: 12, fontFamily: font },

  labelStyle: { color: C.text, fontWeight: 700 },

};



function LineC({ data, xKey, yKey, color = C.primary, unit = "" }) {

  return (

    <ResponsiveContainer width="100%" height={220}>

      <LineChart data={data} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>

        <CartesianGrid stroke={C.secondary} vertical={false} />

        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />

        <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />

        <Tooltip {...tooltipStyle} formatter={(v) => [`${v}${unit}`, ""]} />

        <Line type="monotone" dataKey={yKey} stroke={color} strokeWidth={2.5} dot={{ r: 3, fill: color }} activeDot={{ r: 5 }} />

      </LineChart>

    </ResponsiveContainer>

  );

}



function AreaC({ data, xKey, yKey, color = C.primary }) {

  return (

    <ResponsiveContainer width="100%" height={220}>

      <AreaChart data={data} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>

        <defs>

          <linearGradient id={`grad-${yKey}`} x1="0" y1="0" x2="0" y2="1">

            <stop offset="5%" stopColor={color} stopOpacity={0.35} />

            <stop offset="95%" stopColor={color} stopOpacity={0.02} />

          </linearGradient>

        </defs>

        <CartesianGrid stroke={C.secondary} vertical={false} />

        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />

        <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />

        <Tooltip {...tooltipStyle} />

        <Area type="monotone" dataKey={yKey} stroke={color} strokeWidth={2.5} fill={`url(#grad-${yKey})`} />

      </AreaChart>

    </ResponsiveContainer>

  );

}



function BarC({ data, xKey, yKey, color = C.primary, horizontal = false }) {

  return (

    <ResponsiveContainer width="100%" height={horizontal ? Math.max(180, data.length * 42) : 220}>

      <BarChart

        data={data}

        layout={horizontal ? "vertical" : "horizontal"}

        margin={{ top: 5, right: 16, left: horizontal ? 10 : -18, bottom: 0 }}

      >

        <CartesianGrid stroke={C.secondary} horizontal={!horizontal} vertical={horizontal} />

        {horizontal ? (

          <>

            <XAxis type="number" tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />

            <YAxis type="category" dataKey={xKey} width={100} tick={{ fontSize: 11, fill: C.text }} axisLine={false} tickLine={false} />

          </>

        ) : (

          <>

            <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />

            <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />

          </>

        )}

        <Tooltip {...tooltipStyle} />

        <Bar dataKey={yKey} fill={color} radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]} maxBarSize={28} />

      </BarChart>

    </ResponsiveContainer>

  );

}



const PIE_COLORS = [C.primary, C.accent, "#B7DCDD", C.primaryDark, C.secondary, "#89A9AB"];



function PieC({ data, nameKey, valueKey, donut = true }) {

  return (

    <ResponsiveContainer width="100%" height={230}>

      <PieChart>

        <Pie

          data={data}

          dataKey={valueKey}

          nameKey={nameKey}

          cx="50%"

          cy="48%"

          innerRadius={donut ? 52 : 0}

          outerRadius={82}

          paddingAngle={2}

        >

          {data.map((_, i) => (

            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />

          ))}

        </Pie>

        <Tooltip {...tooltipStyle} />

        <Legend

          verticalAlign="bottom"

          height={30}

          iconType="circle"

          iconSize={8}

          formatter={(v) => <span style={{ fontSize: 11, color: C.muted }}>{v}</span>}

        />

      </PieChart>

    </ResponsiveContainer>

  );

}



function RadarC({ data }) {

  return (

    <ResponsiveContainer width="100%" height={240}>

      <RadarChart data={data} outerRadius={80}>

        <PolarGrid stroke={C.secondary} />

        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10.5, fill: C.muted }} />

        <PolarRadiusAxis tick={false} axisLine={false} />

        <Radar dataKey="v" stroke={C.primary} fill={C.accent} fillOpacity={0.5} />

        <Tooltip {...tooltipStyle} />

      </RadarChart>

    </ResponsiveContainer>

  );

}



function ListPanel({ title, items, render, action, empty }) {

  return (

    <Panel title={title}>

      {items.length === 0 && empty ? (

        <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }}>{empty}</p>

      ) : (

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>

        {items.map((it, i) => (

          <div key={i} style={{ paddingBottom: 10, borderBottom: i < items.length - 1 ? `1px solid ${C.secondary}` : "none" }}>

            {render(it)}

          </div>

        ))}

      </div>

      )}

      {action}

    </Panel>

  );

}



const ORDER_STEPS = {
  pharmacy: ["placed", "verified", "packed", "shipped", "delivered"],
  laboratory: ["booked", "sample_collected", "processing", "report_ready"],
};

function OrderStatusSteps({ vendorType, status }) {
  if (status === "cancelled") {
    return (
      <span style={{ display: "inline-block", marginTop: 8, padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: "#F6E3DE", color: C.down }}>
        Cancelled
      </span>
    );
  }
  const steps = ORDER_STEPS[vendorType] || ORDER_STEPS.pharmacy;
  const current = steps.indexOf(status);
  return (
    <div style={{ display: "flex", alignItems: "flex-start", marginTop: 10 }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "flex-start", flex: i < steps.length - 1 ? 1 : "none" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 54 }}>
            <div style={{
              width: 10, height: 10, borderRadius: "50%",
              background: i <= current ? C.primary : C.secondary,
              boxShadow: i === current ? `0 0 0 3px ${C.accent}` : "none",
            }} />
            <span style={{ fontSize: 9.5, fontWeight: i === current ? 700 : 500, color: i <= current ? C.text : C.muted, textAlign: "center", textTransform: "capitalize", whiteSpace: "nowrap" }}>
              {s.replace(/_/g, " ")}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: 2, background: i < current ? C.primary : C.secondary, margin: "4px 4px 0" }} />
          )}
        </div>
      ))}
    </div>
  );
}



function QuickActions({ actions }) {

  return (

    <Panel title="Quick actions">

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8 }}>

        {actions.map((a, i) => (

          <button

            key={i}

            onClick={a.onClick}

            style={{

              display: "flex", alignItems: "center", gap: 10, padding: "10px 16px",

              background: C.bg, border: `1px solid ${C.secondary}`, borderRadius: 10,

              fontFamily: font, fontSize: 13, fontWeight: 600, color: C.text, cursor: "pointer",

              textAlign: "left", width: "100%",

            }}

            onMouseEnter={(e) => (e.currentTarget.style.background = C.secondary)}

            onMouseLeave={(e) => (e.currentTarget.style.background = C.bg)}

          >

            <a.icon size={15} color={C.primaryDark} />

            {a.label}

            <ChevronRight size={14} color={C.muted} style={{ marginLeft: "auto" }} />

          </button>

        ))}

      </div>

    </Panel>

  );

}



const grid = (cols) => ({

  display: "grid",

  gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`,

  gap: 16,

});



/* ---------------------------------- Dashboards ---------------------------------- */



function AdminDashboard() {

  const { token } = useAuth();

  const [stats, setStats] = useState(null);

  const [pendingApprovals, setPendingApprovals] = useState(null);

  const [allRequests, setAllRequests] = useState(null);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] = useState(false);

  const [selectedEntity, setSelectedEntity] = useState(null);

  const [showDetails, setShowDetails] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');

  const [statusFilter, setStatusFilter] = useState('all');



  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';



  useEffect(() => {

    fetchDashboardData();

  }, []);



  const fetchDashboardData = async () => {

    setLoading(true);

    try {

      const [statsRes, pendingRes, approvedRes, rejectedRes] = await Promise.all([

        fetch(`${API_BASE_URL}/admin/dashboard/stats`, {

          headers: { 'Authorization': `Bearer ${token}` }

        }),

        fetch(`${API_BASE_URL}/admin/approvals/pending`, {

          headers: { 'Authorization': `Bearer ${token}` }

        }),

        fetch(`${API_BASE_URL}/admin/approvals/approved`, {

          headers: { 'Authorization': `Bearer ${token}` }

        }),

        fetch(`${API_BASE_URL}/admin/approvals/rejected`, {

          headers: { 'Authorization': `Bearer ${token}` }

        })

      ]);



      if (statsRes.ok && pendingRes.ok && approvedRes.ok && rejectedRes.ok) {

        const statsData = await statsRes.json();

        const pendingData = await pendingRes.json();

        const approvedData = await approvedRes.json();

        const rejectedData = await rejectedRes.json();



        setStats(statsData);

        setPendingApprovals(pendingData);



        // Combine all requests into a single structure

        const allRequests = {

          doctors: [

            ...pendingData.pendingDoctors.map(d => ({ ...d, status: 'pending' })),

            ...approvedData.approvedDoctors.map(d => ({ ...d, status: 'approved' })),

            ...rejectedData.rejectedDoctors.map(d => ({ ...d, status: 'rejected' }))

          ],

          laboratories: [

            ...pendingData.pendingLaboratories.map(l => ({ ...l, status: 'pending' })),

            ...approvedData.approvedLaboratories.map(l => ({ ...l, status: 'approved' })),

            ...rejectedData.rejectedLaboratories.map(l => ({ ...l, status: 'rejected' }))

          ],

          pharmacies: [

            ...pendingData.pendingPharmacies.map(p => ({ ...p, status: 'pending' })),

            ...approvedData.approvedPharmacies.map(p => ({ ...p, status: 'approved' })),

            ...rejectedData.rejectedPharmacies.map(p => ({ ...p, status: 'rejected' }))

          ]

        };



        setAllRequests(allRequests);

      }

    } catch (error) {

      console.error('Failed to fetch dashboard data:', error);

    } finally {

      setLoading(false);

    }

  };



  const handleApprove = async (entityType, entityId) => {

    setActionLoading(true);

    try {

      const endpoint = `${API_BASE_URL}/admin/${entityType}/${entityId}/approve`;

      const response = await fetch(endpoint, {

        method: 'PUT',

        headers: {

          'Content-Type': 'application/json',

          'Authorization': `Bearer ${token}`

        },

        body: JSON.stringify({ verificationNote: 'Approved by admin' })

      });



      if (response.ok) {

        fetchDashboardData();

        setShowDetails(false);

      }

    } catch (error) {

      console.error('Failed to approve:', error);

    } finally {

      setActionLoading(false);

    }

  };



  const handleReject = async (entityType, entityId) => {

    setActionLoading(true);

    try {

      const endpoint = `${API_BASE_URL}/admin/${entityType}/${entityId}/reject`;

      const response = await fetch(endpoint, {

        method: 'PUT',

        headers: {

          'Content-Type': 'application/json',

          'Authorization': `Bearer ${token}`

        },

        body: JSON.stringify({ verificationNote: 'Rejected by admin' })

      });



      if (response.ok) {

        fetchDashboardData();

        setShowDetails(false);

      }

    } catch (error) {

      console.error('Failed to reject:', error);

    } finally {

      setActionLoading(false);

    }

  };



  const realMetrics = [

    { label: "Total Requests", value: (stats?.pending?.total || 0) + (stats?.approved?.total || 0) + (stats?.rejected?.total || 0), change: null, icon: ClipboardList },

    { label: "Pending Approvals", value: stats?.pending?.total || 0, change: null, icon: Clock },

    { label: "Approved Requests", value: stats?.approved?.total || 0, change: null, icon: CheckCircle2 },

    { label: "Rejected Requests", value: stats?.rejected?.total || 0, change: null, icon: XCircle },

    { label: "Total Doctors", value: stats?.approved?.doctors || 0, change: null, icon: Stethoscope },

    { label: "Total Laboratories", value: stats?.approved?.laboratories || 0, change: null, icon: FlaskConical },

  ];



  const StatusBadge = ({ status }) => {

    const statusConfig = {

      approved: {

        background: '#dcfce7',

        color: '#166534',

        label: 'Approved'

      },

      pending: {

        background: '#fef9c3',

        color: '#854d0e',

        label: 'Pending'

      },

      rejected: {

        background: '#fee2e2',

        color: '#991b1b',

        label: 'Rejected'

      }

    };



    const config = statusConfig[status] || statusConfig.pending;



    return (

      <span

        style={{

          fontSize: 11,

          fontWeight: 700,

          padding: '4px 10px',

          borderRadius: 12,

          background: config.background,

          color: config.color,

          textTransform: 'capitalize',

        }}

      >

        {config.label}

      </span>

    );

  };



  const EntityCard = ({ entity, type }) => {

    const Icon = type === 'doctors' ? Stethoscope : type === 'laboratories' ? FlaskConical : Pill;

    const getTypeLabel = () => type === 'doctors' ? 'Doctor' : type === 'laboratories' ? 'Laboratory' : 'Pharmacy';

    const status = entity.status || 'pending';



    return (

      <div

        style={{

          background: C.card,

          borderRadius: 12,

          padding: 16,

          border: `1px solid ${C.secondary}`,

          cursor: 'pointer',

          transition: 'all 0.2s',

        }}

        onClick={() => { setSelectedEntity({ ...entity, type }); setShowDetails(true); }}

        onMouseEnter={(e) => e.currentTarget.style.borderColor = C.primary}

        onMouseLeave={(e) => e.currentTarget.style.borderColor = C.secondary}

      >

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>

          <div

            style={{

              width: 36,

              height: 36,

              borderRadius: 8,

              background: C.primary + '20',

              display: 'flex',

              alignItems: 'center',

              justifyContent: 'center',

            }}

          >

            <Icon size={18} color={C.primary} />

          </div>

          <div style={{ flex: 1 }}>

            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>

              {entity.userId?.name || 'Unknown'}

            </p>

            <p style={{ margin: '2px 0 0', fontSize: 11, color: C.muted }}>

              {getTypeLabel()}

            </p>

          </div>

          <StatusBadge status={status} />

        </div>



        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>

            <FileText size={12} color={C.muted} />

            <span style={{ fontSize: 11, color: C.muted }}>

              {entity.licenseNumber || entity.registrationNumber || 'N/A'}

            </span>

          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>

            <Activity size={12} color={C.muted} />

            <span style={{ fontSize: 11, color: C.muted }}>

              {entity.hospitalName || entity.labName || entity.pharmacyName || 'N/A'}

            </span>

          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>

            <Clock size={12} color={C.muted} />

            <span style={{ fontSize: 11, color: C.muted }}>

              {new Date(entity.createdAt).toLocaleDateString()}

            </span>

          </div>

        </div>

      </div>

    );

  };



  if (loading) {

    return (

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>

        <RefreshCw size={32} color={C.primary} style={{ animation: 'spin 1s linear infinite' }} />

        <p style={{ marginLeft: 16, color: C.muted, fontWeight: 600 }}>Loading dashboard...</p>

      </div>

    );

  }



  return (

    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Stats Grid */}

      <div style={grid(3)} className="responsive-grid-6">

        {realMetrics.map((m, i) => (

          <MetricCard key={i} m={m} />

        ))}

      </div>



      {/* Tabs */}

      <div style={{ borderBottom: `2px solid ${C.secondary}`, paddingBottom: 12 }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>

          <div style={{ display: 'flex', gap: 8 }}>

            {['overview', 'doctors', 'laboratories', 'pharmacies'].map((tab) => (

              <button

                key={tab}

                onClick={() => setActiveTab(tab)}

                style={{

                  padding: '10px 20px',

                  borderRadius: 8,

                  border: 'none',

                  background: activeTab === tab ? C.primary : 'transparent',

                  color: activeTab === tab ? '#fff' : C.muted,

                  fontWeight: 700,

                  fontSize: 13,

                  cursor: 'pointer',

                  textTransform: 'capitalize',

                }}

              >

                {tab}

              </button>

            ))}

          </div>



          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>

            <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Filter by status:</span>

            <select

              value={statusFilter}

              onChange={(e) => setStatusFilter(e.target.value)}

              style={{

                padding: '8px 12px',

                borderRadius: 8,

                border: `1.5px solid ${C.secondary}`,

                background: C.card,

                fontSize: 13,

                fontWeight: 600,

                color: C.text,

                cursor: 'pointer',

              }}

            >

              <option value="all">All Status</option>

              <option value="pending">Pending</option>

              <option value="approved">Approved</option>

              <option value="rejected">Rejected</option>

            </select>

          </div>

        </div>

      </div>



      {/* Content Area */}

      <div>

        {activeTab === 'overview' && (

          <div>

            <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: C.text }}>

              All Requests Overview

            </h3>

            {!allRequests ||

              (allRequests.doctors.length === 0 &&

                allRequests.laboratories.length === 0 &&

                allRequests.pharmacies.length === 0) ? (

              <div

                style={{

                  textAlign: 'center',

                  padding: 40,

                  background: C.card,

                  borderRadius: 12,

                  border: `1px solid ${C.secondary}`,

                }}

              >

                <CheckCircle2 size={48} color={C.up} style={{ marginBottom: 16 }} />

                <p style={{ margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }}>

                  No requests found

                </p>

              </div>

            ) : (

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>

                {allRequests?.doctors

                  .filter(doctor => statusFilter === 'all' || doctor.status === statusFilter)

                  .map((doctor) => (

                    <EntityCard key={doctor._id} entity={doctor} type="doctors" />

                  ))}

                {allRequests?.laboratories

                  .filter(lab => statusFilter === 'all' || lab.status === statusFilter)

                  .map((lab) => (

                    <EntityCard key={lab._id} entity={lab} type="laboratories" />

                  ))}

                {allRequests?.pharmacies

                  .filter(pharmacy => statusFilter === 'all' || pharmacy.status === statusFilter)

                  .map((pharmacy) => (

                    <EntityCard key={pharmacy._id} entity={pharmacy} type="pharmacies" />

                  ))}

              </div>

            )}

          </div>

        )}



        {activeTab === 'doctors' && (

          <div>

            <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: C.text }}>

              All Doctor Requests

            </h3>

            {!allRequests?.doctors || allRequests.doctors.length === 0 ? (

              <div

                style={{

                  textAlign: 'center',

                  padding: 40,

                  background: C.card,

                  borderRadius: 12,

                  border: `1px solid ${C.secondary}`,

                }}

              >

                <CheckCircle2 size={48} color={C.up} style={{ marginBottom: 16 }} />

                <p style={{ margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }}>

                  No doctor requests found

                </p>

              </div>

            ) : (

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>

                {allRequests?.doctors

                  .filter(doctor => statusFilter === 'all' || doctor.status === statusFilter)

                  .map((doctor) => (

                    <EntityCard key={doctor._id} entity={doctor} type="doctors" />

                  ))}

              </div>

            )}

          </div>

        )}



        {activeTab === 'laboratories' && (

          <div>

            <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: C.text }}>

              All Laboratory Requests

            </h3>

            {!allRequests?.laboratories || allRequests.laboratories.length === 0 ? (

              <div

                style={{

                  textAlign: 'center',

                  padding: 40,

                  background: C.card,

                  borderRadius: 12,

                  border: `1px solid ${C.secondary}`,

                }}

              >

                <CheckCircle2 size={48} color={C.up} style={{ marginBottom: 16 }} />

                <p style={{ margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }}>

                  No laboratory requests found

                </p>

              </div>

            ) : (

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>

                {allRequests?.laboratories

                  .filter(lab => statusFilter === 'all' || lab.status === statusFilter)

                  .map((lab) => (

                    <EntityCard key={lab._id} entity={lab} type="laboratories" />

                  ))}

              </div>

            )}

          </div>

        )}



        {activeTab === 'pharmacies' && (

          <div>

            <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: C.text }}>

              All Pharmacy Requests

            </h3>

            {!allRequests?.pharmacies || allRequests.pharmacies.length === 0 ? (

              <div

                style={{

                  textAlign: 'center',

                  padding: 40,

                  background: C.card,

                  borderRadius: 12,

                  border: `1px solid ${C.secondary}`,

                }}

              >

                <CheckCircle2 size={48} color={C.up} style={{ marginBottom: 16 }} />

                <p style={{ margin: 0, fontSize: 14, color: C.muted, fontWeight: 600 }}>

                  No pharmacy requests found

                </p>

              </div>

            ) : (

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>

                {allRequests?.pharmacies

                  .filter(pharmacy => statusFilter === 'all' || pharmacy.status === statusFilter)

                  .map((pharmacy) => (

                    <EntityCard key={pharmacy._id} entity={pharmacy} type="pharmacies" />

                  ))}

              </div>

            )}

          </div>

        )}

      </div>



      {/* Entity Details Modal */}

      {showDetails && selectedEntity && (

        <div

          style={{

            position: 'fixed',

            top: 0,

            left: 0,

            right: 0,

            bottom: 0,

            background: 'rgba(0,0,0,0.5)',

            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            zIndex: 1000,

          }}

          onClick={() => setShowDetails(false)}

        >

          <div

            style={{

              background: C.card,

              borderRadius: 16,

              padding: 24,

              maxWidth: 500,

              width: '90%',

              maxHeight: '80vh',

              overflowY: 'auto',

            }}

            onClick={(e) => e.stopPropagation()}

          >

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>

              <div>

                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.text }}>

                  {selectedEntity.type === 'doctors' ? 'Doctor' : selectedEntity.type === 'laboratories' ? 'Laboratory' : 'Pharmacy'} Details

                </h3>

                {selectedEntity.status && (

                  <div style={{ marginTop: 8 }}>

                    <StatusBadge status={selectedEntity.status} />

                  </div>

                )}

              </div>

              <button

                onClick={() => setShowDetails(false)}

                style={{

                  width: 32,

                  height: 32,

                  borderRadius: 8,

                  border: 'none',

                  background: C.bg,

                  cursor: 'pointer',

                  display: 'flex',

                  alignItems: 'center',

                  justifyContent: 'center',

                }}

              >

                <X size={18} color={C.muted} />

              </button>

            </div>



            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              <div>

                <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                  Name

                </label>

                <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                  {selectedEntity.userId?.name || 'N/A'}

                </p>

              </div>



              <div>

                <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                  Email

                </label>

                <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                  {selectedEntity.userId?.email || 'N/A'}

                </p>

              </div>



              <div>

                <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                  Phone

                </label>

                <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                  {selectedEntity.userId?.phone || 'N/A'}

                </p>

              </div>



              {selectedEntity.licenseNumber && (

                <div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                    License Number

                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                    {selectedEntity.licenseNumber}

                  </p>

                </div>

              )}



              {selectedEntity.registrationNumber && (

                <div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                    Registration Number

                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                    {selectedEntity.registrationNumber}

                  </p>

                </div>

              )}



              {selectedEntity.specialization && (

                <div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                    Specialization

                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                    {selectedEntity.specialization}

                  </p>

                </div>

              )}



              {selectedEntity.hospitalName && (

                <div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                    Hospital/Clinic Name

                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                    {selectedEntity.hospitalName}

                  </p>

                </div>

              )}



              {selectedEntity.labName && (

                <div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                    Laboratory Name

                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                    {selectedEntity.labName}

                  </p>

                </div>

              )}

              {selectedEntity.address && (selectedEntity.address.street || selectedEntity.address.city) && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Address
                  </label>
                  <div style={{ background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }}>
                    {selectedEntity.address.street && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Street: {selectedEntity.address.street}
                      </p>
                    )}
                    {selectedEntity.address.city && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        City: {selectedEntity.address.city}
                      </p>
                    )}
                    {selectedEntity.address.province && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Province: {selectedEntity.address.province}
                      </p>
                    )}
                    {selectedEntity.address.postalCode && (
                      <p style={{ margin: 0, color: C.text }}>
                        Postal Code: {selectedEntity.address.postalCode}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedEntity.phone && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Phone
                  </label>
                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>
                    {selectedEntity.phone}
                  </p>
                </div>
              )}

              {selectedEntity.email && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Email
                  </label>
                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>
                    {selectedEntity.email}
                  </p>
                </div>
              )}

              {selectedEntity.operatingHours && (selectedEntity.operatingHours.open || selectedEntity.operatingHours.close) && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Operating Hours
                  </label>
                  <div style={{ background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }}>
                    {selectedEntity.operatingHours.open && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Opens: {selectedEntity.operatingHours.open}
                      </p>
                    )}
                    {selectedEntity.operatingHours.close && (
                      <p style={{ margin: 0, color: C.text }}>
                        Closes: {selectedEntity.operatingHours.close}
                      </p>
                    )}
                  </div>
                </div>
              )}



              {selectedEntity.pharmacyName && (

                <div>

                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>

                    Pharmacy Name

                  </label>

                  <p style={{ margin: 0, fontSize: 14, color: C.text, fontWeight: 600 }}>

                    {selectedEntity.pharmacyName}

                  </p>

                </div>

              )}



              {selectedEntity.hospital && (selectedEntity.hospital.name || selectedEntity.hospital.address) && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Hospital Details
                  </label>
                  <div style={{ background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }}>
                    {selectedEntity.hospital.name && (
                      <p style={{ margin: '0 0 4px', color: C.text, fontWeight: 600 }}>
                        Name: {selectedEntity.hospital.name}
                      </p>
                    )}
                    {selectedEntity.hospital.address && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Address: {selectedEntity.hospital.address}
                      </p>
                    )}
                    {selectedEntity.hospital.city && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        City: {selectedEntity.hospital.city}
                      </p>
                    )}
                    {selectedEntity.hospital.phone && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Phone: {selectedEntity.hospital.phone}
                      </p>
                    )}
                    {selectedEntity.hospital.workingHours && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Working Hours: {selectedEntity.hospital.workingHours}
                      </p>
                    )}
                    {selectedEntity.hospital.consultationFee && (
                      <p style={{ margin: 0, color: C.text, fontWeight: 600 }}>
                        Consultation Fee: PKR {selectedEntity.hospital.consultationFee}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedEntity.clinic && (selectedEntity.clinic.name || selectedEntity.clinic.address) && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Clinic Details
                  </label>
                  <div style={{ background: C.bg, padding: 12, borderRadius: 8, fontSize: 13 }}>
                    {selectedEntity.clinic.name && (
                      <p style={{ margin: '0 0 4px', color: C.text, fontWeight: 600 }}>
                        Name: {selectedEntity.clinic.name}
                      </p>
                    )}
                    {selectedEntity.clinic.address && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Address: {selectedEntity.clinic.address}
                      </p>
                    )}
                    {selectedEntity.clinic.city && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        City: {selectedEntity.clinic.city}
                      </p>
                    )}
                    {selectedEntity.clinic.phone && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Phone: {selectedEntity.clinic.phone}
                      </p>
                    )}
                    {selectedEntity.clinic.workingHours && (
                      <p style={{ margin: '0 0 4px', color: C.text }}>
                        Working Hours: {selectedEntity.clinic.workingHours}
                      </p>
                    )}
                    {selectedEntity.clinic.consultationFee && (
                      <p style={{ margin: 0, color: C.text, fontWeight: 600 }}>
                        Consultation Fee: PKR {selectedEntity.clinic.consultationFee}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {selectedEntity.documents && typeof selectedEntity.documents === 'object' && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: C.muted, marginBottom: 4, display: 'block' }}>
                    Uploaded Documents
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedEntity.documents.licenseDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.licenseDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        License Certificate
                      </a>
                    )}
                    {selectedEntity.documents.medicalDegreeDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.medicalDegreeDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        Medical Degree
                      </a>
                    )}
                    {selectedEntity.documents.hospitalProofDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.hospitalProofDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        Hospital Affiliation Proof
                      </a>
                    )}
                    {selectedEntity.documents.clinicProofDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.clinicProofDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        Clinic Affiliation Proof
                      </a>
                    )}
                    {selectedEntity.documents.registrationDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.registrationDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        Registration Document
                      </a>
                    )}
                    {selectedEntity.documents.addressProofDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.addressProofDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        Address Proof Document
                      </a>
                    )}
                    {selectedEntity.documents.idProofDocument && (
                      <a
                        href="#"
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.idProofDocument).catch((err) => alert(err.message)); }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: C.primary + '15',
                          color: C.primary,
                          fontSize: 12,
                          fontWeight: 600,
                          textDecoration: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Eye size={14} />
                        ID Proof / CNIC
                      </a>
                    )}
                  </div>
                </div>
              )}

            </div>



            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>

              {selectedEntity.status === 'pending' ? (

                <>

                  <button

                    onClick={() => handleApprove(selectedEntity.type, selectedEntity._id)}

                    disabled={actionLoading}

                    style={{

                      flex: 1,

                      padding: '12px',

                      borderRadius: 8,

                      border: 'none',

                      background: C.up,

                      color: '#fff',

                      fontWeight: 700,

                      fontSize: 14,

                      cursor: actionLoading ? 'not-allowed' : 'pointer',

                      display: 'flex',

                      alignItems: 'center',

                      justifyContent: 'center',

                      gap: 6,

                      opacity: actionLoading ? 0.7 : 1,

                    }}

                  >

                    <CheckCircle size={16} />

                    {actionLoading ? 'Processing...' : 'Approve'}

                  </button>

                  <button

                    onClick={() => handleReject(selectedEntity.type, selectedEntity._id)}

                    disabled={actionLoading}

                    style={{

                      flex: 1,

                      padding: '12px',

                      borderRadius: 8,

                      border: 'none',

                      background: C.down,

                      color: '#fff',

                      fontWeight: 700,

                      fontSize: 14,

                      cursor: actionLoading ? 'not-allowed' : 'pointer',

                      display: 'flex',

                      alignItems: 'center',

                      justifyContent: 'center',

                      gap: 6,

                      opacity: actionLoading ? 0.7 : 1,

                    }}

                  >

                    <XCircle size={16} />

                    {actionLoading ? 'Processing...' : 'Reject'}

                  </button>

                </>

              ) : (

                <button

                  onClick={() => setShowDetails(false)}

                  style={{

                    flex: 1,

                    padding: '12px',

                    borderRadius: 8,

                    border: `1px solid ${C.secondary}`,

                    background: C.bg,

                    color: C.text,

                    fontWeight: 700,

                    fontSize: 14,

                    cursor: 'pointer',

                    display: 'flex',

                    alignItems: 'center',

                    justifyContent: 'center',

                    gap: 6,

                  }}

                >

                  <Eye size={16} color={C.muted} />

                  Close

                </button>

              )}

            </div>

          </div>

        </div>

      )}

    </div>

  );

}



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

      setError(err.message || "Could not load dashboard data");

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



function PatientDashboard({ currentUser }) {

  console.log('PatientDashboard component mounted');

  const { user, logout, token } = useAuth();

  console.log('Auth user:', user);

  const [, navigate] = useLocation();

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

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

    name: '',

    relationship: '',

    dateOfBirth: '',

    bloodGroup: '',
    gender: '',
    consentConfirmed: false,
  });



  useEffect(() => {

    console.log('User effect triggered, user:', user);

    const userId = user?._id || user?.id;

    console.log('Extracted userId:', userId);

    if (userId) {

      console.log('Calling loadProfiles');

      loadProfiles();

      loadNotifications();

      loadPayments();

      loadOrders();

    } else {

      console.log('No userId available, skipping loadProfiles');

    }

  }, [user]);



  useEffect(() => {

    console.log('Active profile changed:', activeProfile);

    if (activeProfile?._id) {

      loadHealthReadings(activeProfile._id);

      loadReports(activeProfile._id);

      loadPrescriptions(activeProfile._id);

      loadAppointments();

    }

  }, [activeProfile]);



  // Refresh health readings when component mounts or when user navigates back

  useEffect(() => {

    if (activeProfile?._id) {

      loadHealthReadings(activeProfile._id);

    }

  }, []);



  const loadProfiles = async () => {

    console.log('loadProfiles called');

    try {

      const userId = user?._id || user?.id;

      console.log('Loading profiles for user:', userId);

      if (!userId) {

        console.error('User ID is undefined');

        return;

      }

      const data = await patientProfilesApi.getAll(userId);

      console.log('Profiles API response:', data);

      if (data.patientProfiles) {

        console.log('Setting profiles:', data.patientProfiles);

        setProfiles(data.patientProfiles);

        setActiveProfile(data.patientProfiles[0]);

        console.log('Active profile set to:', data.patientProfiles[0]);

      } else {

        console.log('No patientProfiles in response');

      }

    } catch (error) {

      console.error('Failed to load profiles:', error);

    }

  };



  const loadHealthReadings = async (profileId) => {

    try {

      // Get readings for the last 30 days

      const thirtyDaysAgo = new Date();

      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);



      const data = await healthReadingsApi.getByProfile(profileId, {

        startDate: thirtyDaysAgo.toISOString(),

      });

      console.log('Health readings API response:', data);

      if (data.readings) {

        setHealthReadings(data.readings);

        console.log('Health readings set:', data.readings);

      } else {

        console.log('No readings in response');

      }

    } catch (error) {

      console.error('Failed to load health readings:', error);

    }

  };



  const loadNotifications = async () => {

    try {

      const userId = user?._id || user?.id;

      if (!userId) {

        console.log('No user ID available for notifications');

        return;

      }

      const data = await notificationsApi.getByUser(userId);

      if (data.notifications) {

        setNotifications(data.notifications);

        setUnreadCount(data.unreadCount || 0);

      }

    } catch (error) {

      console.error('Failed to load notifications:', error);

    }

  };



  const loadPayments = async () => {

    try {

      const data = await paymentsApi.history();

      if (data.transactions) {

        setPayments(data.transactions);

      }

    } catch (error) {

      console.error('Failed to load payments:', error);

    }

  };



  const loadOrders = async () => {

    try {

      const res = await fetch(`${API_BASE_URL}/marketplace/orders`, {

        headers: { Authorization: `Bearer ${token}` },

      });

      if (res.ok) {

        const data = await res.json();

        setOrders(data.data?.orders || []);

      }

    } catch (error) {

      console.error('Failed to load orders:', error);

    }

  };



  const loadReports = async (profileId) => {

    try {

      console.log('Loading reports for profileId:', profileId);

      const data = await reportsApi.getFolders(profileId);

      console.log('Reports API response:', data);

      if (data) {

        const allReports = Object.values(data).flatMap(folder => folder.reports || []);

        console.log('Flattened reports:', allReports);

        console.log('Number of reports:', allReports.length);

        setReports(allReports);

      }

    } catch (error) {

      console.error('Failed to load reports:', error);

    }

  };



  const loadPrescriptions = async (profileId) => {

    try {

      console.log('Loading prescriptions for profileId:', profileId);

      const data = await prescriptionsApi.byProfile(profileId);

      console.log('Prescriptions API response:', data);

      if (data && data.prescriptions) {

        setPrescriptions(data.prescriptions);

      } else if (Array.isArray(data)) {

        setPrescriptions(data);

      }

    } catch (error) {

      console.error('Failed to load prescriptions:', error);

    }

  };



  const loadAppointments = async () => {

    try {

      console.log('Loading appointments for user');

      const data = await appointmentsApi.mine({ status: 'scheduled', upcoming: true });

      console.log('Appointments API response:', data);

      if (data && data.appointments) {

        setAppointments(data.appointments);

      } else if (Array.isArray(data)) {

        setAppointments(data);

      }

    } catch (error) {

      console.error('Failed to load appointments:', error);

    }

  };



  const handleReportUpload = async (e) => {

    const file = e.target.files[0];

    if (!file || !activeProfile?._id) return;



    setUploadingReport(true);

    try {

      console.log('Uploading report:', file.name);

      // Upload to Cloudinary

      const cloudinaryResult = await reportsApi.uploadToCloudinary(file, activeProfile._id);

      console.log('Cloudinary result:', cloudinaryResult);



      const reportData = {

        title: file.name.split('.')[0],

        profileId: activeProfile._id,

        fileUrl: cloudinaryResult.fileUrl,

        publicId: cloudinaryResult.publicId,

        fileName: file.name,

        fileType: file.name.split('.').pop(),

        fileSize: file.size,

        extractedText: '', // You may want to add OCR later

      };



      console.log('Sending report data:', reportData);

      const result = await reportsApi.upload(reportData);

      console.log('Upload result:', result);



      if (result.success || result.report) {

        loadReports(activeProfile._id);

        alert('Report uploaded and analyzed successfully!');

      } else {

        alert('Failed to upload report: ' + (result.message || 'Unknown error'));

      }

    } catch (error) {

      console.error('Failed to upload report:', error);

      alert('Failed to upload report: ' + error.message);

    } finally {

      setUploadingReport(false);

      e.target.value = ''; // Reset file input

    }

  };



  const handleAddFamilyMember = async (e) => {

    e.preventDefault();

    try {

      const userId = user?._id || user?.id;

      console.log('Current user:', user);

      console.log('User ID being used:', userId);



      const profileData = {

        ...newFamilyMember,

        userId: userId,

        relationship: newFamilyMember.relationship.toLowerCase(),

        gender: newFamilyMember.gender.toLowerCase(),
        consentConfirmed: newFamilyMember.relationship.toLowerCase() === 'self' ? undefined : newFamilyMember.consentConfirmed,
      };



      console.log('Creating family member with data:', profileData);

      const result = await patientProfilesApi.create(profileData);

      console.log('Create result:', result);



      if (result.patientProfile || result.success) {

        loadProfiles();

        setShowAddFamilyModal(false);

        setNewFamilyMember({

          name: '',

          relationship: '',

          dateOfBirth: '',

          bloodGroup: '',
          gender: '',
          consentConfirmed: false,
        });

        alert('Family member added successfully!');

      } else {

        alert('Failed to add family member: ' + (result.message || 'Unknown error'));

      }

    } catch (error) {

      console.error('Failed to add family member:', error);

      alert('Failed to add family member: ' + error.message);

    }

  };



  const calculateAge = (dateOfBirth) => {

    if (!dateOfBirth) return 'N/A';

    const today = new Date();

    const birthDate = new Date(dateOfBirth);

    let age = today.getFullYear() - birthDate.getFullYear();

    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {

      age--;

    }

    return age;

  };



  const getLatestReadingByType = (type) => {

    return healthReadings.find(r => r.type === type);

  };



  // Transform health readings data for chart display

  const getHealthMetricsChartData = () => {

    if (!healthReadings || healthReadings.length === 0) {

      return [];

    }



    console.log('Health readings for chart:', healthReadings);



    // Get unique dates from readings (by day, not month)

    const readingsByDate = {};



    healthReadings.forEach(reading => {

      const date = new Date(reading.measuredAt);

      const dateKey = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });



      if (!readingsByDate[dateKey]) {

        readingsByDate[dateKey] = {

          m: dateKey,
          ts: date.getTime(),

          weight: null,

          bp: null,

          sugar: null,

          bmi: null,

        };

      }



      if (reading.type === 'weight' && reading.value) {

        readingsByDate[dateKey].weight = reading.value;

      } else if (reading.type === 'blood_pressure' && reading.systolic) {

        readingsByDate[dateKey].bp = reading.systolic;

      } else if (reading.type === 'blood_sugar' && reading.value) {

        readingsByDate[dateKey].sugar = reading.value;

      } else if (reading.type === 'bmi' && reading.value) {

        readingsByDate[dateKey].bmi = reading.value;

      }

    });



    console.log('Chart data:', Object.values(readingsByDate));



    // Convert to array and sort by date

    return Object.values(readingsByDate).sort((a, b) => {

      return a.ts - b.ts;

    });

  };



  // Get chart data for a specific reading type

  const getChartDataByType = (type) => {

    if (!healthReadings || healthReadings.length === 0) {

      return [];

    }



    const typeReadings = healthReadings.filter(r => r.type === type);

    if (typeReadings.length === 0) {

      return [];

    }



    return typeReadings.map(reading => {

      const date = new Date(reading.measuredAt);

      const dateKey = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });



      const dataPoint = { date: dateKey };



      if (type === 'blood_pressure') {

        dataPoint.systolic = reading.systolic;

        dataPoint.diastolic = reading.diastolic;

      } else {

        dataPoint.value = reading.value;

      }



      return dataPoint;

    }).sort((a, b) => new Date(a.date) - new Date(b.date));

  };



  const doctorNames = {

    doc1: "Dr. Sarah Johnson", doc2: "Dr. Michael Chen",

    doc3: "Dr. Emily Rodriguez", doc4: "Dr. James Wilson",

  };

  const myDoctor = currentUser?.doctorId ? doctorNames[currentUser.doctorId] ?? "Assigned Doctor" : "Assigned Doctor";

  const myCondition = currentUser?.condition;



  const personalizedUpcoming = appointments.length > 0

    ? appointments.map(apt => ({

      date: new Date(apt.scheduledDateTime || apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),

      doctor: apt.doctorName || myDoctor,

      type: apt.reason || apt.type || 'Appointment',

    }))

    : currentUser

      ? [

        { date: "Dec 15", doctor: myDoctor, type: myCondition ? `${myCondition} follow-up` : "Follow-up" },

        { date: "Dec 22", doctor: myDoctor, type: "General check-up" },

      ]

      : patient.upcoming;



  // Dynamic metrics based on real data

  const dynamicMetrics = [

    { label: "Medical Reports", value: reports.length.toString(), change: null, icon: FileText },

    { label: "Upcoming Appointments", value: appointments.length.toString(), change: null, icon: CalendarCheck },

    { label: "Lab Bookings", value: "0", change: null, icon: FlaskConical },

    { label: "Active Prescriptions", value: prescriptions.length.toString(), change: null, icon: Pill },

    { label: "Medicine Orders", value: "0", change: null, icon: Package },

    { label: "Recent Readings", value: healthReadings.length.toString(), change: null, icon: ActivityIcon },

  ];



  return (

    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Header with Profile Switcher */}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>

        <div>

          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.text }}>

            Welcome back, {user?.name || 'Patient'}!

          </h2>

          <p style={{ margin: "4px 0 0", fontSize: 13, color: C.muted }}>

            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

          </p>

        </div>



        {/* Profile Switcher */}

        {profiles.length > 0 && (

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>

            <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Viewing:</span>

            <select

              value={activeProfile?._id}

              onChange={(e) => setActiveProfile(profiles.find(p => p._id === e.target.value))}

              style={{

                padding: "8px 12px",

                borderRadius: 8,

                border: `1.5px solid ${C.secondary}`,

                background: C.card,

                fontSize: 13,

                fontWeight: 600,

                color: C.text,

                cursor: "pointer",

              }}

            >

              {profiles.map(profile => (

                <option key={profile._id} value={profile._id}>

                  {profile.name} ({profile.relationship})

                </option>

              ))}

            </select>

            <button

              onClick={() => {/* TODO: Open add profile modal */ }}

              style={{

                padding: "8px",

                borderRadius: 8,

                border: `1.5px solid ${C.secondary}`,

                background: C.card,

                cursor: "pointer",

                display: "flex",

                alignItems: "center",

                justifyContent: "center",

              }}

            >

              <UserPlus size={16} color={C.primaryDark} />

            </button>

          </div>

        )}

      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={() => logout()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 16px",
            borderRadius: 10,
            border: `1.5px solid ${C.secondary}`,
            background: C.card,
            color: C.down,
            fontFamily: font,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <LogOut size={15} />
          Log out
        </button>
      </div>



      {/* Statistics Cards */}

      <div style={grid(3)} className="responsive-grid-6">

        {dynamicMetrics.map((m, i) => (

          <MetricCard key={i} m={m} />

        ))}

      </div>



      {/* Quick Actions */}

      <div style={grid(1)} className="responsive-grid-6">

        <QuickActions

          actions={[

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

            { icon: UserPlus, label: "Add Family Member", onClick: () => setShowAddFamilyModal(true) },

            { icon: LogOut, label: "Log out", onClick: () => logout() },

          ]}

        />

      </div>



      {/* Medical Reports Panel */}

      <Panel title="Medical Reports" subtitle="AI-analyzed reports">

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>

          <p style={{ margin: 0, fontSize: 12, color: C.muted }}>

            You have {reports.length} report(s) uploaded

          </p>

          <button

            onClick={() => navigate('/medical-reports')}

            style={{

              padding: "8px 16px",

              borderRadius: 8,

              border: `1.5px solid ${C.primary}`,

              background: "transparent",

              color: C.primary,

              fontSize: 12,

              fontWeight: 600,

              cursor: "pointer",

              transition: "all 0.2s",

            }}

            onMouseEnter={(e) => { e.currentTarget.style.background = C.primary; e.currentTarget.style.color = "white"; }}

            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.primary; }}

          >

            View All Reports

          </button>

        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, maxHeight: 250, overflowY: "auto" }}>

          {reports.length === 0 ? (

            <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }}>

              No reports uploaded yet. Click "Upload Report" to add your first report.

            </p>

          ) : (

            reports.slice(0, 3).map((report) => (

              <div

                key={report._id}

                style={{

                  padding: 12,

                  borderRadius: 8,

                  border: `1px solid ${C.secondary}`,

                  background: C.card,

                  cursor: "pointer",

                  transition: "all 0.2s",

                }}

                onClick={() => navigate('/medical-reports')}

              >

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>

                  <div>

                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{report.title}</p>

                    <p style={{ margin: "4px 0 0", fontSize: 11, color: C.muted }}>{report.category}</p>

                  </div>

                  <span

                    style={{

                      fontSize: 10,

                      fontWeight: 700,

                      padding: "3px 8px",

                      borderRadius: 12,

                      background: report.aiOverallStatus === 'Normal' ? '#E4F1EA' :

                        report.aiOverallStatus === 'Needs Attention' ? '#FFF4E5' :

                          report.aiOverallStatus === 'Concerning' ? '#FEE2E2' : '#FECACA',

                      color: report.aiOverallStatus === 'Normal' ? '#2E6B4E' :

                        report.aiOverallStatus === 'Needs Attention' ? '#92400E' :

                          report.aiOverallStatus === 'Concerning' ? '#991B1B' : '#7F1D1D',

                    }}

                  >

                    {report.aiOverallStatus || 'Normal'}

                  </span>

                </div>

                {report.aiSummary && (

                  <p style={{ margin: "8px 0 0", fontSize: 11, color: C.muted, lineHeight: 1.4 }}>

                    {report.aiSummary.substring(0, 80)}...

                  </p>

                )}

              </div>

            ))

          )}

        </div>

      </Panel>



      {/* Health Monitoring & Medical Reports */}

      <div style={grid(2)} className="responsive-grid-2">

        <Panel title="Health metrics over time" subtitle="Weight (kg), BP (systolic), sugar (mg/dL)">

          <ResponsiveContainer width="100%" height={230}>

            <LineChart data={getHealthMetricsChartData()} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>

              <CartesianGrid stroke={C.secondary} vertical={false} />

              <XAxis dataKey="m" tick={{ fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />

              <YAxis tick={{ fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} />

              <Tooltip {...tooltipStyle} />

              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: C.muted }}>{v}</span>} />

              <Line type="monotone" dataKey="weight" name="Weight" stroke={C.primary} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />

              <Line type="monotone" dataKey="bp" name="Blood pressure" stroke={C.primaryDark} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />

              <Line type="monotone" dataKey="sugar" name="Sugar" stroke="#C9A24E" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />

            </LineChart>

          </ResponsiveContainer>

        </Panel>



        {/* Current Health Readings */}

        <Panel title="Current Health Readings" subtitle="Latest recorded values">

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {(() => {

              const bpReading = getLatestReadingByType('blood_pressure');

              const sugarReading = getLatestReadingByType('blood_sugar');

              const weightReading = getLatestReadingByType('weight');

              const bmiReading = getLatestReadingByType('bmi');



              return (

                <>

                  {/* Blood Pressure */}

                  <div style={{ padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>

                      <HeartPulse size={16} color={C.primaryDark} />

                      <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Blood Pressure</span>

                    </div>

                    {bpReading ? (

                      <div>

                        <span style={{ fontSize: 20, fontWeight: 700, color: C.text }}>

                          {bpReading.systolic}/{bpReading.diastolic}

                        </span>

                        <span style={{ fontSize: 12, color: C.muted, marginLeft: 4 }}>mmHg</span>

                      </div>

                    ) : (

                      <span style={{ fontSize: 12, color: C.muted }}>No reading recorded</span>

                    )}

                  </div>



                  {/* Blood Sugar */}

                  <div style={{ padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>

                      <Droplet size={16} color="#C9A24E" />

                      <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Blood Sugar</span>

                    </div>

                    {sugarReading ? (

                      <div>

                        <span style={{ fontSize: 20, fontWeight: 700, color: C.text }}>

                          {sugarReading.value}

                        </span>

                        <span style={{ fontSize: 12, color: C.muted, marginLeft: 4 }}>{sugarReading.unit}</span>

                        {sugarReading.mealContext && (

                          <span style={{ fontSize: 10, color: C.muted, marginLeft: 8 }}>

                            ({sugarReading.mealContext})

                          </span>

                        )}

                      </div>

                    ) : (

                      <span style={{ fontSize: 12, color: C.muted }}>No reading recorded</span>

                    )}

                  </div>



                  {/* Weight */}

                  <div style={{ padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>

                      <Scale size={16} color={C.primary} />

                      <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Weight</span>

                    </div>

                    {weightReading ? (

                      <div>

                        <span style={{ fontSize: 20, fontWeight: 700, color: C.text }}>

                          {weightReading.value}

                        </span>

                        <span style={{ fontSize: 12, color: C.muted, marginLeft: 4 }}>{weightReading.unit}</span>

                      </div>

                    ) : (

                      <span style={{ fontSize: 12, color: C.muted }}>No reading recorded</span>

                    )}

                  </div>



                  {/* BMI */}

                  <div style={{ padding: 12, borderRadius: 8, background: C.secondary, border: `1px solid ${C.secondary}` }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>

                      <Activity size={16} color={C.accent} />

                      <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>BMI</span>

                    </div>

                    {bmiReading ? (

                      <div>

                        <span style={{ fontSize: 20, fontWeight: 700, color: C.text }}>

                          {bmiReading.value}

                        </span>

                        <span style={{ fontSize: 12, color: C.muted, marginLeft: 4 }}>{bmiReading.unit}</span>

                      </div>

                    ) : (

                      <span style={{ fontSize: 12, color: C.muted }}>No reading recorded</span>

                    )}

                  </div>

                </>

              );

            })()}

          </div>

        </Panel>

      </div>



      {/* AI Health Insights */}
      <AIInsightsPanel profileId={activeProfile?._id} refreshKey={`${reports.length}-${healthReadings.length}`} />



      {/* Health Readings by Type - Individual Charts */}
      <Panel title="Health Readings Trends" subtitle="Track each parameter over time">
        <div style={grid(2)} className="responsive-grid-2">
          {/* Blood Pressure Chart */}
          <div style={{ background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }}>
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>Blood Pressure</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={getChartDataByType('blood_pressure')} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={C.secondary} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="systolic" name="Systolic" stroke={C.primaryDark} strokeWidth={2} dot={{ r: 3 }} connectNulls />
                <Line type="monotone" dataKey="diastolic" name="Diastolic" stroke={C.primary} strokeWidth={2} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Blood Sugar Chart */}
          <div style={{ background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }}>
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>Blood Sugar</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={getChartDataByType('blood_sugar')} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={C.secondary} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="value" name="Blood Sugar" stroke="#C9A24E" strokeWidth={2} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Weight Chart */}
          <div style={{ background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }}>
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>Weight</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={getChartDataByType('weight')} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={C.secondary} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="value" name="Weight" stroke={C.primary} strokeWidth={2} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* BMI Chart */}
          <div style={{ background: C.card, borderRadius: 12, padding: 16, border: `1px solid ${C.secondary}` }}>
            <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 12 }}>BMI</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={getChartDataByType('bmi')} margin={{ top: 5, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={C.secondary} vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: C.muted }} axisLine={{ stroke: C.secondary }} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: C.muted }} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="value" name="BMI" stroke={C.accent} strokeWidth={2} dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Panel>



      {/* Family Profiles */}

      <Panel title="Family Profiles" subtitle="Manage your family members">

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>

          {profiles.map(profile => (

            <div

              key={profile._id}

              style={{

                padding: 16,

                borderRadius: 12,

                border: `1px solid ${C.secondary}`,

                background: C.card,

                cursor: "pointer",

                transition: "all 0.2s",

              }}

              onClick={() => setActiveProfile(profile)}

            >

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>

                <div style={{ width: 40, height: 40, borderRadius: "50%", background: C.secondary, display: "flex", alignItems: "center", justifyContent: "center" }}>

                  <span style={{ fontSize: 16, fontWeight: 700, color: C.primaryDark }}>

                    {profile.name.charAt(0)}

                  </span>

                </div>

                <div>

                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{profile.name}</p>

                  <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{profile.relationship}</p>

                </div>

              </div>

              <div style={{ display: "flex", gap: 8, fontSize: 11, color: C.muted }}>

                <span>Blood: {profile.bloodGroup}</span>

                <span>Age: {calculateAge(profile.dateOfBirth)}</span>

              </div>

            </div>

          ))}

          <button

            onClick={() => setShowAddFamilyModal(true)}

            style={{

              padding: 16,

              borderRadius: 12,

              border: `1.5px dashed ${C.secondary}`,

              background: "transparent",

              cursor: "pointer",

              display: "flex",

              flexDirection: "column",

              alignItems: "center",

              gap: 8,

              color: C.muted,

            }}

          >

            <UserPlus size={24} />

            <span style={{ fontSize: 12, fontWeight: 600 }}>Add Family Member</span>

          </button>

        </div>

      </Panel>



      {/* Notifications & Emergency Info */}

      <div style={grid(2)} className="responsive-grid-2">

        <ListPanel

          title="Notifications"

          items={notifications.slice(0, 5)}

          render={(n) => (

            <>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{n.title}</p>

                {n.isRead === false && (

                  <span style={{ fontSize: 9, fontWeight: 700, color: "#fff", background: C.down, borderRadius: 8, padding: "1px 6px", textTransform: "uppercase" }}>New</span>

                )}

              </div>

              <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.muted }}>{n.message}</p>

              {n.createdAt && (

                <p style={{ margin: "2px 0 0", fontSize: 10.5, color: C.muted }}>{new Date(n.createdAt).toLocaleString()}</p>

              )}

            </>

          )}

        />

        <Panel title="Emergency Information" subtitle="Quick access to critical info">

          {activeProfile && (

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

              <div>

                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }}>BLOOD GROUP</p>

                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: C.text }}>{activeProfile.bloodGroup}</p>

              </div>

              <div>

                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }}>ALLERGIES</p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>

                  {activeProfile.allergies?.length > 0 ? (

                    activeProfile.allergies.map((allergy, i) => (

                      <span key={i} style={{ padding: "4px 8px", borderRadius: 12, background: "#F7E7E1", color: "#8C4A32", fontSize: 11, fontWeight: 600 }}>

                        {allergy}

                      </span>

                    ))

                  ) : (

                    <span style={{ fontSize: 12, color: C.muted }}>No known allergies</span>

                  )}

                </div>

              </div>

              <div>

                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 4 }}>MEDICAL CONDITIONS</p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>

                  {activeProfile.medicalConditions?.length > 0 ? (

                    activeProfile.medicalConditions.map((condition, i) => (

                      <span key={i} style={{ padding: "4px 8px", borderRadius: 12, background: "#E4F1EA", color: "#2E6B4E", fontSize: 11, fontWeight: 600 }}>

                        {condition}

                      </span>

                    ))

                  ) : (

                    <span style={{ fontSize: 12, color: C.muted }}>No known conditions</span>

                  )}

                </div>

              </div>

            </div>

          )}

        </Panel>

      </div>



      {/* Upcoming Appointments */}

      <div style={grid(3)} className="responsive-grid-3">

        <ListPanel

          title="Upcoming appointments"

          items={personalizedUpcoming}

          render={(u) => (

            <>

              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{u.type}</p>

              <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.muted }}>{u.doctor} · {u.date}</p>

            </>

          )}

          action={

            appointments.length === 0 && (

              <button

                onClick={() => navigate('/doctors')}

                style={{

                  padding: "8px 16px",

                  borderRadius: 8,

                  border: `1.5px solid ${C.primary}`,

                  background: "transparent",

                  color: C.primary,

                  fontSize: 12,

                  fontWeight: 600,

                  cursor: "pointer",

                  marginTop: 12,

                  width: "100%",

                }}

              >

                Book Appointment

              </button>

            )

          }

        />

        <Panel title="Medication reminder">

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>

            {prescriptions.length === 0 ? (

              <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }}>

                No active prescriptions

              </p>

            ) : (

              prescriptions.flatMap(prescription =>

                prescription.medicines.map((med, i) => (

                  <div key={`${prescription._id}-${i}`} style={{ display: "flex", alignItems: "center", gap: 10 }}>

                    <Pill size={15} color={C.primaryDark} />

                    <div>

                      <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text }}>{med.name} {med.dosage}</p>

                      <p style={{ margin: 0, fontSize: 11, color: C.muted }}>

                        {med.frequency} · {med.reminderTimes?.join(', ') || med.instructions || 'As prescribed'}

                      </p>

                    </div>

                  </div>

                ))

              )

            )}

          </div>

        </Panel>

        <Panel title="Lab test results" subtitle="Recent test results">

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>

            {reports.slice(0, 3).map((report) => (

              <div key={report._id} style={{ padding: 8, borderRadius: 6, background: C.secondary, border: `1px solid ${C.secondary}` }}>

                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: C.text }}>{report.title}</p>

                <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{report.category}</p>

              </div>

            ))}

          </div>

        </Panel>

      </div>



      {/* Payment History */}

      <ListPanel

        title="Payment history"

        items={payments.slice(0, 6)}

        empty="No payments yet."

        render={(p) => {

          const statusColor = PAYMENT_STATUS_COLORS[p.status] || PAYMENT_STATUS_COLORS.pending;

          return (

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>

              <div style={{ minWidth: 0 }}>

                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>

                  {PAYMENT_KIND_LABELS[p.kind] || p.kind}

                </p>

                <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.muted }}>

                  {new Date(p.createdAt).toLocaleDateString()} · {p.currency} {p.amount.toLocaleString()}

                </p>

              </div>

              <span

                style={{

                  padding: "3px 10px",

                  borderRadius: 999,

                  fontSize: 11,

                  fontWeight: 700,

                  textTransform: "capitalize",

                  background: statusColor.bg,

                  color: statusColor.fg,

                  flexShrink: 0,

                }}

              >

                {p.status}

              </span>

            </div>

          );

        }}

        action={

          <button

            onClick={() => navigate('/payments')}

            style={{

              padding: "8px 16px",

              borderRadius: 8,

              border: `1.5px solid ${C.primary}`,

              background: "transparent",

              color: C.primary,

              fontSize: 12,

              fontWeight: 600,

              cursor: "pointer",

              marginTop: 12,

              width: "100%",

            }}

          >

            View all payments

          </button>

        }

      />



      {/* Order Status */}

      <ListPanel

        title="Order status"

        items={orders.flatMap((o) => (o.subOrders || []).map((so) => ({ order: o, so })))}

        empty="No orders yet."

        render={({ order, so }) => {

          const status = so.orderStatus || so.bookingStatus;

          return (

            <div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>

                <div style={{ minWidth: 0 }}>

                  <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>

                    {so.vendorName} · {so.vendorType === "laboratory" ? "Lab booking" : "Pharmacy order"}

                  </p>

                  <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.muted }}>

                    {order.orderNumber} · {new Date(order.createdAt).toLocaleDateString()}

                  </p>

                </div>

                <span style={{
                  padding: "3px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700,
                  textTransform: "capitalize", flexShrink: 0,
                  background: status === "cancelled" ? "#F6E3DE" : C.secondary,
                  color: status === "cancelled" ? C.down : C.primaryDark,
                }}>
                  {String(status || "").replace(/_/g, " ")}
                </span>

              </div>

              <OrderStatusSteps vendorType={so.vendorType} status={status} />

            </div>

          );

        }}

        action={

          <button

            onClick={() => navigate("/my-orders")}

            style={{

              marginTop: 12,

              width: "100%",

            }}

          >

            View all orders

          </button>

        }

      />



      {/* Add Family Member Modal */}

      {showAddFamilyModal && (

        <div

          style={{

            position: 'fixed',

            top: 0,

            left: 0,

            right: 0,

            bottom: 0,

            background: 'rgba(0, 0, 0, 0.5)',

            display: 'flex',

            alignItems: 'center',

            justifyContent: 'center',

            zIndex: 1000,

          }}

          onClick={() => setShowAddFamilyModal(false)}

        >

          <div

            style={{

              background: C.card,

              borderRadius: 16,

              padding: 24,

              width: '100%',

              maxWidth: 400,

              maxHeight: '90vh',

              overflowY: 'auto',

            }}

            onClick={(e) => e.stopPropagation()}

          >

            <h3 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 700, color: C.text }}>

              Add Family Member

            </h3>

            <form onSubmit={handleAddFamilyMember} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              <div>

                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }}>

                  Name *

                </label>

                <input

                  type="text"

                  required

                  value={newFamilyMember.name}

                  onChange={(e) => setNewFamilyMember({ ...newFamilyMember, name: e.target.value })}

                  style={{

                    width: '100%',

                    padding: '10px 12px',

                    borderRadius: 8,

                    border: `1.5px solid ${C.secondary}`,

                    background: C.bg,

                    color: C.text,

                    fontSize: 13,

                  }}

                />

              </div>

              <div>

                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }}>

                  Relationship *

                </label>

                <select

                  required

                  value={newFamilyMember.relationship}

                  onChange={(e) => setNewFamilyMember({ ...newFamilyMember, relationship: e.target.value })}

                  style={{

                    width: '100%',

                    padding: '10px 12px',

                    borderRadius: 8,

                    border: `1.5px solid ${C.secondary}`,

                    background: C.bg,

                    color: C.text,

                    fontSize: 13,

                  }}

                >

                  <option value="">Select relationship</option>

                  <option value="self">Self</option>

                  <option value="spouse">Spouse</option>

                  <option value="child">Child</option>

                  <option value="mother">Mother</option>

                  <option value="father">Father</option>

                  <option value="sibling">Sibling</option>

                  <option value="other">Other</option>

                </select>

              </div>

              <div>

                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }}>

                  Date of Birth *

                </label>

                <input

                  type="date"

                  required

                  value={newFamilyMember.dateOfBirth}

                  onChange={(e) => setNewFamilyMember({ ...newFamilyMember, dateOfBirth: e.target.value })}

                  style={{

                    width: '100%',

                    padding: '10px 12px',

                    borderRadius: 8,

                    border: `1.5px solid ${C.secondary}`,

                    background: C.bg,

                    color: C.text,

                    fontSize: 13,

                  }}

                />

              </div>

              <div>

                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }}>

                  Blood Group

                </label>

                <select

                  value={newFamilyMember.bloodGroup}

                  onChange={(e) => setNewFamilyMember({ ...newFamilyMember, bloodGroup: e.target.value })}

                  style={{

                    width: '100%',

                    padding: '10px 12px',

                    borderRadius: 8,

                    border: `1.5px solid ${C.secondary}`,

                    background: C.bg,

                    color: C.text,

                    fontSize: 13,

                  }}

                >

                  <option value="">Select blood group</option>

                  <option value="A+">A+</option>

                  <option value="A-">A-</option>

                  <option value="B+">B+</option>

                  <option value="B-">B-</option>

                  <option value="AB+">AB+</option>

                  <option value="AB-">AB-</option>

                  <option value="O+">O+</option>

                  <option value="O-">O-</option>

                </select>

              </div>

              <div>

                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 4 }}>

                  Gender

                </label>

                <select

                  value={newFamilyMember.gender}

                  onChange={(e) => setNewFamilyMember({ ...newFamilyMember, gender: e.target.value })}

                  style={{

                    width: '100%',

                    padding: '10px 12px',

                    borderRadius: 8,

                    border: `1.5px solid ${C.secondary}`,

                    background: C.bg,

                    color: C.text,

                    fontSize: 13,

                  }}

                >

                  <option value="">Select gender</option>

                  <option value="male">Male</option>

                  <option value="female">Female</option>

                  <option value="other">Other</option>

                </select>

              </div>

              {newFamilyMember.relationship && newFamilyMember.relationship !== 'self' && (
                <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 12, color: C.text, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    required
                    checked={newFamilyMember.consentConfirmed}
                    onChange={(e) => setNewFamilyMember({ ...newFamilyMember, consentConfirmed: e.target.checked })}
                    style={{ marginTop: 2 }}
                  />
                  <span>I have consent to manage this person's health records and will keep their information private.</span>
                </label>
              )}
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>

                <button

                  type="button"

                  onClick={() => setShowAddFamilyModal(false)}

                  style={{

                    flex: 1,

                    padding: '12px',

                    borderRadius: 8,

                    border: `1.5px solid ${C.secondary}`,

                    background: 'transparent',

                    color: C.text,

                    fontSize: 13,

                    fontWeight: 600,

                    cursor: 'pointer',

                  }}

                >

                  Cancel

                </button>

                <button

                  type="submit"

                  style={{

                    flex: 1,

                    padding: '12px',

                    borderRadius: 8,

                    border: 'none',

                    background: C.primary,

                    color: 'white',

                    fontSize: 13,

                    fontWeight: 600,

                    cursor: 'pointer',

                  }}

                >

                  Add Member

                </button>

              </div>

            </form>

          </div>

        </div>

      )}



      {/* Upload Report Modal */}

      <QuickActionUploadReport

        isOpen={showUploadModal}

        onClose={() => setShowUploadModal(false)}

        profileId={activeProfile?._id}

        onSuccess={() => {

          loadReports(activeProfile._id);

        }}

      />



      {/* Add Health Reading Modal */}

      <AddHealthReadingModal

        isOpen={showAddReadingModal}

        onClose={() => setShowAddReadingModal(false)}

        profileId={activeProfile?._id}

        onAdd={() => {

          loadHealthReadings(activeProfile._id);

        }}

      />

    </div>

  );

}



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
        get("/lab-tests/tests?limit=100"),
      ]);
      setD({
        overview,
        sales: sales || [],
        orders: orders || [],
        reviews: reviews || [],
        tests: tests?.tests || [],
      });
      setLoading(false);
    })();
  }, [token]);

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center", color: C.muted }}>Loading dashboard…</div>;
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
    { label: "Avg. rating", value: (ov.reviews?.averageRating || 0).toFixed(1), icon: Star },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      <div style={grid(3)} className="responsive-grid-6">
        {metrics.map((m, i) => (
          <MetricCard key={i} m={m} />
        ))}
      </div>

      <div style={grid(2)} className="responsive-grid-2">
        <Panel title="Revenue trend" subtitle="Daily booking revenue, last 30 days">
          {revenueTrend.length ? <LineC data={revenueTrend} xKey="m" yKey="v" color={C.primaryDark} /> : <ChartEmpty />}
        </Panel>
        <Panel title="Daily bookings" subtitle="Orders per day, last 30 days">
          {bookingsTrend.length ? <BarC data={bookingsTrend} xKey="d" yKey="v" /> : <ChartEmpty />}
        </Panel>
        <Panel title="Test categories" subtitle="Your listed tests by category">
          {testTypes.length ? <PieC data={testTypes} nameKey="n" valueKey="v" /> : <ChartEmpty label="No tests listed yet" />}
        </Panel>
        <Panel title="Recent reviews">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {d.reviews.length === 0 && (
              <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }}>No reviews yet.</p>
            )}
            {d.reviews.map((r, i) => (
              <div key={r._id || i} style={{ paddingBottom: 10, borderBottom: i < d.reviews.length - 1 ? `1px solid ${C.secondary}` : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Star size={13} color="#EAB308" fill="#EAB308" />
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: C.text }}>{Number(r.rating || 0).toFixed(1)}</span>
                  <span style={{ fontSize: 11.5, color: C.muted }}>{r.userId?.name || "Patient"}</span>
                </div>
                {r.comment && <p style={{ margin: "4px 0 0", fontSize: 12, color: C.muted }}>{r.comment}</p>}
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div style={grid(3)} className="responsive-grid-3">
        <div style={{ gridColumn: "span 2" }} className="responsive-span-2">
          <Panel title="Recent bookings" subtitle="Latest lab orders for your laboratory">
            <div style={{ display: "flex", flexDirection: "column" }}>
              {d.orders.length === 0 && (
                <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }}>No bookings yet.</p>
              )}
              {d.orders.map((o, i) => {
                const so = o.subOrders?.[0] || {};
                const items = (so.items || []).map((it) => it.name).join(", ");
                const status = so.bookingStatus || o.status || "booked";
                return (
                  <div key={o._id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderBottom: i < d.orders.length - 1 ? `1px solid ${C.secondary}` : "none" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{o.orderNumber}</p>
                      <p style={{ margin: 0, fontSize: 11.5, color: C.muted }}>
                        {o.userId?.name || "Patient"}{o.profileId?.name ? ` · ${o.profileId.name}` : ""}{items ? ` · ${items}` : ""}
                      </p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, textTransform: "capitalize", whiteSpace: "nowrap" }}>
                      {String(status).replace(/_/g, " ")}
                    </span>
                    <span style={{ fontFamily: numFont, fontSize: 12, fontWeight: 700, color: C.text, whiteSpace: "nowrap" }}>
                      PKR {Number(so.totalAmount ?? o.totalAmount ?? 0).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>
        <QuickActions
          actions={[
            { icon: Package, label: "Manage Lab Tests", onClick: onManageTests },
            { icon: ClipboardList, label: "View bookings", onClick: () => navigate("/lab/orders") },
            { icon: FlaskConical, label: "Refresh", onClick: () => window.location.reload() },
          ]}
        />
      </div>

    </div>
  );
}



function LabDashboard() {
  const [showTests, setShowTests] = useState(false);

  return showTests ? (
    <div style={{ background: C.card, borderRadius: 12, padding: 24 }}>
      <div style={{ marginBottom: 16 }}>
        <button
          onClick={() => setShowTests(false)}
          style={{ padding: "8px 16px", background: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: C.text }}
        >
          ← Back to Dashboard
        </button>
      </div>
      <LabTestManagement />
    </div>
  ) : (
    <LabOverview onManageTests={() => setShowTests(true)} />
  );
}

function PharmacyDashboard() {
  const [, navigate] = useLocation();
  const { token, logout } = useAuth();
  const [showProductManagement, setShowProductManagement] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  const [d, setD] = useState({
    overview: null, sales: [], orders: [], reviews: [],
    lowStock: [], nearExpiry: [], products: [],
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
        get("/products?limit=100"),
      ]);
      setD({
        overview,
        sales: sales || [],
        orders: orders || [],
        reviews: reviews || [],
        lowStock: lowStock || [],
        nearExpiry: nearExpiry || [],
        products: products?.products || [],
      });
      setLoading(false);
    })();
  }, [token]);

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center", color: C.muted }}>Loading dashboard…</div>;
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
    { n: "Out of stock", v: d.products.filter((p) => p.stock === 0).length },
  ];

  const topProductsMap = {};
  d.orders.forEach((o) =>
    (o.subOrders || []).forEach((so) =>
      (so.items || []).forEach((it) => {
        topProductsMap[it.name] = (topProductsMap[it.name] || 0) + (it.quantity || 0);
      })
    )
  );
  const topProducts = Object.entries(topProductsMap)
    .map(([n, v]) => ({ n, v }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 6);

  const daysToExpiry = (date) => Math.ceil((new Date(date) - Date.now()) / 86400000);

  const metrics = [
    { label: "Orders today", value: ov.orders?.today ?? 0, icon: Package },
    { label: "This week", value: ov.orders?.thisWeek ?? 0, icon: Clock },
    { label: "Pending actions", value: ov.orders?.pendingActions ?? 0, icon: AlertTriangle },
    { label: "Revenue this month", value: `PKR ${Math.round(ov.revenue?.thisMonth || 0).toLocaleString()}`, icon: DollarSign },
    { label: "Products listed", value: d.products.length, icon: Pill },
    { label: "Avg. rating", value: (ov.reviews?.averageRating || 0).toFixed(1), icon: Star },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {showProductManagement ? (
        <div style={{ background: C.card, borderRadius: 12, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.text }}>Product Management</h2>
            <button
              onClick={() => setShowProductManagement(false)}
              style={{ padding: "8px 16px", background: C.bg, border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600, color: C.text }}
            >
              ← Back to Dashboard
            </button>
          </div>
          <ProductManagement />
        </div>
      ) : (
        <>
          <div style={grid(3)} className="responsive-grid-6">
            {metrics.map((m, i) => (
              <MetricCard key={i} m={m} />
            ))}
          </div>

          <div style={grid(2)} className="responsive-grid-2">
            <Panel title="Revenue trend" subtitle="Daily order revenue, last 30 days">
              {revenueTrend.length ? <LineC data={revenueTrend} xKey="m" yKey="v" color={C.primaryDark} /> : <ChartEmpty />}
            </Panel>
            <Panel title="Daily orders" subtitle="Orders per day, last 30 days">
              {ordersTrend.length ? <BarC data={ordersTrend} xKey="d" yKey="v" /> : <ChartEmpty />}
            </Panel>
            <Panel title="Category distribution" subtitle="Your products by category">
              {categoryDist.length ? <PieC data={categoryDist} nameKey="n" valueKey="v" /> : <ChartEmpty label="No products listed yet" />}
            </Panel>
            <Panel title="Inventory status" subtitle="Stock level across products">
              {d.products.length ? <BarC data={stockDist} xKey="n" yKey="v" horizontal color={C.accent} /> : <ChartEmpty label="No products listed yet" />}
            </Panel>
            <Panel title="Top products" subtitle="Units ordered recently">
              {topProducts.length ? <BarC data={topProducts} xKey="n" yKey="v" horizontal /> : <ChartEmpty label="No orders yet" />}
            </Panel>
            <Panel title="Low stock alerts">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {d.lowStock.length === 0 && (
                  <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }}>No low stock items.</p>
                )}
                {d.lowStock.slice(0, 6).map((p) => (
                  <div key={p._id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <AlertTriangle size={15} color={C.down} />
                    <div>
                      <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: C.text }}>{p.name}</p>
                      <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{p.stock} unit{p.stock === 1 ? "" : "s"} left</p>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          <QuickActions
            actions={[
              { icon: Package, label: "Manage Products", onClick: () => setShowProductManagement(true) },
              { icon: ClipboardList, label: "View orders", onClick: () => navigate("/pharmacy/orders") },
              { icon: FileText, label: "View Prescriptions", onClick: () => navigate("/prescriptions") },
              { icon: LogOut, label: "Log out", onClick: () => logout() },
            ]}
          />

          <div style={grid(3)} className="responsive-grid-3">
            <Panel title="Expiry tracking">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {d.nearExpiry.length === 0 && (
                  <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }}>Nothing expiring soon.</p>
                )}
                {d.nearExpiry.slice(0, 6).map((p) => (
                  <div key={p._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 13, color: C.text }}>{p.name}</span>
                    <span style={{ fontSize: 11.5, color: C.muted }}>
                      {daysToExpiry(p.expiryDate) <= 0 ? "Expires today" : `Expires in ${daysToExpiry(p.expiryDate)} days`}
                    </span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Recent orders">
              <div style={{ display: "flex", flexDirection: "column" }}>
                {d.orders.length === 0 && (
                  <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 20 }}>No orders yet.</p>
                )}
                {d.orders.slice(0, 6).map((o, i) => {
                  const so = o.subOrders?.[0] || {};
                  const status = so.orderStatus || o.status || "placed";
                  return (
                    <div key={o._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: i < Math.min(d.orders.length, 6) - 1 ? `1px solid ${C.secondary}` : "none" }}>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: C.text }}>{o.orderNumber}</p>
                        <p style={{ margin: 0, fontSize: 11.5, color: C.muted }}>{o.userId?.name || "Customer"}</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: C.secondary, color: C.primaryDark, textTransform: "capitalize", whiteSpace: "nowrap" }}>
                          {String(status).replace(/_/g, " ")}
                        </span>
                        <p style={{ margin: "4px 0 0", fontFamily: numFont, fontSize: 12, fontWeight: 700, color: C.text }}>
                          PKR {Number(so.totalAmount ?? o.totalAmount ?? 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>

            <Panel title="Recent reviews">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {d.reviews.length === 0 && (
                  <p style={{ margin: 0, fontSize: 12, color: C.muted, textAlign: "center", padding: 16 }}>No reviews yet.</p>
                )}
                {d.reviews.map((r, i) => (
                  <div key={r._id || i} style={{ paddingBottom: 10, borderBottom: i < d.reviews.length - 1 ? `1px solid ${C.secondary}` : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Star size={13} color="#EAB308" fill="#EAB308" />
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: C.text }}>{Number(r.rating || 0).toFixed(1)}</span>
                      <span style={{ fontSize: 11.5, color: C.muted }}>{r.userId?.name || "Customer"}</span>
                    </div>
                    {r.comment && <p style={{ margin: "4px 0 0", fontSize: 12, color: C.muted }}>{r.comment}</p>}
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </>
      )}

    </div>
  );
}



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

  const { logout, token } = useAuth();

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



          <button

            onClick={logout}

            style={{

              marginTop: "auto", display: "flex", alignItems: "center", gap: 8,

              padding: "10px 12px", borderRadius: 10, border: `1px solid ${C.secondary}`,

              background: "transparent", fontFamily: font, fontSize: 13, fontWeight: 700,

              color: C.muted, cursor: "pointer", width: "100%", marginBottom: 0,

            }}

            onMouseEnter={(e) => { e.currentTarget.style.background = C.secondary; e.currentTarget.style.color = C.text; }}

            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.muted; }}

          >

            <LogOut size={15} />

            Sign out

          </button>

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