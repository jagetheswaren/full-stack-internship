import jwt from "jsonwebtoken";

const cookieName = "student_session";

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
}

export function setAuthCookie(res, user) {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    secret,
    { expiresIn: "1d" },
  );
  res.cookie(cookieName, token, { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(cookieName, cookieOptions());
}

export function requireAuth(req, res, next) {
  const token = req.cookies[cookieName];
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || Buffer.byteLength(secret) < 32) {
      throw new Error("JWT_SECRET must be configured with at least 32 characters.");
    }
    req.user = jwt.verify(token, secret);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session" });
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ message: "You do not have permission to do that" });
    }
    next();
  };
}
