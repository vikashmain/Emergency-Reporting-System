import React, { useState, useEffect } from "react";
import EXIF from "exif-js"; 

function ReportIncident() {
  const [formData, setFormData] = useState({
    type: "",
    description: "",
    latitude: "",
    longitude: "",
    photo: null,
  });

  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gpsStatus, setGpsStatus] = useState(""); 
  
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [myReports, setMyReports] = useState([]);
  const [userInfo, setUserInfo] = useState({ name: "User", email: "Not Available", role: "Reporter", id: null });

useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      const storedRole = localStorage.getItem("role");

      if (token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const decodedToken = JSON.parse(jsonPayload);
        const userId = decodedToken.id || decodedToken._id;

        setUserInfo({
          name: decodedToken.name || "User",
          email: decodedToken.email || "Not Available",
          role: storedRole ? storedRole.toUpperCase() : (decodedToken.role ? decodedToken.role.toUpperCase() : "CITIZEN"),
          id: userId || null
        });
        
        if (userId) {
          fetchMyReports(userId);
        }
      }
    } catch (err) {
      console.error("Error decoding token for user session:", err);
    }
  }, []);

  const fetchMyReports = async (userId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/incidents/my-reports/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setMyReports(data);
      }
    } catch (err) {
      console.error("Error fetching my reports:", err);
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    setFormData({ ...formData, photo: file });
    setGpsStatus("⏳ Extracting GPS info from photo...");

    if (!file) return;

    EXIF.getData(file, function () {
      const lat = EXIF.getTag(this, "GPSLatitude");
      const lon = EXIF.getTag(this, "GPSLongitude");
      const latRef = EXIF.getTag(this, "GPSLatitudeRef");
      const lonRef = EXIF.getTag(this, "GPSLongitudeRef");

      if (lat && lon) {
        const convertToDecimal = (gpsData, ref) => {
          const [deg, min, sec] = gpsData;
          let decimal = deg + min / 60 + sec / 3600;
          return ref === "S" || ref === "W" ? decimal * -1 : decimal;
        };

        const latitude = convertToDecimal(lat, latRef);
        const longitude = convertToDecimal(lon, lonRef);

        setFormData((prev) => ({ ...prev, latitude, longitude }));
        setGpsStatus("✅ Location extracted from photo metadata!");
      } else {
        setGpsStatus("⚠️ Couldn't detect location from photo. Allow browser location or enter manually.");
      }
    });
  };

  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({ ...prev, latitude, longitude }));
        alert(`📍 Location detected:\nLatitude: ${latitude}\nLongitude: ${longitude}`);
      },
      (error) => {
        alert("❌ Unable to retrieve location. Please allow location access.");
      }
    );
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponse(null);

    const data = new FormData();
    for (const key in formData) data.append(key, formData[key]);
    
    let currentUserId = userInfo.id;
    if (!currentUserId) {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          currentUserId = JSON.parse(jsonPayload).id;
        } catch (err) {
          console.error("Failed to parse token ID:", err);
        }
      }
    }

    if (!isAnonymous && currentUserId) {
      data.append("reported_by", currentUserId);
    }
    
    data.append("is_anonymous", isAnonymous);

    try {
      const res = await fetch("http://localhost:5000/api/incidents/report", {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      setResponse(json);
      
      if (!isAnonymous && currentUserId) {
        fetchMyReports(currentUserId);
      }
    } catch (err) {
      setResponse({ error: "Server error. Try again." });
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-4 md:p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-5xl flex flex-col md:flex-row gap-6 items-stretch">
        
        <div className="w-full md:w-1/3 bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 text-xl font-bold">
              {userInfo.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 leading-tight">{userInfo.name}</h3>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100 mt-1 inline-block">
                {userInfo.role}
              </span>
            </div>
          </div>
          <hr className="border-gray-100 my-4" />
          <div className="space-y-4 flex-1">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Email Address</label>
              <p className="text-sm font-medium text-gray-700 mt-0.5 break-all">{userInfo.email}</p>
            </div>
          </div>
          <div className="mt-8 bg-gray-50 rounded-2xl p-4 border border-gray-100">
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
              🔒 Security Note: Incident reports are automatically geo-tagged and flagged in real-time.
            </p>
          </div>
        </div>

        <div className="w-full md:w-2/3 flex flex-col gap-6">
          
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6 flex items-center gap-2">
              <span>🚨</span> Report an Incident
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Incident Type</label>
                <input
                  type="text"
                  name="type"
                  placeholder="e.g. Fire, Accident, Robbery"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  placeholder="Provide precise details about the emergency scene..."
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium"
                  rows="3"
                  required
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Scene Capture (Photo)</label>
                <div className="flex flex-col gap-2">
                  <input
                    type="file"
                    name="photo"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all cursor-pointer"
                  />
                  {gpsStatus && (
                    <div className="p-3 rounded-xl text-xs font-semibold border bg-gray-50 text-gray-600 border-gray-100">{gpsStatus}</div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={getLocation}
                className="w-full bg-green-500 hover:bg-green-600 active:scale-[0.98] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 text-sm"
              >
                📍 Live Browser GPS Capture
              </button>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Latitude</label>
                  <input type="number" step="any" name="latitude" value={formData.latitude} onChange={handleChange} className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none font-mono" required />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Longitude</label>
                  <input type="number" step="any" name="longitude" value={formData.longitude} onChange={handleChange} className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none font-mono" required />
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-900 rounded-2xl border border-gray-800">
                <input 
                  type="checkbox" 
                  id="anonymous"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="w-5 h-5 accent-blue-500 cursor-pointer" 
                />
                <label htmlFor="anonymous" className="text-sm font-bold text-gray-200 cursor-pointer select-none">
                  Submit Anonymously (Hide my identity from responders)
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md ${loading ? "opacity-75 cursor-not-allowed" : ""}`}
              >
                {loading ? "⏳ Dispatching Incident..." : "🚀 Submit Emergency Report"}
              </button>
            </form>

            {response && response.assignedOfficer && (
              <div className="mt-6 p-6 bg-green-50 border border-green-200 rounded-2xl shadow-sm">
                <h3 className="text-sm font-bold text-green-800 uppercase tracking-widest mb-4 flex items-center gap-2">
                  ✅ Incident Successfully Assigned
                </h3>
                
                <div className="bg-white p-4 rounded-xl border border-green-100 shadow-inner">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-lg">
                      {response.assignedOfficer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{response.assignedOfficer.name}</p>
                      <p className="text-xs text-gray-500">ID: {response.assignedOfficer.id}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase">Email</p>
                      <p className="text-gray-700 font-medium">{response.assignedOfficer.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase">Status</p>
                      <span className="inline-block bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold uppercase">
                        {response.assignedOfficer.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                
                </div>
              </div>
            )}

            {response && !response.assignedOfficer && !response.error && (
              <div className="mt-6 p-5 bg-amber-50 border border-amber-200 rounded-2xl shadow-sm text-amber-900">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-1">
                  🚨 Incident Logged (Pending Dispatch)
                </h3>
                <p className="text-xs font-medium">{response.message}</p>
              </div>
            )}

            {response && response.error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium">
                ❌ Fatal: {response.error}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-extrabold text-gray-900 mb-4 flex items-center gap-2">
              📋 My Active Reports
            </h2>
            
            {myReports.length === 0 ? (
              <p className="text-sm text-gray-500 italic">You have no incident history.</p>
            ) : (
              <div className="space-y-3">
                {myReports.map((report) => (
                  <div key={report._id} className="p-4 border border-gray-100 rounded-xl bg-gray-50 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-bold text-gray-800 uppercase">{report.type}</p>
                      <p className="text-xs text-gray-500 mt-1 truncate max-w-[250px]">{report.description}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{new Date(report.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                        report.status === "Resolved" ? "bg-green-100 text-green-700 border-green-200" :
                        report.status === "In Progress" ? "bg-amber-100 text-amber-700 border-amber-200" :
                        report.status === "Assigned" ? "bg-blue-100 text-blue-700 border-blue-200" :
                        "bg-gray-200 text-gray-700 border-gray-300"
                      }`}>
                        {report.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default ReportIncident;