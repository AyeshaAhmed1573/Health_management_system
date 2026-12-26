// src/pages/Doctors.jsx
import { PageHeader } from "@/components/ui/PageHeader";
import { UserCircle, Calendar, X, Phone, Mail, Clock, Stethoscope, GraduationCap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { doctorService } from "@/services/apiService";
import BookAppointmentDialog from "@/components/appointments/BookAppointmentDialog";
import ReviewsSection from "@/components/reviews/ReviewsSection";
import StarRating from "@/components/reviews/StarRating";
var API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/api\/?$/, "");
var FALLBACK_PHOTO = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80";
var photoUrl = (u) => u ? u.startsWith("data:") || u.startsWith("http") ? u : `${API_ORIGIN}${u}` : FALLBACK_PHOTO;
function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await doctorService.getAllDoctors({ verificationStatus: "verified" });
        setDoctors(data.doctors || []);
        setLoading(false);
      } catch (err) {
        setError("Failed to load doctors. Please try again later.");
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);
  if (loading) {
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      PageHeader,
      {
        title: "Doctors Directory",
        description: "Find and book appointments with top-rated medical specialists in our network.",
        icon: UserCircle
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("div", { className: "inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" }), /* @__PURE__ */ React.createElement("p", { className: "mt-4 text-muted-foreground" }, "Loading doctors..."))));
  }
  if (error) {
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
      PageHeader,
      {
        title: "Doctors Directory",
        description: "Find and book appointments with top-rated medical specialists in our network.",
        icon: UserCircle
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("p", { className: "text-red-500" }, error))));
  }
  return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(
    PageHeader,
    {
      title: "Doctors Directory",
      description: "Find and book appointments with top-rated medical specialists in our network.",
      icon: UserCircle
    }
  ), /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20" }, doctors.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-20" }, /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "No doctors available at the moment.")) : /* @__PURE__ */ React.createElement("div", { className: "grid md:grid-cols-2 lg:grid-cols-4 gap-6" }, doctors.map((doc) => /* @__PURE__ */ React.createElement(
    "div",
    {
      key: doc._id,
      className: "medical-card overflow-hidden group flex flex-col cursor-pointer hover:shadow-xl transition-shadow",
      onClick: () => setSelectedDoctor(doc)
    },
    /* @__PURE__ */ React.createElement("div", { className: "h-48 overflow-hidden relative bg-secondary" }, /* @__PURE__ */ React.createElement(
      "img",
      {
        src: photoUrl(doc.profileImageUrl),
        alt: doc.userId?.name || "Doctor",
        className: "w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "absolute top-3 right-3 bg-card/90 backdrop-blur text-sm font-semibold px-2 py-1 rounded-lg flex items-center gap-1" }, /* @__PURE__ */ React.createElement(StarRating, { value: doc.rating?.average || 0, size: 13 }), /* @__PURE__ */ React.createElement("span", null, doc.rating?.average ? Number(doc.rating.average).toFixed(1) : "New"))),
    /* @__PURE__ */ React.createElement("div", { className: "p-5 flex flex-col flex-grow" }, /* @__PURE__ */ React.createElement("h3", { className: "font-bold text-lg mb-1" }, doc.userId?.name || "Unknown Doctor"), /* @__PURE__ */ React.createElement("p", { className: "text-primary font-medium text-sm mb-4" }, doc.specialization || "General Practice"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 text-sm text-muted-foreground mb-6" }, /* @__PURE__ */ React.createElement(UserCircle, { className: "w-4 h-4" }), " ", doc.experienceYears || 0, " years experience"), /* @__PURE__ */ React.createElement(Button, { className: "w-full mt-auto bg-secondary text-primary hover:bg-primary hover:text-white rounded-xl" }, /* @__PURE__ */ React.createElement(Calendar, { className: "w-4 h-4 mr-2" }), " View Details"))
  )))), selectedDoctor && /* @__PURE__ */ React.createElement(
    "div",
    {
      className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4",
      onClick: () => setSelectedDoctor(null)
    },
    /* @__PURE__ */ React.createElement(
      "div",
      {
        className: "bg-card rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto",
        onClick: (e) => e.stopPropagation()
      },
      /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "h-48 overflow-hidden bg-secondary" }, /* @__PURE__ */ React.createElement(
        "img",
        {
          src: photoUrl(selectedDoctor.profileImageUrl),
          alt: selectedDoctor.userId?.name || "Doctor",
          className: "w-full h-full object-cover object-top"
        }
      )), /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => setSelectedDoctor(null),
          className: "absolute top-4 right-4 bg-card/90 backdrop-blur p-2 rounded-full hover:bg-card transition-colors"
        },
        /* @__PURE__ */ React.createElement(X, { className: "w-5 h-5" })
      )),
      /* @__PURE__ */ React.createElement("div", { className: "p-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-start justify-between mb-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h2", { className: "text-2xl font-bold mb-1" }, selectedDoctor.userId?.name || "Unknown Doctor"), /* @__PURE__ */ React.createElement("p", { className: "text-primary font-medium" }, selectedDoctor.specialization || "General Practice")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-1.5 bg-yellow-50 px-3 py-1.5 rounded-lg" }, /* @__PURE__ */ React.createElement(StarRating, { value: selectedDoctor.rating?.average || 0, size: 14 }), /* @__PURE__ */ React.createElement("span", { className: "font-semibold" }, selectedDoctor.rating?.average ? Number(selectedDoctor.rating.average).toFixed(1) : "New"))), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 gap-4 mb-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 p-3 bg-secondary rounded-xl" }, /* @__PURE__ */ React.createElement(Stethoscope, { className: "w-5 h-5 text-primary" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, "Experience"), /* @__PURE__ */ React.createElement("p", { className: "font-semibold" }, selectedDoctor.experienceYears || 0, " years"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3 p-3 bg-secondary rounded-xl" }, /* @__PURE__ */ React.createElement(GraduationCap, { className: "w-5 h-5 text-primary" }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, "Qualification"), /* @__PURE__ */ React.createElement("p", { className: "font-semibold" }, selectedDoctor.qualification || "Not specified")))), /* @__PURE__ */ React.createElement("div", { className: "space-y-4 mb-6" }, selectedDoctor.hospital && (selectedDoctor.hospital.name || selectedDoctor.hospital.address) && /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-secondary rounded-xl" }, /* @__PURE__ */ React.createElement("h4", { className: "font-semibold text-sm mb-2 flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Building2, { className: "w-4 h-4 text-primary" }), "Hospital"), /* @__PURE__ */ React.createElement("div", { className: "space-y-1 text-sm" }, selectedDoctor.hospital.name && /* @__PURE__ */ React.createElement("p", { className: "font-medium" }, selectedDoctor.hospital.name), selectedDoctor.hospital.address && /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, selectedDoctor.hospital.address), (selectedDoctor.hospital.city || selectedDoctor.hospital.phone) && /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, selectedDoctor.hospital.city && selectedDoctor.hospital.city, selectedDoctor.hospital.city && selectedDoctor.hospital.phone && " \u2022 ", selectedDoctor.hospital.phone && selectedDoctor.hospital.phone), selectedDoctor.hospital.workingHours && /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Clock, { className: "w-3 h-3" }), selectedDoctor.hospital.workingHours), selectedDoctor.hospital.consultationFee && /* @__PURE__ */ React.createElement("p", { className: "text-primary font-semibold" }, "Fee: PKR ", selectedDoctor.hospital.consultationFee))), selectedDoctor.clinic && (selectedDoctor.clinic.name || selectedDoctor.clinic.address) && /* @__PURE__ */ React.createElement("div", { className: "p-3 bg-secondary rounded-xl" }, /* @__PURE__ */ React.createElement("h4", { className: "font-semibold text-sm mb-2 flex items-center gap-2" }, /* @__PURE__ */ React.createElement(Building2, { className: "w-4 h-4 text-primary" }), "Clinic"), /* @__PURE__ */ React.createElement("div", { className: "space-y-1 text-sm" }, selectedDoctor.clinic.name && /* @__PURE__ */ React.createElement("p", { className: "font-medium" }, selectedDoctor.clinic.name), selectedDoctor.clinic.address && /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, selectedDoctor.clinic.address), (selectedDoctor.clinic.city || selectedDoctor.clinic.phone) && /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, selectedDoctor.clinic.city && selectedDoctor.clinic.city, selectedDoctor.clinic.city && selectedDoctor.clinic.phone && " \u2022 ", selectedDoctor.clinic.phone && selectedDoctor.clinic.phone), selectedDoctor.clinic.workingHours && /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground flex items-center gap-1" }, /* @__PURE__ */ React.createElement(Clock, { className: "w-3 h-3" }), selectedDoctor.clinic.workingHours), selectedDoctor.clinic.consultationFee && /* @__PURE__ */ React.createElement("p", { className: "text-primary font-semibold" }, "Fee: PKR ", selectedDoctor.clinic.consultationFee))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(Phone, { className: "w-5 h-5 text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-sm" }, selectedDoctor.userId?.phone || "Not available")), /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(Mail, { className: "w-5 h-5 text-muted-foreground" }), /* @__PURE__ */ React.createElement("span", { className: "text-sm" }, selectedDoctor.userId?.email || "Not available"))), /* @__PURE__ */ React.createElement("div", { className: "border-t pt-4" }, /* @__PURE__ */ React.createElement("h3", { className: "font-semibold mb-2" }, "About"), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mb-4" }, "Dr. ", selectedDoctor.userId?.name, " is a qualified ", selectedDoctor.specialization || "medical professional", "with ", selectedDoctor.experienceYears || 0, " years of experience. They are committed to providing high-quality healthcare services to patients.")), /* @__PURE__ */ React.createElement(ReviewsSection, { targetType: "doctor", targetId: selectedDoctor._id }), /* @__PURE__ */ React.createElement("div", { className: "flex gap-3 mt-6" }, /* @__PURE__ */ React.createElement(Button, { onClick: () => {
        setBookingDoctor(selectedDoctor);
        setSelectedDoctor(null);
      }, className: "flex-1 bg-primary text-white hover:bg-primary/90 rounded-xl" }, /* @__PURE__ */ React.createElement(Calendar, { className: "w-4 h-4 mr-2" }), " Book Appointment")))
    )
  ), bookingDoctor && /* @__PURE__ */ React.createElement(BookAppointmentDialog, { doctor: bookingDoctor, onClose: () => setBookingDoctor(null) }));
}
export {
  Doctors as default
};
