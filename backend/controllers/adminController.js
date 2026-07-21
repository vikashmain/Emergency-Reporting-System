const Officer = require("../models/Officer");
const Incident = require("../models/Incident");


const User = require("../models/User");
const bcrypt = require("bcryptjs"); 


const addOfficer = async (req, res) => { 
  const { name, email, id, status } = req.body;

  if (!name || !email || !id || !status) {
    return res.status(400).json({ message: "Please fill all required fields" });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log("⚠️ User already exists:", email);
      return res.status(400).json({ message: "Officer email already exists in system" });
    }
    const hashedPassword = await bcrypt.hash(id, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: "officer" 
    });
    const savedUser = await newUser.save();

    const newOfficer = new Officer({
      user_id: savedUser._id, 
      name,
      email,
      id, 
      status,
    });
    await newOfficer.save();

    console.log("✅ Officer provisioned:", newOfficer.email);

    res.json({
      message: `Officer added successfully`,
      officer: {
        id: newOfficer._id,
        name: newOfficer.name,
        email: newOfficer.email,
        status: newOfficer.status,
      },
    });
  } catch (err) {
    console.error("❌ Error adding officer:", err.message);
    res.status(500).json({ message: "Server error while adding officer" });
  }
};



const getAllOfficers = async (req, res) => {
  try {

    const officers = await Officer.find({}, "id user_id name status latitude longitude email");
    const formattedOfficers = officers.map(o => ({
      user_id: o.user_id,
      id: o.id, 
      name: o.name,
      email: o.email, 
      status: o.status,
      latitude: o.latitude,
      longitude: o.longitude
    }));
    res.json(formattedOfficers);
  } catch (err) {
    console.error("Error fetching officers:", err);
    res.status(500).json({ error: "Failed to fetch officers" });
  }
};

const updateOfficerStatus = async (req, res) => {
  const { id } = req.params; 
  const { status } = req.body;

  if (!["on_duty", "off_duty"].includes(status)) {
    return res.status(400).json({ error: "Invalid status value" });
  }
if (!id || id === "undefined") {
    return res.status(400).json({ message: "Invalid or missing Officer Identifier." });
  }
  try {
    const officer = await Officer.findOneAndUpdate(
      { user_id: id },
      { status },
      { new: true }
    );

    if (!officer) {
      return res.status(404).json({ message: "Officer not found" });
    }

    res.json({
      message: `Officer status updated to '${status}'`,
      officer: {
        id: officer.user_id,
        name: officer.name,
        status: officer.status,
      },
    });
  } catch (err) {
    console.error("Error updating officer status:", err);
    res.status(500).json({ error: "Failed to update officer status" });
  }
};


const getAllIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find({})
      .populate('assigned_officer_id')
      .populate('reported_by', 'name email')
      .sort({ createdAt: -1 });

    const updatedIncidents = incidents.map((inc) => ({
      id: inc._id,
      type: inc.type,
      photo_url: inc.photo_url,
      description: inc.description,
      latitude: inc.latitude,
      longitude: inc.longitude,
      status: inc.status,
      reported_by: inc.reported_by ? { name: inc.reported_by.name, email: inc.reported_by.email } : null,
      is_anonymous: inc.is_anonymous,
      officer_name: inc.assigned_officer_id ? inc.assigned_officer_id.name : null,
      direction_url: `https://www.google.com/maps/dir/?api=1&destination=${inc.latitude},${inc.longitude}`,
    }));

    res.json(updatedIncidents);
  } catch (err) {
    console.error("❌ Error fetching incidents:", err);
    res.status(500).json({ error: "Server error while fetching incidents." });
  }
};

const assignOfficer = async (req, res) => {
  const { incidentId, officerId } = req.body;

  try {
    const incident = await Incident.findById(incidentId);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const officer = await Officer.findOne({ user_id: officerId });
    if (!officer) {
      return res.status(404).json({ message: "Officer not found" });
    }
    if(officer.status == 'off_duty') {
      return res.status(400).json({ message: "Officer is not on-duty" });
    }

    incident.assigned_officer_id = officer._id;
    incident.status = 'Assigned';
    incident.assigned_at = new Date();
    await incident.save();

    officer.current_incident_id = incident._id;
    await officer.save();

    res.json({ message: `Incident assigned to officer ${officer.name}` });
  } catch (err) {
    console.error("Error assigning officer:", err);
    res.status(500).json({ error: "Failed to assign officer" });
  }
};

module.exports = {
  getAllOfficers,
  updateOfficerStatus,
  getAllIncidents,
  assignOfficer,
  addOfficer
};