require("dotenv").config();

const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const configured = Boolean(
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
);

const supabase = configured
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

const scoreLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many score submissions. Try again shortly." }
});

function requireDatabase(req, res, next) {
  if (!supabase) {
    return res.status(503).json({
      error: "Database is not configured yet. Follow SETUP.md."
    });
  }
  next();
}

async function getUserFromRequest(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, databaseConfigured: configured });
});

app.get("/api/scores", requireDatabase, async (req, res) => {
  const { data, error } = await supabase
    .from("scores")
    .select("id, display_name, score, mode, created_at")
    .order("score", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(10);

  if (error) return res.status(500).json({ error: "Could not load leaderboard." });
  res.json({ scores: data || [] });
});

app.post("/api/scores", requireDatabase, scoreLimiter, async (req, res) => {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ error: "Please sign in before submitting a score." });

  const score = Number(req.body.score);
  const mode = String(req.body.mode || "");
  const anonymous = Boolean(req.body.anonymous);
  const allowedModes = ["easy", "normal", "hard", "impossible"];

  if (!Number.isSafeInteger(score) || score < 0 || score > 1000000) {
    return res.status(400).json({ error: "Invalid score." });
  }
  if (!allowedModes.includes(mode)) {
    return res.status(400).json({ error: "Invalid game mode." });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, username")
    .eq("id", user.id)
    .maybeSingle();

  const isAdmin = profile?.role === "admin";
  const displayName = anonymous || isAdmin
    ? "Anonymous"
    : String(profile?.username || user.email?.split("@")[0] || "Player").slice(0, 16);

  const { error } = await supabase.from("scores").insert({
    user_id: user.id,
    display_name: displayName,
    score,
    mode
  });

  if (error) return res.status(500).json({ error: "Could not save score." });
  res.json({ ok: true });
});

// Express 5 requires a named wildcard parameter for this fallback route.
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log("ASDGA is running on http://localhost:" + port);
  if (!configured) console.log("Supabase is not configured yet. See SETUP.md.");
});
