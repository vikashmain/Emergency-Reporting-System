const express = require("express");
const router = express.Router();
const incidentController = require("../controllers/incidentController");
const Incident = require("../models/Incident");
router.post("/report", incidentController.reportIncident);

router.get("/", incidentController.getAllIncidents);

router.patch("/:id/status", incidentController.updateIncidentStatus);

router.get("/assigned/:officerId", incidentController.getAssignedIncident);

router.post("/auto-assign/:incidentId", incidentController.autoAssignOfficer);

router.delete("/delete/:id", incidentController.deleteIncident);
module.exports = router;


const { getUserReports } = require("../controllers/incidentController");


router.get("/my-reports/:userId", async (req, res) => {
  try {
    const reports = await Incident.find({ reported_by: req.params.userId }).sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    console.error("Error fetching user reports:", err);
    res.status(500).json({ error: "Server error fetching user reports" });
  }
});