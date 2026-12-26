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
  const { token } = useAuth();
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

export { LabDashboard, PharmacyDashboard };
