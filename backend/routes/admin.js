const express = require("express");
const router = express.Router();
const {
  getAllOfficers,
  updateOfficerStatus,
  getAllIncidents,
  assignOfficer,
  addOfficer
} = require("../controllers/adminController");

router.get("/test", (req, res) => {
  res.json({ message: "✅ Admin route is working fine!" });
});

router.get("/officers", getAllOfficers);

router.patch("/officers/:id/status", updateOfficerStatus);

router.get("/incidents", getAllIncidents);

router.post("/assign", assignOfficer);

router.post("/add", addOfficer);

module.exports = router;
