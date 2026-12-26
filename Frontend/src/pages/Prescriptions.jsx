import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useProfiles } from "@/hooks/use-profiles";
import { prescriptionsApi, pharmaciesApi, paymentsApi } from "@/lib/api";
import { Pill, Send } from "lucide-react";

const fmtDate = (iso) => new Date(iso).toLocaleDateString([], { dateStyle: "medium" });

function MedicineList({ medicines }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {medicines.map((m, i) => (
        <li key={i} className="rounded-lg bg-secondary px-3 py-2">
          <b>{m.name}</b> · {m.dosage} · {m.frequency} · {m.duration}
          {m.instructions ? <span className="text-muted-foreground"> — {m.instructions}</span> : null}
          {m.reminderTimes?.length ? <span className="block text-xs text-muted-foreground">Reminders at {m.reminderTimes.join(", ")}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** Patients: prescriptions per profile + consent-based sharing with a pharmacy. Pharmacies: their inbox. */
export default function Prescriptions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isPharmacy = user?.role === "pharmacy";
  const { data: profiles = [] } = useProfiles();
  const [profileId, setProfileId] = useState("");
  const [items, setItems] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);
  const [shareForms, setShareForms] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const emptyShareForm = { pharmacyId: "", recipientName: "", phone: "", street: "", city: "", province: "", postalCode: "" };
  const shareForm = (rxId) => shareForms[rxId] || emptyShareForm;
  const setShareForm = (rxId, patch) => setShareForms((f) => ({ ...f, [rxId]: { ...(f[rxId] || emptyShareForm), ...patch } }));

  useEffect(() => { if (!profileId && profiles.length) setProfileId(profiles[0].id); }, [profiles, profileId]);
  useEffect(() => { if (!isPharmacy) pharmaciesApi.listVerified().then(setPharmacies).catch(() => {}); }, [isPharmacy]);

  const load = async () => {
    setLoading(true); setError("");
    try {
      const d = isPharmacy ? await prescriptionsApi.sharedWithMe() : profileId ? await prescriptionsApi.byProfile(profileId) : { prescriptions: [] };
      setItems(d.prescriptions || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [profileId, isPharmacy]);

  const respond = async (rx, action) => {
    let note, serviceFee;
    if (action === "reject") {
      note = window.prompt("Reason for declining (optional):");
      if (note === null) return;
    } else {
      const f = window.prompt("Service fee in PKR (optional — the patient pays this after you accept):", "0");
      if (f === null) return;
      serviceFee = Math.max(0, Number(f) || 0);
    }
    try { await prescriptionsApi.respond(rx._id, action, note || undefined, serviceFee); toast({ title: action === "accept" ? "Prescription accepted" : "Prescription declined" }); load(); }
    catch (e) { toast({ title: "Could not respond", description: e.message, variant: "destructive" }); }
  };

  const chooseCod = async (rx, pharmacyId) => {
    try { await prescriptionsApi.setPaymentMethod(rx._id, pharmacyId, "cod"); toast({ title: "Cash on delivery selected" }); load(); }
    catch (e) { toast({ title: "Could not save", description: e.message, variant: "destructive" }); }
  };

  const payOnline = async (rx, pharmacyId) => {
    try {
      const data = await prescriptionsApi.payOnline(rx._id, pharmacyId);
      if (data.checkout?.url) { window.location.href = data.checkout.url; return; }
      // mock provider fallback
      await paymentsApi.confirmSandbox(data.transaction._id);
      toast({ title: "Payment received" });
      load();
    } catch (e) { toast({ title: "Payment failed", description: e.message, variant: "destructive" }); }
  };

  const share = async (rx) => {
    const f = shareForm(rx._id);
    if (!f.pharmacyId) return;
    const deliveryInfo = { recipientName: f.recipientName, phone: f.phone, street: f.street, city: f.city, province: f.province, postalCode: f.postalCode };
    if (!deliveryInfo.recipientName || !deliveryInfo.phone || !deliveryInfo.street || !deliveryInfo.city) {
      toast({ title: "Delivery details required", description: "Please fill in recipient name, phone, street and city.", variant: "destructive" });
      return;
    }
    if (!window.confirm("Share this prescription with the selected pharmacy? They will see the medicines and delivery details.")) return;
    try { await prescriptionsApi.shareWithPharmacy(rx._id, f.pharmacyId, deliveryInfo); toast({ title: "Prescription sent to pharmacy" }); load(); }
    catch (e) { toast({ title: "Could not share", description: e.message, variant: "destructive" }); }
  };

  return (
    <div>
      <PageHeader title="Prescriptions" description={isPharmacy ? "Prescriptions patients have shared with your pharmacy." : "Digital prescriptions from your doctors."} icon={Pill} />
      <div className="max-w-4xl mx-auto px-4 pb-20 space-y-4">
        {!isPharmacy && (
          <select value={profileId} onChange={(e) => setProfileId(e.target.value)} className="rounded-xl border bg-background px-3 py-2.5">
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.relationship})</option>)}
          </select>
        )}
        {loading ? <p className="py-10 text-center text-muted-foreground">Loading…</p>
          : error ? <p className="py-10 text-center text-red-600">{error}</p>
          : items.length === 0 ? <p className="py-10 text-center text-muted-foreground">No prescriptions yet.</p>
          : items.map((rx) => (
            <div key={rx._id} className="rounded-2xl border bg-card p-5 space-y-3">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-bold">
                  {isPharmacy ? rx.profileId?.name : `Dr. ${rx.doctorId?.userId?.name || "Doctor"}`}
                  <span className="font-normal text-muted-foreground"> · {fmtDate(rx.issuedAt)}</span>
                </p>
                {rx.validUntil && <span className="text-xs text-muted-foreground">Valid until {fmtDate(rx.validUntil)}</span>}
              </div>
              {isPharmacy && rx.profileId?.allergies?.length > 0 && <p className="text-sm text-red-700">Allergies: {rx.profileId.allergies.join(", ")}</p>}
              {rx.diagnosis && <p className="text-sm"><b>Diagnosis:</b> {rx.diagnosis}</p>}
              <MedicineList medicines={rx.medicines || []} />
              {rx.notes && <p className="text-sm text-muted-foreground">{rx.notes}</p>}

              {isPharmacy && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 space-y-1 text-sm">
                  <p className="font-semibold text-blue-900">Patient delivery details</p>
                  {rx.sharedInfo?.deliveryInfo ? (
                    <>
                      <p className="text-blue-900">
                        <b>{rx.sharedInfo.deliveryInfo.recipientName}</b>
                        {rx.sharedInfo.deliveryInfo.phone ? ` · ${rx.sharedInfo.deliveryInfo.phone}` : ""}
                      </p>
                      <p className="text-blue-800">
                        {[rx.sharedInfo.deliveryInfo.street, rx.sharedInfo.deliveryInfo.city, rx.sharedInfo.deliveryInfo.province, rx.sharedInfo.deliveryInfo.postalCode].filter(Boolean).join(", ")}
                      </p>
                    </>
                  ) : (
                    <p className="text-blue-800">
                      {rx.profileId?.name || rx.userId?.name || "Patient"}
                      {rx.userId?.phone ? ` · ${rx.userId.phone}` : ""}
                      <span className="block text-xs text-blue-600">No delivery address was provided with this share.</span>
                    </p>
                  )}
                </div>
              )}

              {isPharmacy && rx.sharedInfo && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
                    rx.sharedInfo.status === "accepted" ? "bg-green-100 text-green-700"
                    : rx.sharedInfo.status === "rejected" ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-700"
                  }`}>
                    {rx.sharedInfo.status === "pending" ? "Awaiting your response" : rx.sharedInfo.status}
                  </span>
                  {rx.sharedInfo.status === "pending" && (
                    <>
                      <Button size="sm" onClick={() => respond(rx, "accept")} className="rounded-xl">Accept</Button>
                      <Button size="sm" variant="outline" onClick={() => respond(rx, "reject")} className="rounded-xl">Decline</Button>
                    </>
                  )}
                  {rx.sharedInfo.status === "accepted" && rx.sharedInfo.paymentStatus !== "paid" && (
                    <>
                      <span className="text-xs text-muted-foreground">Fee: PKR {rx.sharedInfo.serviceFee || 0}</span>
                      <Button size="sm" variant="outline" onClick={() => respond(rx, "accept")} className="rounded-xl">Update fee</Button>
                    </>
                  )}
                  {rx.sharedInfo.responseNote && <span className="text-xs text-muted-foreground">Note: {rx.sharedInfo.responseNote}</span>}
                </div>
              )}

              {isPharmacy && (rx.fulfillment || []).length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Order status</p>
                  {rx.fulfillment.map((f, i) => (
                    <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm">
                      <div className="min-w-0">
                        <span className="font-semibold">{f.orderNumber}</span>
                        <span className="text-muted-foreground"> · {f.items.map((it) => `${it.name} × ${it.quantity}`).join(", ")}</span>
                        <span className="block text-xs text-muted-foreground">PKR {Number(f.totalAmount || 0).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground capitalize">{f.paymentStatus}</span>
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-secondary text-primary capitalize">
                          {String(f.status || "").replace(/_/g, " ")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!isPharmacy && (
                <div className="space-y-2 pt-1">
                  {(rx.sharedWith || []).map((s, i) => (
                    <span key={i} className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      s.status === "accepted" ? "bg-green-100 text-green-700"
                      : s.status === "rejected" ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-700"
                    }`}>
                      {s.pharmacyId?.pharmacyName || "Pharmacy"}: {s.status || "pending"}
                    </span>
                  ))}
                  {(rx.sharedWith || []).filter((s) => s.status === "accepted").map((s, i) => {
                    const phId = s.pharmacyId?._id || s.pharmacyId;
                    const name = s.pharmacyId?.pharmacyName || "Pharmacy";
                    return (
                      <div key={`pay-${i}`} className="flex flex-wrap items-center gap-2 rounded-xl border bg-secondary/40 px-3 py-2 text-sm">
                        <span className="font-medium">{name}</span>
                        {s.serviceFee > 0 && <span className="text-muted-foreground">Fee: PKR {s.serviceFee}</span>}
                        {s.paymentStatus === "paid" ? (
                          <span className="text-xs font-semibold text-green-700">Paid{s.paymentMethod === "cod" ? " (COD)" : " online"}</span>
                        ) : (
                          <>
                            <Button size="sm" variant="outline" className="rounded-xl" onClick={() => chooseCod(rx, phId)}>Cash on delivery</Button>
                            <Button
                              size="sm"
                              className="rounded-xl"
                              disabled={!(s.serviceFee > 0)}
                              title={s.serviceFee > 0 ? "" : "No fee set by pharmacy"}
                              onClick={() => payOnline(rx, phId)}
                            >
                              Pay online{s.serviceFee > 0 ? ` · PKR ${s.serviceFee}` : ""}
                            </Button>
                            {s.serviceFee <= 0 && <span className="text-xs text-muted-foreground">no fee set</span>}
                            {s.paymentMethod === "cod" && <span className="text-xs text-muted-foreground">COD selected — pay on delivery</span>}
                          </>
                        )}
                      </div>
                    );
                  })}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select value={shareForm(rx._id).pharmacyId} onChange={(e) => setShareForm(rx._id, { pharmacyId: e.target.value })} className="rounded-xl border bg-background px-3 py-2 text-sm">
                      <option value="">Pharmacy…</option>
                      {pharmacies.map((p) => <option key={p._id} value={p._id}>{p.pharmacyName}</option>)}
                    </select>
                    <input value={shareForm(rx._id).recipientName} onChange={(e) => setShareForm(rx._id, { recipientName: e.target.value })} placeholder="Recipient name *" className="rounded-xl border bg-background px-3 py-2 text-sm" />
                    <input value={shareForm(rx._id).phone} onChange={(e) => setShareForm(rx._id, { phone: e.target.value })} placeholder="Phone number *" className="rounded-xl border bg-background px-3 py-2 text-sm" />
                    <input value={shareForm(rx._id).street} onChange={(e) => setShareForm(rx._id, { street: e.target.value })} placeholder="Street address *" className="rounded-xl border bg-background px-3 py-2 text-sm" />
                    <input value={shareForm(rx._id).city} onChange={(e) => setShareForm(rx._id, { city: e.target.value })} placeholder="City *" className="rounded-xl border bg-background px-3 py-2 text-sm" />
                    <input value={shareForm(rx._id).province} onChange={(e) => setShareForm(rx._id, { province: e.target.value })} placeholder="Province" className="rounded-xl border bg-background px-3 py-2 text-sm" />
                    <input value={shareForm(rx._id).postalCode} onChange={(e) => setShareForm(rx._id, { postalCode: e.target.value })} placeholder="Postal code" className="rounded-xl border bg-background px-3 py-2 text-sm" />
                  </div>
                  <Button size="sm" disabled={!shareForm(rx._id).pharmacyId} onClick={() => share(rx)} className="rounded-xl gap-1.5"><Send className="w-4 h-4" /> Share with pharmacy</Button>
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
