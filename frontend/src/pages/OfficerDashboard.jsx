import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const OfficerDashboard = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("off_duty");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [officerId, setOfficerId] = useState(null);
  const [assignedIncident, setAssignedIncident] = useState(null);
  const [officername, setOfficerName] = useState(null);
  const watchIdRef = useRef(null);

  const [officerCoords, setOfficerCoords] = useState({
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    const role = localStorage.getItem("role");
    const user = JSON.parse(localStorage.getItem("user"));

    if (!role || role !== "officer") {
      navigate("/login");
      return;
    }

    if (user && user.id) {
      setOfficerId(user.id);
      fetchOfficerStatus(user.id);
      fetchAssignedIncident(user.id);
      setOfficerName(user.name);
    }

    const interval = setInterval(() => {
      if (user && user.id) fetchAssignedIncident(user.id);
    }, 10000);

    return () => clearInterval(interval);
  }, [navigate]);

  const fetchOfficerStatus = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/officer/${id}`);
      const data = await res.json();
      setOfficerCoords({ latitude: data.latitude, longitude: data.longitude });
      if (res.ok && data.status) setStatus(data.status);
    } catch (err) {
      console.error("Error fetching officer status:", err);
    }
  };

  const fetchAssignedIncident = async (id) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/incidents/assigned/${id}`,
      );
      if (!res.ok) return;
      const data = await res.json();

      if (data && Array.isArray(data) && data.length > 0) {
        setAssignedIncident(data);
      } else {
        setAssignedIncident(null);
      }
    } catch (err) {
      console.error("Error fetching assigned incident:", err);
    }
  };

  const startTrackingLocation = () => {
    if (!navigator.geolocation) {
      console.error("Geolocation not supported.");
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          await fetch("http://localhost:5000/api/officer/duty", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              officer_id: officerId,
              status: "on_duty",
              latitude,
              longitude,
            }),
          });
        } catch (err) {
          console.error("Error updating location:", err);
        }
      },
      (error) => console.error("Location error:", error),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 5000 },
    );
  };

  const stopTrackingLocation = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  const handleDutyToggle = async () => {
    if (!officerId) {
      setMessage("⚠️ Officer ID not found. Please re-login.");
      return;
    }

    const newStatus = status === "on_duty" ? "off_duty" : "on_duty";
    setLoading(true);
    setMessage("");

    try {
      if (newStatus === "on_duty") {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            const res = await fetch("http://localhost:5000/api/officer/duty", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                officer_id: officerId,
                status: "on_duty",
                latitude,
                longitude,
              }),
            });

            const data = await res.json();
            if (res.ok) {
              setStatus("on_duty");
              setMessage(data.message || "✅ Duty started!");
              setTimeout(() => setMessage(""), 3000);
              startTrackingLocation();
            } else setMessage(data.error || "❌ Failed to start duty");
          },
          () => setMessage("⚠️ Location permission denied."),
        );
      } else {
        stopTrackingLocation();
        const res = await fetch("http://localhost:5000/api/officer/duty", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ officer_id: officerId, status: "off_duty" }),
        });

        const data = await res.json();
        if (res.ok) {
          setStatus("off_duty");
          setAssignedIncident(null);
          setMessage(data.message || "✅ Duty ended!");
          setTimeout(() => setMessage(""), 3000);
        } else setMessage(data.error || "❌ Failed to end duty");
      }
    } catch (err) {
      console.error("Duty toggle error:", err);
      setMessage("⚠️ Server error.");
    } finally {
      setLoading(false);
    }
  };

  const updateIncidentStatus = async (incidentId, newStatus) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/incidents/${incidentId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      if (res.ok) {
        fetchAssignedIncident(officerId);
      } else {
        alert("❌ Failed to update status");
      }
    } catch (err) {
      console.error("Error updating incident:", err);
    }
  };

  const handleLogout = () => {
    stopTrackingLocation();
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-8 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">
            👮 Officer Dashboard
          </h1>
          <h2 className="text-md font-medium text-gray-500 mb-6">
            Welcome,{" "}
            <span className="text-gray-900 font-bold">
              {officername || "Officer"}
            </span>
          </h2>

          <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl mb-6 border border-gray-100">
            <span className="text-gray-600 font-semibold text-sm">
              Current Status
            </span>
            <span
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                status === "on_duty"
                  ? "bg-green-100 text-green-700 border border-green-200"
                  : "bg-red-100 text-red-700 border border-red-200"
              }`}
            >
              {status.replace("_", " ")}
            </span>
          </div>

          <button
            onClick={handleDutyToggle}
            disabled={loading}
            className={`w-full py-3.5 rounded-2xl text-white font-bold text-lg transition-all shadow-md hover:shadow-lg active:scale-95 ${
              status === "on_duty"
                ? "bg-red-500 hover:bg-red-600"
                : "bg-green-500 hover:bg-green-600"
            } ${loading ? "opacity-75 cursor-not-allowed" : ""}`}
          >
            {loading
              ? "⏳ Updating..."
              : status === "on_duty"
                ? "🛑 End Duty"
                : "✅ Start Duty"}
          </button>

          {message && (
            <div className="mt-4 p-3 bg-gray-100 text-gray-800 text-sm font-medium rounded-xl border border-gray-200">
              {message}
            </div>
          )}
        </div>

        {status == "on_duty" &&
          assignedIncident &&
          Array.isArray(assignedIncident) &&
          assignedIncident.length > 0 && (
            <div className="w-full animate-fade-in">
              <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="font-bold text-xl text-gray-800">
                  🚨 Active Incidents
                </h2>
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                  {assignedIncident.length} Assigned
                </span>
              </div>

              <div className="space-y-4">
                {assignedIncident.map((incident) => (
                  <div
                    key={incident._id || incident.id}
                    className="bg-white p-5 shadow-sm rounded-2xl border-l-8 border-blue-600 hover:shadow-md transition-shadow relative overflow-hidden"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="bg-blue-50 text-blue-700 text-xs font-extrabold uppercase px-3 py-1 rounded-lg border border-blue-100">
                        {incident.type}
                      </span>
                    </div>

                    <p className="text-gray-700 text-sm mb-4 leading-relaxed font-medium">
                      {incident.description}
                    </p>

                    <div className="bg-gray-50 rounded-xl p-3 mb-4 border border-gray-100 flex items-center justify-center">
                      <p className="text-gray-500 text-xs font-mono tracking-tight">
                        📍 Lat: {parseFloat(incident.latitude).toFixed(5)} |
                        Lng: {parseFloat(incident.longitude).toFixed(5)}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        window.open(
                          `https://www.google.com/maps/dir/?api=1&origin=${officerCoords.latitude},${officerCoords.longitude}&destination=${incident.latitude},${incident.longitude}`,
                          "_blank",
                        )
                      }
                      className="w-full bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 transition-colors font-semibold flex justify-center items-center gap-2 shadow-sm"
                    >
                      🗺️ Open Route in Maps
                    </button>

                    <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                      <button
                        onClick={() =>
                          updateIncidentStatus(
                            incident._id || incident.id,
                            "In Progress",
                          )
                        }
                        disabled={incident.status === "In Progress"}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors ${
                          incident.status === "In Progress"
                            ? "bg-amber-100 text-amber-400 cursor-not-allowed"
                            : "bg-amber-500 text-white hover:bg-amber-600"
                        }`}
                      >
                        🚧 Mark In Progress
                      </button>

                      <button
                        onClick={() =>
                          updateIncidentStatus(
                            incident._id || incident.id,
                            "Resolved",
                          )
                        }
                        className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors"
                      >
                        ✅ Resolve Incident
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        <div className="mt-10 text-center">
          <button
            onClick={handleLogout}
            className="text-gray-400 hover:text-red-500 text-sm font-medium transition-colors hover:underline underline-offset-4"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;
