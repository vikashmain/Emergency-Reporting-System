import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AdminDashboard from "./pages/AdminDashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import ReportIncident from "./pages/ReportIncident";
import Home from "./pages/Home";
import Navbar from "./components/Navbar";
import OfficerLogin from "./pages/OfficerLogin";
export default function App() {
  const [role, setRole] = useState(localStorage.getItem("role"));

  useEffect(() => {
    const handleStorageChange = () => {
      setRole(localStorage.getItem("role"));
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <Router>
      {role && <Navbar setRole={setRole} />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/Officer-login" element={<OfficerLogin />} />
        <Route path="/login" element={<LoginPage setRole={setRole} />} />
        <Route path="/signup" element={<SignupPage />} />

        <Route
          path="/admin-dashboard"
          element={role === "admin" ? <AdminDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/officer-dashboard"
          element={role === "officer" ? <OfficerDashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/report-incident"
          element={role === "citizen" ? <ReportIncident /> : <Navigate to="/login" />}
        />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}
