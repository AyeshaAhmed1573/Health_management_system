import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { appointmentsApi, videoCallApi } from "@/lib/api";
import StatusBadge from "@/components/appointments/StatusBadge";
import AppointmentChatDialog from "@/components/appointments/AppointmentChatDialog";
import PrescriptionForm from "@/components/appointments/PrescriptionForm";
import AvailabilityEditor from "@/components/appointments/AvailabilityEditor";
import { getSocket } from "@/lib/socket";
import { getStoredToken } from "@/lib/session";
import VideoCall from "@/components/video-call/VideoCall";
import { Stethoscope, Video, MessageCircle, Clock } from "lucide-react";
import { friendlyError } from '../lib/errors';

const FILTERS = ["all", "pending", "confirmed", "completed"];
const fmt = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

// Chat and video calls only open from the appointment's scheduled time until end of that day
const apptWindowOpen = (a) => {
  const t = new Date(a.slotTime).getTime();
  if (Number.isNaN(t)) return false;
  const end = new Date(t);
  end.setHours(23, 59, 59, 999);
  const n = Date.now();
  return n >= t && n <= end.getTime();
};

export default function DoctorAppointments() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rxFor, setRxFor] = useState(null);
  const [notes, setNotes] = useState({});
  const [chatFor, setChatFor] = useState(null);
  const [videoCall, setVideoCall] = useState(null);
  const [callStatuses, setCallStatuses] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await appointmentsApi.doctorSchedule(filter === "all" ? {} : { status: filter });
      setItems(d.appointments || []);
      setNotes(Object.fromEntries((d.appointments || []).map((a) => [a._id, a.consultationNotes || ""])));
      setError("");
    } catch (e) { setError(friendlyError(e)); }
    finally { setLoading(false); }
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onUnread = ({ appointmentId, conversationId, unreadCount } = {}) => {
      setItems((prev) => prev.map((a) => String(a._id) === String(appointmentId)
        ? { ...a, chat: { ...(a.chat || {}), conversationId: conversationId || a.chat?.conversationId, unreadCount } }
        : a));
    };
    socket.on("conversation:unread", onUnread);
    return () => socket.off("conversation:unread", onUnread);
  }, []);

  const act = async (fn, okMsg) => {
    try { await fn(); toast({ title: okMsg }); load(); }
    catch (e) { toast({ title: "Action failed", description: friendlyError(e), variant: "destructive" }); }
  };

  const startVideoCall = async (appointmentId) => {
    try {
      const result = await videoCallApi.start(appointmentId);
      setVideoCall({ appointmentId, roomId: result.roomId });
      toast({ title: "Video call started" });
    } catch (e) {
      toast({ title: "Could not start video call", description: friendlyError(e), variant: "destructive" });
    }
  };

  const endVideoCall = async () => {
    if (videoCall) {
      try {
        await videoCallApi.end(videoCall.appointmentId);
      } catch (e) {
        console.error("Error ending call:", e);
      }
    }
    setVideoCall(null);
    load();
  };

  const checkCallStatus = async (appointmentId) => {
    try {
      const status = await videoCallApi.getStatus(appointmentId);
      setCallStatuses(prev => ({ ...prev, [appointmentId]: status }));
    } catch (e) {
      console.error("Error checking call status:", e);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      items.forEach(a => {
        if (a.type === 'online' && ['confirmed', 'completed'].includes(a.status)) {
          checkCallStatus(a._id);
        }
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [items]);

  useEffect(() => {
    items.forEach(a => {
      if (a.type === 'online' && ['confirmed', 'completed'].includes(a.status)) {
        checkCallStatus(a._id);
      }
    });
  }, [items]);

  return (
    <div>
      <PageHeader title="Patient appointments" description="Confirm requests, run consultations, add notes and issue prescriptions." icon={Stethoscope} />
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <AvailabilityEditor />
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize border ${filter === f ? "bg-primary text-white border-primary" : "hover:bg-secondary"}`}>{f}</button>
          ))}
        </div>
        {loading ? <p className="py-12 text-center text-muted-foreground">Loading…</p>
          : error ? <p className="py-12 text-center text-red-600">{error}</p>
          : items.length === 0 ? <p className="py-12 text-center text-muted-foreground">Nothing here.</p>
          : (
            <div className="space-y-4">
              {items.map((a) => (
                <div key={a._id} className="rounded-2xl border bg-card p-5 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <p className="font-bold">{a.profileId?.name} <span className="font-normal text-muted-foreground">({a.profileId?.relationship})</span></p>
                      <p className="text-sm text-muted-foreground">{fmt(a.slotTime)} · {a.type === "online" ? "Online" : "In person"}{a.reason ? ` · ${a.reason}` : ""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {a.chat && apptWindowOpen(a) && (
                        <button
                          type="button"
                          onClick={() => setChatFor(a)}
                          className="relative rounded-xl border p-2 hover:bg-secondary"
                          title="Open chat"
                          aria-label="Open appointment chat"
                        >
                          <MessageCircle className="w-4 h-4 text-primary" />
                          {a.chat.unreadCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                              {a.chat.unreadCount}
                            </span>
                          )}
                        </button>
                      )}
                      <StatusBadge status={a.status} />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {a.status === "pending" && (<>
                      <Button size="sm" className="rounded-xl" onClick={() => act(() => appointmentsApi.setStatus(a._id, "confirmed"), "Appointment confirmed")}>Confirm</Button>
                      <Button size="sm" variant="outline" className="rounded-xl" onClick={() => { const r = window.prompt("Reason for declining (optional)") ; if (r !== null) act(() => appointmentsApi.setStatus(a._id, "cancelled", r), "Appointment declined"); }}>Decline</Button>
                    </>)}
                    {a.status === "confirmed" && (<>
                      {a.type === "online" && a.meetingLink && apptWindowOpen(a) && <a href={a.meetingLink} target="_blank" rel="noopener noreferrer"><Button size="sm" className="rounded-xl gap-1.5"><Video className="w-4 h-4" /> Start call (old)</Button></a>}
                      {a.type === "online" && apptWindowOpen(a) && (
                        (() => {
                          const status = callStatuses[a._id];
                          const canStart = status?.canStartCall;
                          const secondsUntil = status?.secondsUntilAvailable;
                          const isActive = status?.videoCallStatus === 'active';

                          if (isActive) {
                            return (
                              <Button size="sm" className="rounded-xl gap-1.5 bg-green-600 hover:bg-green-700" onClick={() => startVideoCall(a._id)}>
                                <Video className="w-4 h-4" /> Rejoin video call
                              </Button>
                            );
                          }

                          if (canStart) {
                            return (
                              <Button size="sm" className="rounded-xl gap-1.5" onClick={() => startVideoCall(a._id)}>
                                <Video className="w-4 h-4" /> Start video call
                              </Button>
                            );
                          }

                          if (secondsUntil > 0) {
                            const mins = Math.floor(secondsUntil / 60);
                            const secs = secondsUntil % 60;
                            return (
                              <Button size="sm" variant="outline" className="rounded-xl gap-1.5" disabled>
                                <Clock className="w-4 h-4" /> Available in {mins}:{secs.toString().padStart(2, '0')}
                              </Button>
                            );
                          }

                          return null;
                        })()
                      )}
                      <Button size="sm" className="rounded-xl" onClick={() => act(() => appointmentsApi.setStatus(a._id, "completed"), "Marked completed")}>Mark completed</Button>
                      <Button size="sm" variant="outline" className="rounded-xl" onClick={() => act(() => appointmentsApi.setStatus(a._id, "no_show"), "Marked no-show")}>No-show</Button>
                    </>)}
                    {["confirmed", "completed"].includes(a.status) && (
                      <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setRxFor(a)}>Write prescription</Button>
                    )}
                  </div>

                  {["confirmed", "completed"].includes(a.status) && (
                    <div className="space-y-2">
                      <textarea rows={2} value={notes[a._id] ?? ""} onChange={(e) => setNotes({ ...notes, [a._id]: e.target.value })} placeholder="Consultation notes (visible to the patient)" className="w-full rounded-xl border bg-background px-3 py-2 text-sm" />
                      <Button size="sm" variant="outline" className="rounded-xl" onClick={() => act(() => appointmentsApi.saveNotes(a._id, notes[a._id] || ""), "Notes saved")}>Save notes</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
      </div>
      {rxFor && <PrescriptionForm appointment={rxFor} onClose={() => setRxFor(null)} onSaved={load} />}
      <AppointmentChatDialog appointment={chatFor} open={Boolean(chatFor)} onOpenChange={(nextOpen) => { if (!nextOpen) setChatFor(null); }} />
      {videoCall && (
        <VideoCall
          appointmentId={videoCall.appointmentId}
          roomId={videoCall.roomId}
          token={getStoredToken()}
          onEndCall={endVideoCall}
        />
      )}
    </div>
  );
}
