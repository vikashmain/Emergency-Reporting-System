const express = require("express");
const router = express.Router();
const { signup, login, OfficerLogin } = require("../controllers/authController");

router.post("/register", signup);
router.post("/login", login);
router.post("/officer-login", OfficerLogin);

module.exports = router;
