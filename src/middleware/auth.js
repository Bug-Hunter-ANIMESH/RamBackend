import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {
  const auth = req.headers["authorization"];
  if (!auth) return res.status(401).json({ error: "No token provided" });

  const token = auth.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Invalid token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded should contain { id: userId, ... }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token verification failed" });
  }
}

export default function authenticate(req, res, next) {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized - No Token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Store logged-in user's ID & username
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid Token" });
  }
}
