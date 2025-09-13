import jwt from "jsonwebtoken";

// const JWT_SECRET = process.env.JWT_SECRET;
// if (!JWT_SECRET) {
//   console.error("❌ JWT_SECRET is undefined! Check your .env and dotenv.config()");
// }

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

 try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      clockTolerance: 60 // Add this line
    });
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};