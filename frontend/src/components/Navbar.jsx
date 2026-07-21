import React from "react";
import { useNavigate } from "react-router-dom";

export default function Navbar({ setRole }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  
  const handleLogout = () => {
    localStorage.clear();
    setRole(null);
    navigate("/login");
  };
  
  if (!user) return null;

  return (
    <nav className="bg-blue-600 text-white shadow-lg py-3 px-6 flex justify-between items-center">
      <div
        className="text-lg font-semibold cursor-pointer"
        onClick={() => {
          if (user.role === "admin") navigate("/admin-dashboard");
          else if (user.role === "officer") navigate("/officer-dashboard");
          else navigate("/report-incident");
        }}
      >
        🚓 Police Tracker
      </div>

      <div className="flex items-center space-x-6">
        {user.role === "admin" && (
          <button onClick={() => navigate("/admin-dashboard")} className="hover:text-gray-200">
            Admin Dashboard
          </button>
        )}
        {user.role === "officer" && (
          <button onClick={() => navigate("/officer-dashboard")} className="hover:text-gray-200">
            Officer Dashboard
          </button>
        )}
        {user.role === "citizen" && (
          <button onClick={() => navigate("/report-incident")} className="hover:text-gray-200">
            Report Incident
          </button>
        )}
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-4 py-1 rounded-lg text-white font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
