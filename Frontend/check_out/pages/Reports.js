// src/pages/Reports.jsx
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { useProfiles } from "@/hooks/use-profiles";
import { PageHeader } from "@/components/ui/PageHeader";
import { FileText, Upload, Folder, ArrowLeft, Users, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import ReportFolders from "@/components/reports/ReportFolders";
import ReportList from "@/components/reports/ReportList";
import ReportUpload from "@/components/reports/ReportUpload";
import ReportDetail from "@/components/reports/ReportDetail";
import ComparisonGraph from "@/components/reports/ComparisonGraph";
function Reports() {
  const params = useParams();
  const folderParam = params.testType ? decodeURIComponent(params.testType) : null;
  const [view, setView] = useState("folders");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detailReportId, setDetailReportId] = useState(null);
  const [compareCategory, setCompareCategory] = useState(null);
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const [activeProfileId, setActiveProfileId] = useState("");
  const effectiveProfileId = activeProfileId || (profiles && profiles.length > 0 ? profiles[0].id || profiles[0]._id : "default-profile");
  const { data: folders, isLoading: isLoadingFolders } = useQuery({
    queryKey: ["reports", "folders", effectiveProfileId],
    queryFn: async () => {
      if (!effectiveProfileId || effectiveProfileId === "default-profile") return {};
      const res = await fetch(`/api/reports/folders/${effectiveProfileId}`, {
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to fetch report folders");
      return res.json();
    },
    enabled: Boolean(effectiveProfileId && effectiveProfileId !== "default-profile")
  });
  useEffect(() => {
    if (folderParam && folders && folders[folderParam] && view === "folders") {
      setSelectedCategory(folderParam);
      setView("list");
    }
  }, [folderParam, folders, view]);
  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setView("list");
  };
  const handleBackToFolders = () => {
    setView("folders");
    setSelectedCategory(null);
  };
  const currentFolderCount = selectedCategory && folders && folders[selectedCategory] ? folders[selectedCategory].count : 0;
  return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
    PageHeader,
    {
      title: "My Reports",
      description: "Auto-categorized medical reports with AI insights, trend graphs & folder organization.",
      icon: FileText
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6" }, /* @__PURE__ */ React.createElement("nav", { className: "flex items-center gap-2 text-sm font-semibold" }, /* @__PURE__ */ React.createElement(
    "span",
    {
      onClick: handleBackToFolders,
      className: `cursor-pointer hover:text-primary transition-colors ${view === "folders" ? "text-foreground font-bold" : "text-secondary-foreground"}`
    },
    "Reports"
  ), view === "list" && selectedCategory && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "text-secondary-foreground" }, "/"), /* @__PURE__ */ React.createElement("span", { className: "text-primary font-bold" }, selectedCategory, " (", currentFolderCount, " ", currentFolderCount === 1 ? "report" : "reports", ")"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 w-full sm:w-auto justify-end" }, profiles && profiles.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Users, { className: "w-4 h-4 text-primary" }), /* @__PURE__ */ React.createElement(
    Select,
    {
      value: effectiveProfileId,
      onValueChange: (val) => {
        setActiveProfileId(val);
        setView("folders");
        setSelectedCategory(null);
      }
    },
    /* @__PURE__ */ React.createElement(SelectTrigger, { className: "w-[180px] rounded-xl text-xs font-semibold" }, /* @__PURE__ */ React.createElement(SelectValue, { placeholder: "Select Profile" })),
    /* @__PURE__ */ React.createElement(SelectContent, null, profiles.map((p) => /* @__PURE__ */ React.createElement(SelectItem, { key: p.id || p._id, value: p.id || p._id }, p.name, " (", p.relationship, ")")))
  )), /* @__PURE__ */ React.createElement(
    Button,
    {
      onClick: () => setUploadOpen(true),
      className: "btn-primary-gradient rounded-xl shadow-sm gap-1.5"
    },
    /* @__PURE__ */ React.createElement(Upload, { className: "w-4 h-4" }),
    " Upload Report"
  ))), isLoadingProfiles || isLoadingFolders ? /* @__PURE__ */ React.createElement("div", { className: "flex justify-center items-center py-20" }, /* @__PURE__ */ React.createElement(Loader2, { className: "w-8 h-8 text-primary animate-spin" })) : view === "folders" ? /* @__PURE__ */ React.createElement(
    ReportFolders,
    {
      folders,
      onSelectCategory: handleSelectCategory,
      onOpenUpload: () => setUploadOpen(true)
    }
  ) : /* @__PURE__ */ React.createElement(
    ReportList,
    {
      category: selectedCategory,
      profileId: effectiveProfileId,
      onBack: handleBackToFolders,
      onUpload: () => setUploadOpen(true),
      onViewDetail: (reportId) => setDetailReportId(reportId),
      onCompare: (cat) => setCompareCategory(cat)
    }
  )), /* @__PURE__ */ React.createElement(
    ReportUpload,
    {
      open: uploadOpen,
      onOpenChange: setUploadOpen,
      profiles,
      activeProfileId: effectiveProfileId !== "default-profile" ? effectiveProfileId : ""
    }
  ), /* @__PURE__ */ React.createElement(
    ReportDetail,
    {
      reportId: detailReportId,
      open: Boolean(detailReportId),
      onOpenChange: (open) => !open && setDetailReportId(null),
      onCompare: (cat) => {
        setDetailReportId(null);
        setCompareCategory(cat);
      }
    }
  ), /* @__PURE__ */ React.createElement(
    ComparisonGraph,
    {
      category: compareCategory,
      profileId: effectiveProfileId,
      open: Boolean(compareCategory),
      onOpenChange: (open) => !open && setCompareCategory(null)
    }
  ));
}
export {
  Reports as default
};
