// src/components/reports/ReportList.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, ArrowLeftRight, Trash2, ArrowLeft, Upload, Sparkles, Calendar, FileText, Check, AlertTriangle } from "lucide-react";
import CompareReportsDialog from "@/components/reports/CompareReportsDialog";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { format } from "../node_modules/date-fns/index.mjs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { friendlyError } from "../src/lib/errors";
function ReportList({ category, profileId, onBack, onUpload, onViewDetail, onCompare }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const { data: reports, isLoading, isError } = useQuery({
    queryKey: ["reports", "category", profileId, category],
    queryFn: async () => {
      const res = await fetch(`/api/reports/profile/${profileId}/category/${encodeURIComponent(category)}`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch reports");
      return res.json();
    },
    enabled: Boolean(profileId && category)
  });
  const deleteMutation = useMutation({
    mutationFn: async (reportId) => {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: "DELETE",
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to delete report");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports", "folders", profileId] });
      queryClient.invalidateQueries({ queryKey: ["reports", "category", profileId, category] });
      toast({
        title: "Deleted",
        description: "Report removed successfully."
      });
      setDeleteId(null);
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: friendlyError(err, "Failed to delete report"),
        variant: "destructive"
      });
    }
  });
  const getStatusBadge = (status) => {
    switch (status) {
      case "Normal":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "Needs Attention":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "Concerning":
        return "bg-orange-500/10 text-orange-600 border-orange-500/20";
      case "Critical":
        return "bg-red-500/10 text-red-600 border-red-500/20";
      default:
        return "bg-slate-500/10 text-slate-600 border-slate-500/20";
    }
  };
  const reportCount = reports?.length || 0;
  const canCompare = reportCount >= 2;
  return /* @__PURE__ */ React.createElement("div", { className: "space-y-6 my-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/50" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(Button, { onClick: onBack, variant: "outline", size: "icon", className: "rounded-xl" }, /* @__PURE__ */ React.createElement(ArrowLeft, { className: "w-4 h-4" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { className: "text-2xl font-bold font-display text-foreground" }, category, " Reports"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-secondary-foreground" }, reportCount, " ", reportCount === 1 ? "report" : "reports", " stored in folder"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(Tooltip, null, /* @__PURE__ */ React.createElement(TooltipTrigger, { asChild: true }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement(
    Button,
    {
      onClick: () => canCompare && setCompareOpen(true),
      disabled: !canCompare,
      variant: "outline",
      className: "rounded-xl gap-2 border-primary/30 text-primary hover:bg-primary/10"
    },
    /* @__PURE__ */ React.createElement(ArrowLeftRight, { className: "w-4 h-4" }),
    " Compare Reports"
  ))), !canCompare && /* @__PURE__ */ React.createElement(TooltipContent, null, /* @__PURE__ */ React.createElement("p", null, "Upload at least 2 ", category, " reports to compare them side by side."))), /* @__PURE__ */ React.createElement(Button, { onClick: onUpload, className: "btn-primary-gradient rounded-xl gap-2" }, /* @__PURE__ */ React.createElement(Upload, { className: "w-4 h-4" }), " Upload Report"))), isLoading ? /* @__PURE__ */ React.createElement("div", { className: "grid gap-4" }, [1, 2, 3].map((n) => /* @__PURE__ */ React.createElement("div", { key: n, className: "medical-card p-6 animate-pulse flex flex-col space-y-3" }, /* @__PURE__ */ React.createElement("div", { className: "h-5 bg-secondary/80 rounded w-1/3" }), /* @__PURE__ */ React.createElement("div", { className: "h-4 bg-secondary/50 rounded w-full" }), /* @__PURE__ */ React.createElement("div", { className: "h-4 bg-secondary/50 rounded w-2/3" })))) : isError ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-12 text-destructive" }, "Failed to load reports. Please try again.") : reports && reports.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "grid gap-4" }, reports.map((report) => {
    const formattedDate = report.createdAt ? format(new Date(report.createdAt), "dd/MM/yyyy") : "N/A";
    const summaryPreview = report.aiSummary ? report.aiSummary.length > 120 ? report.aiSummary.slice(0, 120) + "..." : report.aiSummary : "No AI summary generated.";
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        key: report._id,
        className: "medical-card p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-shadow"
      },
      /* @__PURE__ */ React.createElement("div", { className: "space-y-2 flex-grow" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-2" }, /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold font-display text-foreground" }, report.title), report.autoCategorized ? /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#6FB3B5]/15 text-[#2F3A40] border border-[#6FB3B5]/30" }, "Auto-detected") : /* @__PURE__ */ React.createElement("span", { className: "text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700" }, "Manually set"), report.aiOverallStatus && /* @__PURE__ */ React.createElement(
        "span",
        {
          className: `text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
            report.aiOverallStatus
          )}`
        },
        report.aiOverallStatus
      )), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-secondary-foreground flex items-center gap-2 font-medium" }, /* @__PURE__ */ React.createElement(Calendar, { className: "w-3.5 h-3.5 text-primary" }), "Uploaded: ", formattedDate, " \u2022 File: ", report.fileName, " (", (report.fileSize / 1024).toFixed(1), " KB)"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-foreground/80 bg-secondary/30 p-3 rounded-xl border border-border/40" }, /* @__PURE__ */ React.createElement(Sparkles, { className: "w-3.5 h-3.5 text-primary inline-block mr-1.5 -mt-0.5" }), summaryPreview)),
      /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 self-end md:self-center flex-shrink-0" }, /* @__PURE__ */ React.createElement(
        Button,
        {
          onClick: () => onViewDetail(report._id),
          variant: "outline",
          className: "rounded-xl text-primary border-primary/30 hover:bg-primary/10 gap-1.5"
        },
        /* @__PURE__ */ React.createElement(Eye, { className: "w-4 h-4" }),
        " View"
      ), /* @__PURE__ */ React.createElement(
        Button,
        {
          onClick: () => setDeleteId(report._id),
          variant: "outline",
          className: "rounded-xl text-destructive border-destructive/30 hover:bg-destructive/10",
          size: "icon"
        },
        /* @__PURE__ */ React.createElement(Trash2, { className: "w-4 h-4" })
      ))
    );
  })) : /* @__PURE__ */ React.createElement("div", { className: "bg-card border border-dashed border-border p-12 rounded-3xl text-center" }, /* @__PURE__ */ React.createElement(FileText, { className: "w-12 h-12 text-secondary-foreground mx-auto mb-3" }), /* @__PURE__ */ React.createElement("h3", { className: "text-lg font-bold" }, "No reports in this category"), /* @__PURE__ */ React.createElement("p", { className: "text-secondary-foreground text-sm mb-4" }, "Upload a report for ", category, " to view analysis and track findings."), /* @__PURE__ */ React.createElement(Button, { onClick: onUpload, className: "btn-primary-gradient rounded-xl" }, "Upload ", category, " Report")), /* @__PURE__ */ React.createElement(
    CompareReportsDialog,
    {
      reports: reports || [],
      open: compareOpen,
      onOpenChange: setCompareOpen
    }
  ), /* @__PURE__ */ React.createElement(AlertDialog, { open: Boolean(deleteId), onOpenChange: (open) => !open && setDeleteId(null) }, /* @__PURE__ */ React.createElement(AlertDialogContent, { className: "rounded-2xl" }, /* @__PURE__ */ React.createElement(AlertDialogHeader, null, /* @__PURE__ */ React.createElement(AlertDialogTitle, null, "Delete Report?"), /* @__PURE__ */ React.createElement(AlertDialogDescription, null, "This will permanently delete the report file and its AI analysis records.")), /* @__PURE__ */ React.createElement(AlertDialogFooter, null, /* @__PURE__ */ React.createElement(AlertDialogCancel, { className: "rounded-xl" }, "Cancel"), /* @__PURE__ */ React.createElement(
    AlertDialogAction,
    {
      onClick: () => deleteId && deleteMutation.mutate(deleteId),
      className: "bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
    },
    deleteMutation.isPending ? "Deleting..." : "Delete"
  )))));
}
export {
  ReportList as default
};
