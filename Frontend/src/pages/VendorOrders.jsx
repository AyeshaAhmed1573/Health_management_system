import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/authContext";
import { Pill, FlaskConical, MapPin, CalendarDays, Phone, User } from "lucide-react";
import { friendlyError } from '../lib/errors';

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const KIND_CONFIG = {
  pharmacy: {
    api: "/pharmacy-orders",
    statusField: "orderStatus",
    title: "Pharmacy orders",
    description: "Accept, pack, ship and deliver customer orders.",
    icon: Pill,
    filters: ["all", "placed", "verified", "packed", "shipped", "delivered", "cancelled"],
    actions: {
      placed: [["verified", "Verify order"], ["cancelled", "Reject"]],
      verified: [["packed", "Mark packed"], ["cancelled", "Cancel"]],
      packed: [["shipped", "Mark shipped"], ["cancelled", "Cancel"]],
      shipped: [["delivered", "Mark delivered"], ["cancelled", "Cancel"]],
    },
  },
  laboratory: {
    api: "/lab-bookings",
    statusField: "bookingStatus",
    title: "Lab bookings",
    description: "Collect samples, process tests and mark reports ready.",
    icon: FlaskConical,
    filters: ["all", "booked", "sample_collected", "processing", "report_ready", "cancelled"],
    actions: {
      booked: [["sample_collected", "Sample collected"], ["cancelled", "Cancel booking"]],
      sample_collected: [["processing", "Start processing"], ["cancelled", "Cancel"]],
      processing: [["report_ready", "Report ready"], ["cancelled", "Cancel"]],
    },
  },
};

const statusLabel = (s) => String(s || "").replace(/_/g, " ");

export default function VendorOrders({ kind }) {
  const cfg = KIND_CONFIG[kind] || KIND_CONFIG.pharmacy;
  const { token } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyKey, setBusyKey] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== "all") {
        if (kind === "pharmacy") params.append("orderStatus", filter);
        else params.append("bookingStatus", filter);
      }
      const res = await fetch(`${API_BASE}${cfg.api}?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load orders");
      setOrders(data.data?.orders || []);
      setError("");
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }, [token, filter, kind, cfg.api]);

  useEffect(() => { load(); }, [load]);

  const setStatus = async (orderId, subOrderId, status) => {
    let note;
    if (status === "cancelled") {
      note = window.prompt("Reason for cancelling (optional):") || "";
      if (note === null) return;
    }
    setBusyKey(`${orderId}:${subOrderId}`);
    try {
      const res = await fetch(`${API_BASE}${cfg.api}/${orderId}/sub-orders/${subOrderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Status update failed");
      toast({ title: "Status updated", description: `Order marked as ${statusLabel(status)}.` });
      load();
    } catch (e) {
      toast({ title: "Update failed", description: friendlyError(e), variant: "destructive" });
    } finally {
      setBusyKey(null);
    }
  };

  const verifyPrescription = async (orderId, subOrderId, approved) => {
    let reason;
    if (!approved) {
      reason = window.prompt("Reason for rejecting the prescription:");
      if (reason === null) return;
    }
    setBusyKey(`${orderId}:${subOrderId}:rx`);
    try {
      const res = await fetch(`${API_BASE}${cfg.api}/${orderId}/sub-orders/${subOrderId}/prescription`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ approved, reason }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Prescription update failed");
      toast({ title: approved ? "Prescription verified" : "Prescription rejected" });
      load();
    } catch (e) {
      toast({ title: "Update failed", description: friendlyError(e), variant: "destructive" });
    } finally {
      setBusyKey(null);
    }
  };

  const needsRxCheck = (so) =>
    kind === "pharmacy" && (so.items || []).some((it) => it.prescriptionRequired) &&
    !(so.items || []).every((it) => !it.prescriptionRequired || it.prescriptionVerified);

  return (
    <div>
      <PageHeader title={cfg.title} description={cfg.description} icon={cfg.icon} />
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <div className="flex flex-wrap gap-2 mb-6">
          {cfg.filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize border ${filter === f ? "bg-primary text-white border-primary" : "hover:bg-secondary"}`}
            >
              {statusLabel(f)}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-12 text-center text-muted-foreground">Loading…</p>
        ) : error ? (
          <p className="py-12 text-center text-destructive">{error}</p>
        ) : orders.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) =>
              (order.subOrders || []).map((so) => {
                const status = so[cfg.statusField];
                const busy = busyKey?.startsWith(`${order._id}:${so._id}`);
                const addr = so.deliveryAddress?.street ? so.deliveryAddress : (so.collectionAddress || so.deliveryAddress || {});
                const addrText = [addr.street, addr.city, addr.province, addr.postalCode].filter(Boolean).join(", ");
                return (
                  <div key={so._id} className="rounded-2xl border bg-card p-5 flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-bold">{order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          <User className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />
                          {so.customerName || order.userId?.name || "Customer"}
                          {order.profileId?.name ? ` · for ${order.profileId.name}` : ""}
                          {" · "}{new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary text-primary capitalize">
                        {statusLabel(status)}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {(so.items || []).map((it, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span>
                            {it.name} × {it.quantity}
                            {it.prescriptionRequired && (
                              <span className={`ml-2 text-xs font-semibold ${it.prescriptionVerified ? "text-green-600" : "text-amber-600"}`}>
                                {it.prescriptionVerified ? "Rx verified" : "Rx required"}
                              </span>
                            )}
                          </span>
                          <span>PKR {Number(it.totalPrice || 0).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      {addrText && (
                        <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4" />{addrText}</span>
                      )}
                      {kind === "pharmacy" && (so.customerPhone || order.userId?.phone) && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-4 h-4" />{so.customerPhone || order.userId?.phone}
                        </span>
                      )}
                      {so.scheduledDate && (
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="w-4 h-4" />
                          {new Date(so.scheduledDate).toLocaleDateString()}{so.scheduledTime ? ` · ${so.scheduledTime}` : ""}
                        </span>
                      )}
                      <span className="font-semibold text-foreground">Total: PKR {Number(so.totalAmount || 0).toLocaleString()}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(cfg.actions[status] || []).map(([next, label]) => (
                        <Button
                          key={next}
                          size="sm"
                          variant={next === "cancelled" ? "outline" : "default"}
                          disabled={busy}
                          onClick={() => setStatus(order._id, so._id, next)}
                          className="rounded-xl"
                        >
                          {label}
                        </Button>
                      ))}
                      {needsRxCheck(so) && status !== "cancelled" && status !== "delivered" && (
                        <>
                          <Button size="sm" variant="secondary" disabled={busy} onClick={() => verifyPrescription(order._id, so._id, true)} className="rounded-xl">
                            Approve prescription
                          </Button>
                          <Button size="sm" variant="destructive" disabled={busy} onClick={() => verifyPrescription(order._id, so._id, false)} className="rounded-xl">
                            Reject prescription
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
