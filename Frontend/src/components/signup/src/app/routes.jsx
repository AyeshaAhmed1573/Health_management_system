import { createBrowserRouter } from "react-router";
import { Signup } from "./pages/Signup";
import { PatientProfiles } from "./pages/PatientProfiles";
import { Dashboard } from "./pages/Dashboard";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Signup,
  },
  {
    path: "/patient-profiles",
    Component: PatientProfiles,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
]);
