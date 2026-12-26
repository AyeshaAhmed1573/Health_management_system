// src/components/reviews/ReviewsSection.jsx
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { reviewsApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

// src/components/reviews/StarRating.jsx
import { Star } from "lucide-react";
function StarRating({ value = 0, onChange, size = 16, interactive = false }) {
  const stars = [1, 2, 3, 4, 5];
  return /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-0.5", role: interactive ? "radiogroup" : void 0 }, stars.map((n) => {
    const filled = n <= Math.round(value);
    const cls = `w-[${size}px]`;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: n,
        type: "button",
        disabled: !interactive,
        onClick: () => onChange?.(n),
        className: interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default",
        "aria-label": `${n} star${n > 1 ? "s" : ""}`
      },
      /* @__PURE__ */ React.createElement(
        Star,
        {
          style: { width: size, height: size },
          className: filled ? "text-yellow-500 fill-yellow-500" : "text-gray-300 fill-gray-200"
        }
      )
    );
  }));
}

// src/components/reviews/ReviewsSection.jsx
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
var fmtDate = (iso) => new Date(iso).toLocaleDateString([], { dateStyle: "medium" });
function ReviewsSection({ targetType, targetId }) {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const load = () => {
    if (!targetId) return;
    setLoading(true);
    reviewsApi.list(targetType, targetId).then((d) => {
      setReviews(d.reviews || []);
      setAverage(d.average || 0);
      setCount(d.count || 0);
    }).catch(() => {
    }).finally(() => setLoading(false));
  };
  useEffect(load, [targetType, targetId]);
  const myReview = reviews.find((r) => String(r.userId?._id || r.userId) === String(user?._id || user?.id));
  const startEdit = () => {
    setDraft(myReview ? { rating: myReview.rating, title: myReview.title || "", comment: myReview.comment || "" } : { rating: 5, title: "", comment: "" });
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
  return /* @__PURE__ */ React.createElement("div", { className: "mt-8 border-t pt-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold" }, "Patient reviews"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 mt-1" }, /* @__PURE__ */ React.createElement(StarRating, { value: average, size: 18 }), /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, average ? average.toFixed(1) : "\u2014"), /* @__PURE__ */ React.createElement("span", { className: "text-sm text-muted-foreground" }, "(", count, " review", count === 1 ? "" : "s", ")"))), token && user?.role === "patient" && !draft && /* @__PURE__ */ React.createElement(Button, { size: "sm", variant: "outline", className: "rounded-xl", onClick: startEdit }, myReview ? "Edit your review" : "Write a review")), draft && /* @__PURE__ */ React.createElement("div", { className: "mb-5 rounded-xl border p-4 space-y-3 bg-secondary/40" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-sm font-medium" }, "Your rating:"), /* @__PURE__ */ React.createElement(StarRating, { value: draft.rating, onChange: (n) => setDraft({ ...draft, rating: n }), size: 22, interactive: true })), /* @__PURE__ */ React.createElement(
    "input",
    {
      value: draft.title,
      onChange: (e) => setDraft({ ...draft, title: e.target.value }),
      placeholder: "Review title (optional)",
      className: "w-full rounded-lg border px-3 py-2 text-sm"
    }
  ), /* @__PURE__ */ React.createElement(
    "textarea",
    {
      value: draft.comment,
      onChange: (e) => setDraft({ ...draft, comment: e.target.value }),
      placeholder: "Share your experience\u2026",
      rows: 3,
      className: "w-full rounded-lg border px-3 py-2 text-sm"
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Button, { size: "sm", onClick: submit, disabled: saving || draft.rating < 1, className: "rounded-xl" }, saving ? "Saving\u2026" : myReview ? "Update review" : "Submit review"), /* @__PURE__ */ React.createElement(Button, { size: "sm", variant: "ghost", onClick: () => setDraft(null), className: "rounded-xl" }, "Cancel"))), loading ? /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground py-4" }, "Loading reviews\u2026") : reviews.length === 0 ? /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground py-4" }, "No reviews yet. Be the first to share your experience.") : /* @__PURE__ */ React.createElement("div", { className: "space-y-4" }, reviews.map((r) => {
    const mine = String(r.userId?._id || r.userId) === String(user?._id || user?.id);
    return /* @__PURE__ */ React.createElement("div", { key: r._id, className: "rounded-xl border p-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary" }, (r.userId?.name || "P").charAt(0).toUpperCase()), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-sm" }, r.userId?.name || "Patient"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, fmtDate(r.createdAt)))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(StarRating, { value: r.rating, size: 14 }), mine && token && /* @__PURE__ */ React.createElement("button", { onClick: () => remove(r._id), className: "text-muted-foreground hover:text-red-600", title: "Delete review" }, /* @__PURE__ */ React.createElement(Trash2, { className: "w-4 h-4" })))), r.title && /* @__PURE__ */ React.createElement("p", { className: "font-semibold text-sm mt-2" }, r.title), r.comment && /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mt-1" }, r.comment));
  })));
}
export {
  ReviewsSection as default
};
