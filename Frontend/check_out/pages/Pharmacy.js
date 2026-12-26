// src/pages/Pharmacy.jsx
import { formatAddress, formatHours } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pill, RefreshCcw, CheckCircle2, MapPin, Clock, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { pharmacyService } from "@/services/apiService";
import { useLocation } from "wouter";
import StarRating from "@/components/reviews/StarRating";
function Pharmacy() {
  const [, setLocation] = useLocation();
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    const fetchPharmacies = async () => {
      try {
        const data = await pharmacyService.getAllPharmacies({ verificationStatus: "verified" });
        setPharmacies(data.pharmacies || []);
        setLoading(false);
      } catch (err) {
        setError("Failed to load pharmacies. Please try again later.");
        setLoading(false);
      }
    };
    fetchPharmacies();
  }, []);
  if (loading) {
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      PageHeader,
      {
        title: "E-Pharmacy",
        description: "Find pharmacies and manage your prescriptions.",
        icon: Pill
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("div", { className: "inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" }), /* @__PURE__ */ React.createElement("p", { className: "mt-4 text-muted-foreground" }, "Loading pharmacies..."))));
  }
  if (error) {
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      PageHeader,
      {
        title: "E-Pharmacy",
        description: "Find pharmacies and manage your prescriptions.",
        icon: Pill
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("p", { className: "text-red-500" }, error))));
  }
  return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
    PageHeader,
    {
      title: "E-Pharmacy",
      description: "Find pharmacies and manage your prescriptions.",
      icon: Pill
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, pharmacies.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "No pharmacies available at the moment.")) : /* @__PURE__ */ React.createElement("div", { className: "grid md:grid-cols-2 lg:grid-cols-3 gap-6" }, pharmacies.map((pharmacy) => /* @__PURE__ */ React.createElement("div", { key: pharmacy._id, className: "medical-card p-6 flex flex-col" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between mb-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-secondary p-3 rounded-xl" }, /* @__PURE__ */ React.createElement(Pill, { className: "w-6 h-6 text-primary" })), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 text-sm font-semibold" }, /* @__PURE__ */ React.createElement(StarRating, { value: pharmacy.rating?.average || 0, size: 14 }), /* @__PURE__ */ React.createElement("span", null, pharmacy.rating?.average ? Number(pharmacy.rating.average).toFixed(1) : "New"))), /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-xl mb-1" }, pharmacy.pharmacyName || "Unknown Pharmacy"), /* @__PURE__ */ React.createElement("p", { className: "text-primary font-medium text-sm mb-4" }, pharmacy.licenseNumber || "License not available"), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 mb-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm" }, /* @__PURE__ */ React.createElement(MapPin, { className: "w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, formatAddress(pharmacy.address))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm" }, /* @__PURE__ */ React.createElement(Clock, { className: "w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, formatHours(pharmacy.operatingHours))), pharmacy.deliveryAvailable && /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm text-green-600" }, /* @__PURE__ */ React.createElement(Truck, { className: "w-4 h-4" }), /* @__PURE__ */ React.createElement("span", null, "Delivery Available"))), /* @__PURE__ */ React.createElement("div", { className: "mt-auto" }, /* @__PURE__ */ React.createElement(Button, { onClick: () => setLocation(`/vendor-marketplace/${pharmacy._id}/pharmacy`), className: "w-full btn-primary-gradient rounded-xl" }, /* @__PURE__ */ React.createElement(RefreshCcw, { className: "w-4 h-4 mr-2" }), " View Products & Order")))))));
}
export {
  Pharmacy as default
};
