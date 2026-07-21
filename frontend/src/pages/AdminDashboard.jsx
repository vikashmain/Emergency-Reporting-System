import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");

  const [officers, setOfficers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [newOfficerName, setNewOfficerName] = useState("");
  const [newOfficerEmail, setNewOfficerEmail] = useState("");
  const [newOfficerStatus, setNewOfficerStatus] = useState("off_duty");
  const [newOfficerId, setNewOfficerId] = useState("");

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (!role || role !== "admin") {
      navigate("/login");
    } else {
      fetchData();
    }
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");

      const [officerRes, incidentRes] = await Promise.all([
        fetch("http://localhost:5000/api/admin/officers", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:5000/api/admin/incidents", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!officerRes.ok || !incidentRes.ok)
        throw new Error("Failed to fetch admin data");

      const officersData = await officerRes.json();
      const incidentsData = await incidentRes.json();
      setOfficers(officersData);
      setIncidents(incidentsData);
    } catch (err) {
      setError("Failed to load backend administration data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddOfficer = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/admin/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newOfficerName,
          email: newOfficerEmail,
          id: newOfficerId,
          status: newOfficerStatus,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to add officer");
        return;
      }

      setMessage("Officer entry recorded successfully.");
      fetchData();

      setNewOfficerName("");
      setNewOfficerEmail("");
      setNewOfficerId("");
      setNewOfficerStatus("off_duty");

      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (err) {
      console.error("Error adding officer:", err);
      setError("Failed to establish server handshake.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleDeleteIncident = async (id) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/incidents/delete/${id}`,
        {
          method: "DELETE",
        },
      );

      if (!res.ok) {
        const errData = await res.json();
        alert(`Delete aborted: ${errData.message}`);
        return;
      }

      fetchData();
      alert(`Incident #${id} deleted successfully.`);
    } catch (err) {
      console.error("Error deleting incident:", err);
      alert("Error processing resource deletion.");
    }
  };

  const onDutyCount = officers.filter((o) => o.status === "on_duty").length;
  const pendingIncidents = incidents.filter(
    (i) => i.status !== "resolved",
  ).length;

  const handleDeleteOfficer = async (id) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/officer/delete/${id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        const errData = await res.json();
        alert(
          `Delete aborted: ${errData.error || errData.message || "Unknown error"}`,
        );
        return;
      }

      fetchData();
      alert(`✅ Officer deleted successfully.`);
    } catch (err) {
      console.error("Error deleting officer:", err);
      alert("Error processing resource deletion.");
    }
  };

  return (
    <div className="flex h-screen bg-[#111827] text-gray-100 font-sans tracking-tight antialiased overflow-hidden">
      <aside className="w-64 bg-[#1f2937]/50 border-r border-gray-800 flex flex-col justify-between z-10">
        <div>
          <div className="px-6 py-5 border-b border-gray-800 flex items-center space-x-3">
            <div className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <h1 className="text-sm font-bold uppercase tracking-widest text-gray-200">
              Control Center
            </h1>
          </div>

          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-all ${
                activeTab === "dashboard"
                  ? "bg-indigo-600 text-white font-semibold"
                  : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200"
              }`}
            >
              📊 System Overview
            </button>

            <button
              onClick={() => setActiveTab("officers")}
              className={`w-full flex items-center px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-all ${
                activeTab === "officers"
                  ? "bg-indigo-600 text-white font-semibold"
                  : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200"
              }`}
            >
              👮 Personnel Roster ({officers.length})
            </button>

            <button
              onClick={() => setActiveTab("incidents")}
              className={`w-full flex items-center px-4 py-2.5 text-xs font-mono uppercase tracking-wider rounded-lg transition-all ${
                activeTab === "incidents"
                  ? "bg-indigo-600 text-white font-semibold"
                  : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200"
              }`}
            >
              📋 Incident Log ({incidents.length})
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className="w-full bg-transparent border border-gray-700/60 text-gray-400 hover:text-white hover:border-red-500/50 hover:bg-red-500/10 text-xs uppercase tracking-widest font-semibold py-2 rounded-md transition-all duration-200"
          >
            End Session
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-[#1f2937]/20 border-b border-gray-800/60 px-8 py-4 flex items-center justify-between">
          <div className="text-xs font-mono text-gray-400 uppercase tracking-wider">
            Active Node Node ID:{" "}
            <span className="text-indigo-400">Admin_Terminal_01</span>
          </div>
          <div className="flex space-x-6 text-xs font-mono text-gray-400">
            <div>
              DEPLOYED:{" "}
              <span className="text-emerald-400 font-bold">{onDutyCount}</span>
            </div>
            <div>
              PENDING EVENT:{" "}
              <span className="text-amber-400 font-bold">
                {pendingIncidents}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 space-y-6">
          {(loading || error || message) && (
            <div className="font-mono text-xs tracking-wide">
              {loading && (
                <div className="bg-indigo-950/40 border border-indigo-800/50 p-3 text-indigo-400 rounded-md">
                  Syncing secure channels...
                </div>
              )}
              {error && (
                <div className="bg-red-950/40 border border-red-800/50 p-3 text-red-400 rounded-md">
                  ERR: {error}
                </div>
              )}
              {message && (
                <div className="bg-emerald-950/40 border border-emerald-800/50 p-3 text-emerald-400 rounded-md">
                  LOG: {message}
                </div>
              )}
            </div>
          )}

          {activeTab === "dashboard" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="bg-[#1f2937]/40 border border-gray-800 rounded-xl p-6 shadow-xl backdrop-blur-sm md:col-span-2">
                <div className="border-b border-gray-800 pb-3 mb-5">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                    Add new Officer
                  </h2>
                </div>
                <form onSubmit={handleAddOfficer} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={newOfficerName}
                        onChange={(e) => setNewOfficerName(e.target.value)}
                        className="w-full bg-[#111827] border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-indigo-500 transition"
                        placeholder="Officer name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={newOfficerEmail}
                        onChange={(e) => setNewOfficerEmail(e.target.value)}
                        className="w-full bg-[#111827] border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-indigo-500 transition"
                        placeholder="email@domain.com"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1">
                        Identifier(password)
                      </label>
                      <input
                        type="text"
                        value={newOfficerId}
                        onChange={(e) => setNewOfficerId(e.target.value)}
                        className="w-full bg-[#111827] border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:border-indigo-500 transition"
                        placeholder="ID-NUMBER"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1">
                        Status
                      </label>
                      <select
                        value={newOfficerStatus}
                        onChange={(e) => setNewOfficerStatus(e.target.value)}
                        className="w-full bg-[#111827] border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 outline-none focus:border-indigo-500 transition"
                      >
                        <option value="off_duty">OFF_DUTY</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg transition"
                    >
                      Add Officer
                    </button>
                  </div>
                </form>
              </section>

              <div className="p-6 bg-gradient-to-br from-indigo-950/20 to-gray-900 border border-gray-800 rounded-xl flex flex-col justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
                  Total Active Force Mapping
                </span>
                <span className="text-4xl font-extrabold tracking-tight text-white mt-4">
                  {officers.length} Registered Nodes
                </span>
              </div>
              <div className="p-6 bg-gradient-to-br from-amber-950/20 to-gray-900 border border-gray-800 rounded-xl flex flex-col justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-gray-400">
                  Incidents
                </span>
                <span className="text-4xl font-extrabold tracking-tight text-white mt-4">
                  {incidents.length} Reported Flags
                </span>
              </div>
            </div>
          )}

          {activeTab === "officers" && (
            <section className="bg-[#1f2937]/40 border border-gray-800 rounded-xl shadow-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-800 bg-[#1f2937]/60">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  Officer List
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-800">
                  <thead className="bg-[#111827]/40 font-mono text-xs uppercase text-gray-400 tracking-wider">
                    <tr>
                      <th className="py-3.5 px-6 text-left">Name</th>
                      <th className="py-3.5 px-6 text-left">Network ID</th>
                      <th className="py-3.5 px-6 text-left">ID</th>
                      <th className="py-3.5 px-6 text-left">Status Flag</th>
                      <th className="py-3.5 px-6 text-center">
                        Delete Officer
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60 text-sm text-gray-300">
                    {officers.map((officer) => {
                      const dbId = officer._id || officer.user_id || officer.id;
                      return (
                        <tr
                          key={dbId || Math.random().toString()}
                          className="hover:bg-gray-800/20 transition-colors"
                        >
                          <td className="py-3.5 px-6 font-medium text-gray-200">
                            {officer.name}
                          </td>
                          <td className="py-3.5 px-6 text-gray-400 font-mono text-xs">
                            {officer.email}
                          </td>
                          <td className="py-3.5 px-6 font-mono text-xs">
                            {officer.id || "N/A"}
                          </td>
                          <td className="py-3.5 px-6">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono ${
                                officer.status === "on_duty"
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-gray-800 text-gray-500 border border-gray-700"
                              }`}
                            >
                              {officer.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-center">
                            <button
                              onClick={() => handleDeleteOfficer(dbId)}
                              className={`text-xs font-semibold px-3 py-1 rounded-md transition duration-150 border ${
                                officer.status === "on_duty"
                                  ? "bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500 hover:text-white"
                                  : "bg-indigo-500/10 text-indigo-400 border-indigo-500/30 hover:bg-indigo-500 hover:text-white"
                              }`}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "incidents" && (
            <section className="bg-[#1f2937]/40 border border-gray-800 rounded-xl shadow-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-800 bg-[#1f2937]/60">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                  Incident Logs & Routing
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-800">
                  <thead className="bg-[#111827]/40 font-mono text-xs uppercase text-gray-400 tracking-wider">
                    <tr>
                      <th className="py-3.5 px-6 text-left">Classification</th>
                      <th className="py-3.5 px-6 text-left">
                        Description Synopsis
                      </th>
                      <th className="py-3.5 px-6 text-left">Status Matrix</th>
                      <th className="py-3.5 px-6 text-left">
                        Assigned Officer
                      </th>
                      <th className="py-3.5 px-6 text-left">Delete</th>
                      <th className="py-3.5 px-6 text-left">Reported By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60 text-sm text-gray-300">
                    {incidents.map((incident) => {
                      const incId = incident._id || incident.id;
                      return (
                        <tr
                          key={incId || Math.random().toString()}
                          className="hover:bg-gray-800/20 transition-colors"
                        >
                          <td className="py-3.5 px-6 font-mono font-semibold text-indigo-400 text-xs">
                            {incident.type}
                          </td>
                          <td className="py-3.5 px-6 text-gray-300 max-w-xs truncate">
                            {incident.description}
                          </td>
                          <td className="py-3.5 px-6">
                            <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-gray-800 text-gray-400 border border-gray-700">
                              {incident.status}
                            </span>
                          </td>

                          <td className="py-3.5 px-6 font-medium text-gray-200">
                            {incident.officer_name ? (
                              incident.officer_name
                            ) : (
                              <span className="text-gray-500 italic">
                                Not Assigned
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-6">
                            <button
                              onClick={() => handleDeleteIncident(incident.id)}
                              className="text-xs font-bold px-3 py-1.5 rounded-lg transition duration-150 bg-red-600/20 text-red-400 border border-red-600/30 hover:bg-red-600 hover:text-white"
                            >
                              Delete
                            </button>
                          </td>

                          {incident.reported_by && incident.reported_by.name ? (
                            <td className="py-3.5 px-6 font-medium text-gray-200">
                              {incident.reported_by.name}
                            </td>
                          ) : (
                            <td className="py-3.5 px-6 font-medium text-gray-400 italic">
                              Anonymous
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
