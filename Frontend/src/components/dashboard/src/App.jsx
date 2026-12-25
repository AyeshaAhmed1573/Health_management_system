import Dashboard from "@/imports/pasted_text/mock-data.jsx";

const currentUser = { id: "admin1", name: "Admin User 1", role: "admin" };

export default function App() {
  return <Dashboard currentUser={currentUser} />;
}
