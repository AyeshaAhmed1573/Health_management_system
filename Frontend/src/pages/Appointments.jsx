import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { appointmentsApi, videoCallApi } from "@/lib/api";
import StatusBadge from "@/components/appointments/StatusBadge";
import AppointmentChatDialog from "@/components/appointments/AppointmentChatDialog";
import PayButton from "@/components/payments/PayButton";
import { getSocket } from "@/lib/socket";
import { getStoredToken } from "@/lib/session";
import VideoCall from "@/components/video-call/VideoCall";
import { CalendarCheck, Video, MapPin, MessageCircle, Clock } from "lucide-react";
import { friendlyError } from '../lib/errors';

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];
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

export default function Appointments() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [chatFor, setChatFor] = useState(null);
  const [videoCall, setVideoCall] = useState(null); // { appointmentId, roomId }
  const [callStatuses, setCallStatuses] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await appointmentsApi.mine(filter === "all" ? {} : { status: filter });
      setItems(d.appointments || []);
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

  const cancel = async (a) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try { await appointmentsApi.setStatus(a._id, "cancelled", "Cancelled by patient"); toast({ title: "Appointment cancelled" }); load(); }
    catch (e) { toast({ title: "Could not cancel", description: friendlyError(e), variant: "destructive" }); }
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

  // Check call status for online appointments every 30 seconds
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

  // Initial check for call statuses
  useEffect(() => {
    items.forEach(a => {
      if (a.type === 'online' && ['confirmed', 'completed'].includes(a.status)) {
        checkCallStatus(a._id);
      }
    });
  }, [items]);

  return (
    <div>
      <PageHeader title="My appointments" description="Appointments for you and your family profiles." icon={CalendarCheck} />
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize border ${filter === f ? "bg-primary text-white border-primary" : "hover:bg-secondary"}`}>{f}</button>
          ))}
          <a href="/doctors" className="ml-auto"><Button className="rounded-xl">Book new</Button></a>
        </div>

        {loading ? <p className="py-12 text-center text-muted-foreground">Loading…</p>
          : error ? <p className="py-12 text-center text-red-600">{error}</p>
          : items.length === 0 ? <p className="py-12 text-center text-muted-foreground">No appointments yet.</p>
          : (
            <div className="space-y-4">
              {items.map((a) => (
                <div key={a._id} className="rounded-2xl border bg-card p-5 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">Dr. {a.doctorId?.userId?.name || "Doctor"} <span className="font-normal text-muted-foreground">· {a.doctorId?.specialization}</span></p>
                      <p className="text-sm text-muted-foreground">For {a.profileId?.name} · {fmt(a.slotTime)}</p>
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
                  <div className="flex items-center gap-2 text-sm">
                    {a.type === "online" ? <Video className="w-4 h-4 text-primary" /> : <MapPin className="w-4 h-4 text-primary" />}
                    {a.type === "online" ? "Online consultation" : "In-person visit"}
                    {a.reason && <span className="text-muted-foreground">· {a.reason}</span>}
                  </div>
                  {a.consultationNotes && <p className="text-sm rounded-xl bg-secondary p-3"><b>Doctor's notes:</b> {a.consultationNotes}</p>}
                  <div className="flex flex-wrap items-center gap-3">
                    {a.status === "confirmed" && a.type === "online" && a.meetingLink && apptWindowOpen(a) && (
                      <a href={a.meetingLink} target="_blank" rel="noopener noreferrer"><Button size="sm" className="rounded-xl gap-1.5"><Video className="w-4 h-4" /> Join video call (old)</Button></a>
                    )}
                    {a.type === "online" && ['confirmed', 'completed'].includes(a.status) && apptWindowOpen(a) && (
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
                    {a.fee > 0 && a.status !== "cancelled" && a.paymentStatus !== "paid" && !["confirmed", "completed"].includes(a.status) && (
                      <span className="text-xs text-gray-500 self-center">Pay after doctor confirms</span>
                    )}
                    {a.fee > 0 && ["confirmed", "completed"].includes(a.status) && (
                      <PayButton kind="appointment" refId={a._id} amount={a.fee} paid={a.paymentStatus === "paid"} onPaid={load} />
                    )}
                    {["pending", "confirmed"].includes(a.status) && (
                      <Button variant="outline" size="sm" className="rounded-xl" onClick={() => cancel(a)}>Cancel</Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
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
