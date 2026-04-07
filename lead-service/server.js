const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 8090;

// ===== MIDDLEWARE =====
app.use(helmet());
app.use(express.json());

const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

// Rate limit: 5 lead submissions per IP per 15 minutes
const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: "Too many submissions. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ===== DATABASE =====
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "snapzera_leads",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "password",
});

// Initialize table on startup
async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS early_access_leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        role VARCHAR(50) NOT NULL CHECK (role IN ('photographer', 'client', 'developer')),
        message TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    console.log("[lead-service] Database initialized");
  } finally {
    client.release();
  }
}

// ===== ROUTES =====

// Health check
app.get("/api/leads/health", (_req, res) => {
  res.json({ status: "UP", service: "lead-service" });
});

// Submit a lead
app.post("/api/leads", leadLimiter, async (req, res) => {
  const { name, email, role, message } = req.body;

  // Validate required fields
  if (!name || !email || !role) {
    return res.status(400).json({ error: "name, email, and role are required" });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }

  // Validate role
  const validRoles = ["photographer", "client", "developer"];
  if (!validRoles.includes(role)) {
    return res.status(400).json({ error: "Role must be photographer, client, or developer" });
  }

  // Sanitize inputs
  const sanitizedName = name.trim().slice(0, 255);
  const sanitizedEmail = email.trim().toLowerCase().slice(0, 255);
  const sanitizedMessage = message ? message.trim().slice(0, 1000) : null;

  try {
    await pool.query(
      `INSERT INTO early_access_leads (name, email, role, message) VALUES ($1, $2, $3, $4)`,
      [sanitizedName, sanitizedEmail, role, sanitizedMessage]
    );
    res.status(201).json({ success: true, message: "You're on the early access list!" });
  } catch (err) {
    if (err.code === "23505") {
      // Unique violation (duplicate email)
      return res.status(409).json({ error: "This email is already registered for early access" });
    }
    console.error("[lead-service] Insert error:", err.message);
    res.status(500).json({ error: "Something went wrong. Please try again later." });
  }
});

// Get lead count (public stat)
app.get("/api/leads/count", async (_req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*) FROM early_access_leads");
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (err) {
    console.error("[lead-service] Count error:", err.message);
    res.status(500).json({ error: "Could not fetch count" });
  }
});

// ===== START =====
async function start() {
  try {
    await initDB();
    app.listen(PORT, () => {
      console.log(`[lead-service] Running on port ${PORT}`);
    });
  } catch (err) {
    console.error("[lead-service] Failed to start:", err.message);
    process.exit(1);
  }
}

start();
