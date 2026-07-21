const Incident = require("../models/Incident");
const Officer = require("../models/Officer");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

function getDistance(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371; 
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}


exports.reportIncident = [
  upload.single("photo"),
  async (req, res) => {
    console.log("📥 Incoming incident report body:", req.body);

    const { type, description, latitude, longitude, reported_by, is_anonymous } = req.body;
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: "Latitude and longitude are required." });
    }

    try {
      const incident = new Incident({
        type,
        photo_url: photoUrl,
        description,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        status: 'Pending',
        reported_by: reported_by && reported_by !== "null" && reported_by !== "undefined" ? reported_by : null,
        is_anonymous: is_anonymous === 'true' || is_anonymous === true
      });
      await incident.save();

      const activeOfficers = await Officer.find({
        status: 'on_duty',
        latitude: { $ne: null },
        longitude: { $ne: null }
      });

      let nearestOfficer = null;
      let minDistance = Infinity;

      for (const officer of activeOfficers) {
        const dist = getDistance(parseFloat(latitude), parseFloat(longitude), officer.latitude, officer.longitude);
        if (dist < minDistance) {
          minDistance = dist;
          nearestOfficer = officer;
        }
      }

      if (nearestOfficer) {
        incident.assigned_officer_id = nearestOfficer._id;
        incident.status = 'Assigned';
        incident.assigned_at = new Date();
        await incident.save();

        nearestOfficer.current_incident_id = incident._id;
        await nearestOfficer.save();
      }

      const direction_url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

      res.json({
        message: nearestOfficer
          ? `🚓 Incident assigned to Officer ${nearestOfficer.name}`
          : "🚨 Incident reported — no on-duty officer available currently",
        incident: {
          id: incident._id,
          type: incident.type,
          photo_url: incident.photo_url,
          description: incident.description,
          latitude: incident.latitude,
          longitude: incident.longitude,
          status: incident.status,
          assigned_officer_id: nearestOfficer ? nearestOfficer._id : null,
          officer_name: nearestOfficer ? nearestOfficer.name : null,
          direction_url,
        },
        assignedOfficer: nearestOfficer || null,
      });
    } catch (err) {
      console.error("❌ Error in reportIncident:", err);
      res.status(500).json({ error: "Server error while reporting incident." });
    }
  },
];
exports.getAllIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find({}).populate('assigned_officer_id').sort({ createdAt: -1 });

    const updatedIncidents = incidents.map((inc) => ({
      id: inc._id,
      type: inc.type,
      photo_url: inc.photo_url,
      description: inc.description,
      latitude: inc.latitude,
      longitude: inc.longitude,
      status: inc.status,
      officer_name: inc.assigned_officer_id ? inc.assigned_officer_id.name : null,
      direction_url: `https://www.google.com/maps/dir/?api=1&destination=${inc.latitude},${inc.longitude}`,
    }));

    res.json(updatedIncidents);
  } catch (err) {
    console.error("❌ Error fetching incidents:", err);
    res.status(500).json({ error: "Server error while fetching incidents." });
  }
};

exports.getAssignedIncident = async (req, res) => {
  const { officerId } = req.params; 

  try {
    const officer = await Officer.findOne({ $or: [{ _id: officerId }, { user_id: officerId }] });
    if (!officer) {
      return res.json([]);
    }

    const incidents = await Incident.find({
      assigned_officer_id: officer._id,
      status: { $in: ['Assigned', 'In Progress'] }
    }).sort({ assigned_at: -1 });

    const result = incidents.map(incident => {
      const obj = incident.toObject();
      obj.direction_url = `https://www.google.com/maps/dir/?api=1&destination=${incident.latitude},${incident.longitude}`;
      return obj;
    });

    res.json(result);
  } catch (err) {
    console.error("❌ Error fetching assigned incidents:", err);
    res.status(500).json({ error: "Server error fetching assigned incidents." });
  }
};

exports.autoAssignOfficer = async (req, res) => {
  const { incidentId } = req.params;

  try {
    const incident = await Incident.findById(incidentId);
    if (!incident) return res.status(404).json({ error: "Incident not found." });

    const activeOfficers = await Officer.find({
      status: 'on_duty',
      latitude: { $ne: null },
      longitude: { $ne: null }
    });

    let nearestOfficer = null;
    let minDistance = Infinity;

    for (const officer of activeOfficers) {
      const dist = getDistance(incident.latitude, incident.longitude, officer.latitude, officer.longitude);
      if (dist < minDistance) {
        minDistance = dist;
        nearestOfficer = officer;
      }
    }

    if (!nearestOfficer) {
      return res.status(200).json({ message: "🚨 No available officer found." });
    }

    incident.assigned_officer_id = nearestOfficer._id;
    incident.status = 'Assigned';
    incident.assigned_at = new Date();
    await incident.save();

    nearestOfficer.current_incident_id = incident._id;
    await nearestOfficer.save();

    res.json({
      message: `✅ Officer ${nearestOfficer.name} assigned successfully.`,
      officer: nearestOfficer,
      direction_url: `https://www.google.com/maps/dir/?api=1&destination=${incident.latitude},${incident.longitude}`,
    });
  } catch (err) {
    console.error("❌ Error in autoAssignOfficer:", err);
    res.status(500).json({ error: "Server error while assigning officer." });
  }
};


exports.updateIncidentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: "Status is required." });
  }

  try {
    const incident = await Incident.findByIdAndUpdate(
      id,
      { status, updated_at: new Date() },
      { new: true }
    );

    if (!incident) {
      return res.status(404).json({ error: "Incident not found." });
    }

    if (status === 'Resolved' && incident.assigned_officer_id) {
      await Officer.findByIdAndUpdate(
        incident.assigned_officer_id,
        { current_incident_id: null }
      );
    }

    res.json({ message: `✅ Incident #${id} updated to status: ${status}` });
  } catch (err) {
    console.error("❌ Error updating incident status:", err);
    res.status(500).json({ error: "Server error while updating incident status." });
  }
};

exports.deleteIncident = async (req, res) => {
  const { id } = req.params;

  try {
    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) {
      return res.status(404).json({ error: "Incident not found." });
    }

    res.json({ message: `✅ Incident #${id} deleted successfully.` });
  } catch (err) {
    console.error("❌ Error deleting incident:", err);
    res.status(500).json({ error: "Server error while deleting incident." });
  }
};
