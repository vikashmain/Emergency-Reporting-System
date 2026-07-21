const express = require("express");
const router = express.Router();
const officerController = require("../controllers/officerController");
const { deleteOfficer } = require("../controllers/officerController"); 

router.delete("/delete/:id", deleteOfficer);
router.get("/test", (req, res) => {
  res.send("👮 Officer routes are working correctly!");
});

router.patch("/duty", officerController.updateDutyStatus);

router.get("/:id", officerController.getOfficerStatus);


router.delete("/delete/:id", officerController.deleteOfficer);
module.exports = router;
