const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const connectDB = require("./db");

const seedAdmin = async () => {
  await connectDB();

  try {
    const adminExists = await User.findOne({ role: "admin" });

    if (adminExists) {
      console.log("ℹ️ Admin account already exists. Skipping seeding.");
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash("pass123!", 10);

    const masterAdmin = new User({
      name: "System Administrator",
      email: "admin@gmail.com",
      password: hashedPassword,
      role: "admin",
    });

    await masterAdmin.save();
    console.log("🚀 Master Admin successfully seeded to the database!");
    console.log("📧 Email: admin@gmail.com");
    console.log("🔑 Password: pass123");
    
    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding admin:", err);
    process.exit(1);
  }
};

seedAdmin();