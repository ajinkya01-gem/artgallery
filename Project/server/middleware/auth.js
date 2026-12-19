const crypto = require("crypto");

const JWT_SECRET = process.env.JWT_SECRET || "dev-jwt-secret-change-in-production";

if (!process.env.JWT_SECRET) {
  console.warn("Warning: JWT_SECRET is not set. Using insecure development fallback.");
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str) {
  const pad = 4 - (str.length % 4 || 4);
  const normalized = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(pad % 4);
  return Buffer.from(normalized, "base64").toString("utf8");
}

function signToken(user, expiresInSeconds = 7 * 24 * 60 * 60) {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({
      _id: user._id.toString(),
      role: user.role,
      isAdmin: Boolean(user.isAdmin),
      iat: now,
      exp: now + expiresInSeconds,
    })
  );
  const data = `${header}.${payload}`;
  const sig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  const parts = String(token).split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed token");
  }
  const [header, payload, sig] = parts;
  const data = `${header}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(data)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    throw new Error("Invalid signature");
  }

  const decoded = JSON.parse(base64UrlDecode(payload));
  if (decoded.exp && Math.floor(Date.now() / 1000) > decoded.exp) {
    throw new Error("Token expired");
  }
  return decoded;
}

function extractToken(req) {
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

function sanitizeUser(user) {
  if (!user) return null;
  const obj = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete obj.password;
  delete obj.__v;
  return obj;
}

module.exports = {
  JWT_SECRET,
  signToken,
  verifyToken,
  requireAuth,
  sanitizeUser,
};
