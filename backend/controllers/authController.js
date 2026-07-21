const User = require("../models/User");
const Officer = require("../models/Officer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.signup = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (role === "admin") {
    role = "citizen"; 
  }

  console.log("📥 Signup Request Body:", req.body);

  try {
    const userExist = await User.findOne({ email });
    if (userExist) {
      console.log("⚠️ User already exists:", email);
      return res.status(400).json({ message: "User already exists" });
    }

    if (!name || !email || !password || !role) {
      console.log("⚠️ Missing field in signup request");
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role:"citizen"
    });
    await user.save();

    console.log("✅ New user created:", user.email, "Role:", user.role);
  

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: "citizen",
      },
    });
  } catch (err) {
    console.error("❌ Signup Error:", err.message);
    res.status(500).json({ message: "Server error during signup" });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  console.log("📥 Login Request Body:", req.body);

  try {
    const user = await User.findOne({ email });
    if (!user) {
      console.log("❌ No user found for:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("❌ Invalid password for:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

const token = jwt.sign(
  { 
    id: user._id, 
    name: user.name,   
    email: user.email, 
    role: user.role 
  },
  process.env.JWT_SECRET,
  { expiresIn: '1d' }
);

    let status = null;
    if (user.role === "officer") {
      const officer = await Officer.findOne({ user_id: user._id });
      if (officer) {
        status = officer.status;
      }
    }

    console.log("✅ Login successful for:", user.email);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status,
      },
    });
  } catch (err) {
    console.error("❌ Login Error:", err.message);
    res.status(500).json({ message: "Server error during login" });
  }
};




exports.OfficerLogin = async (req, res) => {
  const { email, password } = req.body; 
  console.log("📥 Officer Login Request Body:", req.body);

  try {
    const officer = await Officer.findOne({ email });
    if (!officer) {
      console.log("❌ No officer found for:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (officer.id !== password) {
      console.log("❌ Badge ID mismatch:", id);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: officer.user_id, role: "officer" },
      process.env.JWT_SECRET || "default_secret_key",
      { expiresIn: "7h" }
    );

    console.log("✅ Officer login successful for:", officer.email);

    res.json({
      message: "Login successful",
      token,
      user: {
        id: officer.user_id,   
        name: officer.name,
        email: officer.email,
        role: "officer",
        status: officer.status,
      },
    });
  } catch (err) {
    console.error("❌ Officer Login Error:", err.message);
    res.status(500).json({ message: "Server error during officer login" });
  }     
};