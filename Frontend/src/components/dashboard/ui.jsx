import React from "react";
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

export { C, font, numFont, patient, MetricCard, Panel, PAYMENT_KIND_LABELS, PAYMENT_STATUS_COLORS, ChartEmpty, tooltipStyle, LineC, AreaC, BarC, PIE_COLORS, PieC, RadarC, ListPanel, ORDER_STEPS, OrderStatusSteps, QuickActions, grid };
