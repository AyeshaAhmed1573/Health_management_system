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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.licenseDocument).catch((err) => alert(friendlyError(err))); }}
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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.medicalDegreeDocument).catch((err) => alert(friendlyError(err))); }}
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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.hospitalProofDocument).catch((err) => alert(friendlyError(err))); }}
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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.clinicProofDocument).catch((err) => alert(friendlyError(err))); }}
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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.registrationDocument).catch((err) => alert(friendlyError(err))); }}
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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.addressProofDocument).catch((err) => alert(friendlyError(err))); }}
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
                        onClick={(e) => { e.preventDefault(); openProtectedFile(selectedEntity.documents.idProofDocument).catch((err) => alert(friendlyError(err))); }}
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

export default AdminDashboard;
