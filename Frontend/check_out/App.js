// src/App.jsx
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Signup from "@/pages/Signup";
import NotFound from "@/pages/not-found";
import Layout from "@/components/layout/Layout";
import Home from "@/pages/Home";
import Doctors from "@/pages/Doctors";
import Lab from "@/pages/Lab";
import Pharmacy from "@/pages/Pharmacy";
import AIModule from "@/pages/AIModule";
import Profiles from "@/pages/Profiles";
import ChatCenter from "@/pages/ChatCenter";
import AIChat from "@/pages/AIChat";
import SymptomsChecker from "@/pages/SymptomsChecker";
import FirstAidGuidance from "@/pages/FirstAidGuidance";
import BMICalculator from "@/pages/BMICalculator";
import BloodPressure from "@/pages/BloodPressure";
import BloodSugar from "@/pages/BloodSugar";
import Reports from "@/pages/Reports";
import MedicalReportsPage from "@/pages/MedicalReportsPage";
import CompareAnalyzeView from "@/pages/CompareAnalyzeView";
import DoctorSignupPage from "@/pages/DoctorSignupPage";
import LaboratorySignupPage from "@/pages/LaboratorySignupPage";
import PharmacySignupPage from "@/pages/PharmacySignupPage";
import { AuthProvider, useAuth } from "@/lib/authContext";
import AdminLogin from "@/pages/AdminLogin";
import DoctorLogin from "@/pages/DoctorLogin";
import PatientLogin from "@/pages/PatientLogin";
import LaboratoryLogin from "@/pages/LaboratoryLogin";
import PharmacyLogin from "@/pages/PharmacyLogin";
import VendorSignup from "@/pages/VendorSignup";
import VendorLogin from "@/pages/VendorLogin";
import VendorDashboard from "@/pages/VendorDashboard";
import ProductManagement from "@/pages/ProductManagement";
import Marketplace from "@/pages/Marketplace";
import VendorMarketplace from "@/pages/VendorMarketplace";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import MyOrders from "@/pages/MyOrders";
import AdminSignup from "@/pages/AdminSignup";
import Dashboard from "@/pages/Dashboard";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Appointments from "@/pages/Appointments";
import DoctorAppointments from "@/pages/DoctorAppointments";
import Prescriptions from "@/pages/Prescriptions";
import Payments from "@/pages/Payments";
import Security from "@/pages/Security";
import VendorOrders from "@/pages/VendorOrders";
import PaymentReturn from "@/pages/PaymentReturn";
function Router() {
  const { user } = useAuth();
  return /* @__PURE__ */ React.createElement(Layout, null, /* @__PURE__ */ React.createElement(Switch, null, /* @__PURE__ */ React.createElement(Route, { path: "/", component: Home }), /* @__PURE__ */ React.createElement(Route, { path: "/doctors", component: Doctors }), /* @__PURE__ */ React.createElement(Route, { path: "/lab", component: Lab }), /* @__PURE__ */ React.createElement(Route, { path: "/pharmacy", component: Pharmacy }), /* @__PURE__ */ React.createElement(Route, { path: "/ai", component: AIModule }), /* @__PURE__ */ React.createElement(Route, { path: "/profiles", component: Profiles }), /* @__PURE__ */ React.createElement(Route, { path: "/chat-center", component: ChatCenter }), /* @__PURE__ */ React.createElement(Route, { path: "/ai-chat", component: AIChat }), /* @__PURE__ */ React.createElement(Route, { path: "/symptoms", component: SymptomsChecker }), /* @__PURE__ */ React.createElement(Route, { path: "/firstaid", component: FirstAidGuidance }), /* @__PURE__ */ React.createElement(Route, { path: "/bmi", component: BMICalculator }), /* @__PURE__ */ React.createElement(Route, { path: "/blood-pressure", component: BloodPressure }), /* @__PURE__ */ React.createElement(Route, { path: "/blood-sugar", component: BloodSugar }), /* @__PURE__ */ React.createElement(Route, { path: "/reports", component: Reports }), /* @__PURE__ */ React.createElement(Route, { path: "/medical-reports", component: MedicalReportsPage }), /* @__PURE__ */ React.createElement(Route, { path: "/reports/folder/:testType", component: Reports }), /* @__PURE__ */ React.createElement(Route, { path: "/reports/compare/:testType", component: CompareAnalyzeView }), /* @__PURE__ */ React.createElement(Route, { path: "/report", component: Reports }), /* @__PURE__ */ React.createElement(Route, { path: "/doctor-signup", component: DoctorSignupPage }), /* @__PURE__ */ React.createElement(Route, { path: "/laboratory-signup", component: LaboratorySignupPage }), /* @__PURE__ */ React.createElement(Route, { path: "/pharmacy-signup", component: PharmacySignupPage }), /* @__PURE__ */ React.createElement(Route, { path: "/signup", component: Signup }), /* @__PURE__ */ React.createElement(Route, { path: "/vendor-signup", component: VendorSignup }), /* @__PURE__ */ React.createElement(Route, { path: "/vendor-login", component: VendorLogin }), /* @__PURE__ */ React.createElement(Route, { path: "/vendor/dashboard" }, () => user ? user.role === "vendor_owner" || user.role === "vendor_staff" ? /* @__PURE__ */ React.createElement(VendorDashboard, null) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(VendorLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/vendor/products" }, () => user ? user.role === "vendor_owner" || user.role === "vendor_staff" ? /* @__PURE__ */ React.createElement(ProductManagement, null) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(VendorLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/marketplace", component: Marketplace }), /* @__PURE__ */ React.createElement(Route, { path: "/vendor-marketplace/:vendorId/:vendorType", component: VendorMarketplace }), /* @__PURE__ */ React.createElement(Route, { path: "/cart", component: Cart }), /* @__PURE__ */ React.createElement(Route, { path: "/checkout", component: Checkout }), /* @__PURE__ */ React.createElement(Route, { path: "/my-orders", component: MyOrders }), /* @__PURE__ */ React.createElement(Route, { path: "/payment/return", component: PaymentReturn }), /* @__PURE__ */ React.createElement(Route, { path: "/pharmacy/orders" }, () => user ? user.role === "pharmacy" ? /* @__PURE__ */ React.createElement(VendorOrders, { kind: "pharmacy" }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(PharmacyLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/lab/orders" }, () => user ? user.role === "laboratory" ? /* @__PURE__ */ React.createElement(VendorOrders, { kind: "laboratory" }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(LaboratoryLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/forgot-password", component: ForgotPassword }), /* @__PURE__ */ React.createElement(Route, { path: "/reset-password", component: ResetPassword }), /* @__PURE__ */ React.createElement(Route, { path: "/security" }, () => user ? /* @__PURE__ */ React.createElement(Security, null) : /* @__PURE__ */ React.createElement(PatientLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/appointments" }, () => user ? user.role === "patient" ? /* @__PURE__ */ React.createElement(Appointments, null) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(PatientLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/doctor/appointments" }, () => user ? user.role === "doctor" ? /* @__PURE__ */ React.createElement(DoctorAppointments, null) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(DoctorLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/prescriptions" }, () => user ? ["patient", "pharmacy"].includes(user.role) ? /* @__PURE__ */ React.createElement(Prescriptions, null) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(PatientLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/payments" }, () => user ? user.role === "patient" ? /* @__PURE__ */ React.createElement(Payments, null) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(PatientLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/admin-signup", component: AdminSignup }), /* @__PURE__ */ React.createElement(Route, { path: "/admin-login", component: AdminLogin }), /* @__PURE__ */ React.createElement(Route, { path: "/doctor-login", component: DoctorLogin }), /* @__PURE__ */ React.createElement(Route, { path: "/patient-login", component: PatientLogin }), /* @__PURE__ */ React.createElement(Route, { path: "/lab-login", component: LaboratoryLogin }), /* @__PURE__ */ React.createElement(Route, { path: "/pharmacy-login", component: PharmacyLogin }), /* @__PURE__ */ React.createElement(Route, { path: "/admin/dashboard" }, () => user ? user.role === "admin" ? /* @__PURE__ */ React.createElement(Dashboard, { currentUser: user }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(AdminLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/patient/dashboard" }, () => user ? user.role === "patient" ? /* @__PURE__ */ React.createElement(Dashboard, { currentUser: user }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(PatientLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/doctor/dashboard" }, () => user ? user.role === "doctor" ? /* @__PURE__ */ React.createElement(Dashboard, { currentUser: user }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(DoctorLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/lab/dashboard" }, () => user ? user.role === "laboratory" ? /* @__PURE__ */ React.createElement(Dashboard, { currentUser: user }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(LaboratoryLogin, null)), /* @__PURE__ */ React.createElement(Route, { path: "/pharmacy/dashboard" }, () => user ? user.role === "pharmacy" ? /* @__PURE__ */ React.createElement(Dashboard, { currentUser: user }) : /* @__PURE__ */ React.createElement(NotFound, null) : /* @__PURE__ */ React.createElement(PharmacyLogin, null)), /* @__PURE__ */ React.createElement(Route, { component: NotFound })));
}
function App() {
  return /* @__PURE__ */ React.createElement(QueryClientProvider, { client: queryClient }, /* @__PURE__ */ React.createElement(AuthProvider, null, /* @__PURE__ */ React.createElement(TooltipProvider, null, /* @__PURE__ */ React.createElement(Toaster, null), /* @__PURE__ */ React.createElement(Router, null))));
}
var App_default = App;
export {
  App_default as default
};
