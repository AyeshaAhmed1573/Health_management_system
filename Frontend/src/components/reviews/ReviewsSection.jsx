import { useEffect, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { reviewsApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import StarRating from "./StarRating";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

const fmtDate = (iso) => new Date(iso).toLocaleDateString([], { dateStyle: "medium" });

/** Patient reviews + star rating for a doctor or a shop (pharmacy/laboratory vendor). */
export default function ReviewsSection({ targetType, targetId }) {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState(null); // { rating, title, comment } when writing
  const [saving, setSaving] = useState(false);

  const load = () => {
    if (!targetId) return;
    setLoading(true);
    reviewsApi.list(targetType, targetId)
      .then((d) => {
        setReviews(d.reviews || []);
        setAverage(d.average || 0);
        setCount(d.count || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };
  useEffect(load, [targetType, targetId]);

  const myReview = reviews.find((r) => String(r.userId?._id || r.userId) === String(user?._id || user?.id));

  const startEdit = () => {
    setDraft(myReview
      ? { rating: myReview.rating, title: myReview.title || "", comment: myReview.comment || "" }
      : { rating: 5, title: "", comment: "" });
  };

  const submit = async () => {
    if (!draft || draft.rating < 1) return;
    setSaving(true);
    try {
      await reviewsApi.create({ targetType, targetId, rating: draft.rating, title: draft.title, comment: draft.comment });
      toast({ title: myReview ? "Review updated" : "Review submitted", description: "Thanks for your feedback!" });
      setDraft(null);
      load();
    } catch (e) {
      toast({ title: "Could not save review", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      await reviewsApi.remove(id);
      toast({ title: "Review deleted" });
      load();
    } catch (e) {
      toast({ title: "Could not delete review", description: e.message, variant: "destructive" });
    }
  };

  return (
    <div className="mt-8 border-t pt-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold">Patient reviews</h3>
          <div className="flex items-center gap-2 mt-1">
            <StarRating value={average} size={18} />
            <span className="font-semibold">{average ? average.toFixed(1) : "—"}</span>
            <span className="text-sm text-muted-foreground">({count} review{count === 1 ? "" : "s"})</span>
          </div>
        </div>
        {token && user?.role === "patient" && !draft && (
          <Button size="sm" variant="outline" className="rounded-xl" onClick={startEdit}>
            {myReview ? "Edit your review" : "Write a review"}
          </Button>
        )}
      </div>

      {draft && (
        <div className="mb-5 rounded-xl border p-4 space-y-3 bg-secondary/40">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Your rating:</span>
            <StarRating value={draft.rating} onChange={(n) => setDraft({ ...draft, rating: n })} size={22} interactive />
          </div>
          <input
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            placeholder="Review title (optional)"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <textarea
            value={draft.comment}
            onChange={(e) => setDraft({ ...draft, comment: e.target.value })}
            placeholder="Share your experience…"
            rows={3}
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={submit} disabled={saving || draft.rating < 1} className="rounded-xl">
              {saving ? "Saving…" : myReview ? "Update review" : "Submit review"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setDraft(null)} className="rounded-xl">Cancel</Button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground py-4">Loading reviews…</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">No reviews yet. Be the first to share your experience.</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => {
            const mine = String(r.userId?._id || r.userId) === String(user?._id || user?.id);
            return (
              <div key={r._id} className="rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {(r.userId?.name || "P").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{r.userId?.name || "Patient"}</p>
                      <p className="text-xs text-muted-foreground">{fmtDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRating value={r.rating} size={14} />
                    {mine && token && (
                      <button onClick={() => remove(r._id)} className="text-muted-foreground hover:text-red-600" title="Delete review">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {r.title && <p className="font-semibold text-sm mt-2">{r.title}</p>}
                {r.comment && <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
