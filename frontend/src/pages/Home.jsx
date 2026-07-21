import React from "react";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between font-sans selection:bg-blue-100">
      <div className="bg-slate-900 text-slate-300 text-[11px] font-medium tracking-wide py-1 px-6 border-b border-slate-800 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <span>🇮🇳</span>
          <span className="uppercase font-semibold text-slate-400">
            Government Law Enforcement Network
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-slate-400">
          <span>Emergency Support: 112 / 100</span>
          <span>•</span>
          <span>Secure Portal Layer</span>
        </div>
      </div>

      <nav className="border-b-2 border-amber-600/30 bg-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate("/")}
          >
            <div className="w-12 h-12 bg-blue-900 rounded-lg flex items-center justify-center border-2 border-amber-500 shadow-inner">
              <span className="text-2xl filter drop-shadow">🛡️</span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-blue-950 uppercase leading-none">
                POLICE <span className="text-amber-600">TRACKER</span>
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mt-0.5">
                Incident Response & Control System
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="px-5 py-2.5 text-sm font-bold text-blue-900 border-2 border-blue-900/20 hover:border-blue-900 hover:bg-slate-50 rounded transition duration-150 uppercase tracking-wider"
            >
              Portal Login
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="px-5 py-2.5 text-sm font-bold bg-blue-900 hover:bg-blue-950 text-white rounded shadow-md border-b-4 border-blue-950 transition transform active:translate-y-0.5 uppercase tracking-wider"
            >
              Citizen Registration
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center justify-center px-6 py-16 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider mb-8 shadow-sm">
          ⚠️ Official Platform for Emergency Dispatch Coordination
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-blue-950 tracking-tight max-w-4xl leading-tight uppercase mb-6">
          Automated Emergency Incident <br />
          <span className="text-amber-600 bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text">
            Mapping & Spatial Dispatch
          </span>
        </h1>

        <p className="text-slate-600 text-base sm:text-lg max-w-3xl mb-12 font-medium leading-relaxed">
          Integrated structural framework connecting local citizens directly to
          active operational personnel. Submit digital incident reports embedded
          with validated geographic parameters for instant autonomous fleet
          routing.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto border-y border-slate-200 py-6 px-4 bg-white shadow-sm rounded-lg">
          <button
            onClick={() => navigate("/signup")}
            className="w-full sm:w-auto px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded shadow-lg transition uppercase tracking-wider text-sm border-b-4 border-amber-800"
          >
            🚨 File Digital Incident Report
          </button>
          <button
            onClick={() => navigate("/Officer-login")}
            className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded shadow-lg transition uppercase tracking-wider text-sm border-b-4 border-slate-950"
          >
            🚓 On-Duty Responder Access
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full mt-20 text-left">
          <div className="p-6 bg-white border-t-4 border-amber-600 rounded shadow-md flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-amber-50 text-amber-700 flex items-center justify-center text-xl font-bold rounded mb-4 border border-amber-200">
                📣
              </div>
              <h3 className="text-md font-extrabold text-blue-950 uppercase tracking-wide mb-2">
                Public Citizenry Layer
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Log live public security alerts. The portal dynamically captures
                native browser positioning data or extracts precise coordinate
                configurations automatically through photo EXIF data.
              </p>
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest">
              MODULE // PUBLIC-01
            </span>
          </div>

          <div className="p-6 bg-white border-t-4 border-blue-900 rounded shadow-md flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-blue-50 text-blue-900 flex items-center justify-center text-xl font-bold rounded mb-4 border border-blue-200">
                🚔
              </div>
              <h3 className="text-md font-extrabold text-blue-950 uppercase tracking-wide mb-2">
                Operational Personnel
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Secure interface optimized for active responders. Manage unit
                availability markers, monitor real-time spatial task
                assignments, and pull navigational routes instantly.
              </p>
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest">
              MODULE // FLEET-02
            </span>
          </div>

          <div className="p-6 bg-white border-t-4 border-slate-800 rounded shadow-md flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-slate-100 text-slate-800 flex items-center justify-center text-xl font-bold rounded mb-4 border border-slate-300">
                🏢
              </div>
              <h3 className="text-md font-extrabold text-blue-950 uppercase tracking-wide mb-2">
                Command Administration
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                Full analytical ecosystem visibility. Oversee general server
                task distribution metrics, modify resource statuses manually,
                and manage foundational administrative seeding variables.
              </p>
            </div>
            <span className="text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest">
              MODULE // COMMAND-03
            </span>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-slate-900 text-slate-400 text-center py-6 px-4 text-xs font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>
            &copy; {new Date().getFullYear()} National Security Information
            Infrastructure. All Rights Reserved.
          </span>
        </div>
      </footer>
    </div>
  );
}
