const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const authHeader = req.header("Authorization");
  console.log("🪪 Raw Authorization header:", authHeader);

  const token = authHeader?.split(" ")[1];
  console.log("🔹 Extracted token:", token);

  if (!token) {
    console.log("❌ No token found");
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    console.log("🧩 Verifying token with secret:", process.env.JWT_SECRET);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token decoded successfully:", decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("❌ JWT verification failed:", err.message);
    return res.status(401).json({ message: "Token is not valid" });
  }
};
