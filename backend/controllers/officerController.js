const Officer = require("../models/Officer");

exports.updateDutyStatus = async (req, res) => {
  try {
    const officer_user_id = req.body.officer_id || req.body.id; 
    const { status, latitude, longitude } = req.body;

    if (!officer_user_id) {
      return res.status(400).json({ error: "officer_id (user_id) is required." });
    }

    console.log("🚓 Updating officer duty:", {
      officer_user_id,
      status,
      latitude,
      longitude,
    });

    let updateFields = { updated_at: new Date() };
    if (status) updateFields.status = status;
    if (latitude !== undefined) updateFields.latitude = parseFloat(latitude);
    if (longitude !== undefined) updateFields.longitude = parseFloat(longitude);

    const updatedOfficer = await Officer.findOneAndUpdate(
      { user_id: officer_user_id },
      { $set: updateFields },
      { new: true }
    );

    if (!updatedOfficer) {
      return res.status(404).json({ error: "Officer not found." });
    }

    console.log("✅ Officer status/location updated:", updatedOfficer);

    res.json({
      message: `✅ Duty status updated to "${updatedOfficer.status}" successfully.`,
      officer: updatedOfficer,
    });
  } catch (err) {
    console.error("❌ Error updating duty status:", err);
    res.status(500).json({ error: "Server error while updating duty status." });
  }
};

exports.getOfficerStatus = async (req, res) => {
  try {
    const { id } = req.params; 

    const officer = await Officer.findOne({ user_id: id });

    if (!officer) {
      return res.status(404).json({ error: "Officer not found." });
    }

    res.json(officer);
  } catch (err) {
    console.error("❌ Error fetching officer status:", err);
    res.status(500).json({ error: "Server error while fetching officer status." });
  }
};


exports.deleteOfficer = async (req, res) => {
  const { id } = req.params;

  try {
    const Officer = require("../models/Officer");
    const User = require("../models/User");
    const Incident = require("../models/Incident");

    const officer = await Officer.findOne({ 
      $or: [{ _id: id }, { user_id: id }] 
    });
    
    if (!officer) {
      return res.status(404).json({ error: "Officer not found." });
    }

    await Incident.updateMany(
      { assigned_officer_id: officer._id },
      { 
        $set: { 
          assigned_officer_id: null, 
          status: 'Pending', 
          assigned_at: null 
        } 
      }
    );

    if (officer.user_id) {
      await User.findByIdAndDelete(officer.user_id);
    }

    await Officer.findByIdAndDelete(officer._id);

    res.json({ message: `✅ Officer ${officer.name} deleted and system data sanitized.` });
  } catch (err) {
    console.error("❌ Error deleting officer:", err);
    res.status(500).json({ error: "Server error while deleting officer." });
  }
};