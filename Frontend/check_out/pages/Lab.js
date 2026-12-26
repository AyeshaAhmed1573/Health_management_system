// src/pages/Lab.jsx
import { formatAddress, formatHours } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Activity, Download, FileText, AlertCircle, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { laboratoryService } from "@/services/apiService";
import { useLocation } from "wouter";
import StarRating from "@/components/reviews/StarRating";
function Lab() {
  const [, setLocation] = useLocation();
  const [laboratories, setLaboratories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    const fetchLaboratories = async () => {
      try {
        const data = await laboratoryService.getAllLaboratories({ verificationStatus: "verified" });
        setLaboratories(data.laboratories || []);
        setLoading(false);
      } catch (err) {
        setError("Failed to load laboratories. Please try again later.");
        setLoading(false);
      }
    };
    fetchLaboratories();
  }, []);
  if (loading) {
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      PageHeader,
      {
        title: "Laboratories",
        description: "Find and book diagnostic tests at verified laboratories.",
        icon: Activity
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("div", { className: "inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" }), /* @__PURE__ */ React.createElement("p", { className: "mt-4 text-muted-foreground" }, "Loading laboratories..."))));
  }
  if (error) {
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      PageHeader,
      {
        title: "Laboratories",
        description: "Find and book diagnostic tests at verified laboratories.",
        icon: Activity
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("p", { className: "text-red-500" }, error))));
  }
  return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
    PageHeader,
    {
      title: "Laboratories",
      description: "Find and book diagnostic tests at verified laboratories.",
      icon: Activity
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, laboratories.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "No laboratories available at the moment.")) : /* @__PURE__ */ React.createElement("div", { className: "grid md:grid-cols-2 lg:grid-cols-3 gap-6" }, laboratories.map((lab) => /* @__PURE__ */ React.createElement("div", { key: lab._id, className: "medical-card p-6 flex flex-col" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between mb-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-secondary p-3 rounded-xl" }, /* @__PURE__ */ React.createElement(Activity, { className: "w-6 h-6 text-primary" })), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 text-sm font-semibold" }, /* @__PURE__ */ React.createElement(StarRating, { value: lab.rating?.average || 0, size: 14 }), /* @__PURE__ */ React.createElement("span", null, lab.rating?.average ? Number(lab.rating.average).toFixed(1) : "New"))), /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-xl mb-1" }, lab.labName || "Unknown Laboratory"), /* @__PURE__ */ React.createElement("p", { className: "text-primary font-medium text-sm mb-4" }, lab.licenseNumber || "License not available"), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 mb-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm" }, /* @__PURE__ */ React.createElement(MapPin, { className: "w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, formatAddress(lab.address))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm" }, /* @__PURE__ */ React.createElement(Clock, { className: "w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, formatHours(lab.operatingHours))), lab.homeCollection && /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm text-green-600" }, /* @__PURE__ */ React.createElement(FileText, { className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, "Home Collection Available"))), /* @__PURE__ */ React.createElement(Button, { onClick: () => setLocation(`/vendor-marketplace/${lab._id}/laboratory`), className: "w-full mt-auto btn-primary-gradient rounded-xl" }, /* @__PURE__ */ React.createElement(Download, { className: "w-4 h-4 mr-2" }), " View Tests"))))));
}
export {
  Lab as default
};
