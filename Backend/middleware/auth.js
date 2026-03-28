const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "dev_jwt_secret_change_me";

function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({ message: "Thieu token xac thuc" });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token khong hop le" });
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role || !roles.includes(role)) {
      return res.status(403).json({ message: "Khong du quyen truy cap" });
    }
    next();
  };
}

function authorizeSelfOrRoles(paramKey, ...roles) {
  return (req, res, next) => {
    const role = req.user?.role;
    const userId = req.user?.id;
    const resourceId = req.params[paramKey];

    if (roles.includes(role) || String(userId) === String(resourceId)) {
      return next();
    }

    return res.status(403).json({ message: "Khong du quyen truy cap du lieu nay" });
  };
}

module.exports = {
  JWT_SECRET,
  authenticateToken,
  authorizeRoles,
  authorizeSelfOrRoles
};
