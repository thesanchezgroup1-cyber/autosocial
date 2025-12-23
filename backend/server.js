import express from "express";
import cors from "cors";
import Database from "better-sqlite3";
import multer from "multer";
import fs from "fs";
import axios from "axios";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
app.use("/uploads", express.static("uploads"));

const db = new Database("buffer_clone.db");

/* =========================
   TABLES
========================= */
db.exec(`
  CREATE TABLE IF NOT EXISTS channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    platform TEXT NOT NULL,
    external_id TEXT UNIQUE,
    access_token TEXT,
    status TEXT DEFAULT 'connected',
    last_checked DATETIME,
    last_error TEXT
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    status TEXT DEFAULT 'draft',
    scheduled_for DATETIME,
    media TEXT,
    channel_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

/* =========================
   SAFE MIGRATIONS (for older DBs)
========================= */
const safeAlter = (sql) => {
  try { db.prepare(sql).run(); } catch {}
};

safeAlter("ALTER TABLE channels ADD COLUMN status TEXT DEFAULT 'connected'");
safeAlter("ALTER TABLE channels ADD COLUMN last_checked DATETIME");
safeAlter("ALTER TABLE channels ADD COLUMN last_error TEXT");

/* =========================
   FACEBOOK OAUTH (connect Pages)
========================= */
app.get("/auth/facebook", (_, res) => {
  if (!process.env.FACEBOOK_APP_ID || !process.env.FACEBOOK_REDIRECT_URI) {
    return res.status(500).send("Facebook env missing");
  }

  // Listing pages is fine pre-review. Publishing needs review later.
  const scope = "pages_show_list";

  const url =
    "https://www.facebook.com/v19.0/dialog/oauth" +
    `?client_id=${process.env.FACEBOOK_APP_ID}` +
    `&redirect_uri=${encodeURIComponent(process.env.FACEBOOK_REDIRECT_URI)}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&response_type=code` +
    `&state=${encodeURIComponent("buffer_clone_fb")}`;

  res.redirect(url);
});

app.get("/auth/facebook/callback", async (req, res) => {
  try {
    const code = req.query.code;
    if (!code) return res.status(400).send("Missing code");

    // Exchange code for USER access token
    const tokenRes = await axios.get(
      "https://graph.facebook.com/v19.0/oauth/access_token",
      {
        params: {
          client_id: process.env.FACEBOOK_APP_ID,
          client_secret: process.env.FACEBOOK_APP_SECRET,
          redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
          code,
        },
      }
    );

    const userToken = tokenRes.data.access_token;

    // Fetch Pages user manages (returns page access tokens)
    const pagesRes = await axios.get(
      "https://graph.facebook.com/v19.0/me/accounts",
      { params: { access_token: userToken } }
    );

    const pages = pagesRes.data?.data || [];

    for (const page of pages) {
      db.prepare(`
        INSERT OR REPLACE INTO channels
        (name, platform, external_id, access_token, status, last_checked, last_error)
        VALUES (?, 'facebook', ?, ?, 'connected', datetime('now'), NULL)
      `).run(page.name, page.id, page.access_token);
    }

    res.redirect("http://localhost:5173/?facebook=connected");
  } catch (err) {
    console.error("FACEBOOK ERROR:", err?.response?.data || err);
    res.status(500).send("Facebook connection failed");
  }
});

/* =========================
   CHANNELS API
========================= */
app.get("/api/channels", (_, res) => {
  const channels = db.prepare(`
    SELECT id, name, platform, status, last_checked, last_error
    FROM channels
    ORDER BY id DESC
  `).all();

  res.json(channels);
});

app.delete("/api/channels/:id", (req, res) => {
  db.prepare("DELETE FROM channels WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

/**
 * ✅ Step 3: VERIFY connection (token still valid)
 * Calls Graph API for the Page using stored Page access token.
 */
app.post("/api/channels/:id/verify", async (req, res) => {
  const id = req.params.id;

  const channel = db.prepare(
    "SELECT * FROM channels WHERE id = ?"
  ).get(id);

  if (!channel) return res.status(404).json({ error: "Channel not found" });

  try {
    if (!channel.access_token || !channel.external_id) {
      throw new Error("Missing access_token or external_id");
    }

    // Minimal check: read the page itself with its page token
    await axios.get(
      `https://graph.facebook.com/v19.0/${channel.external_id}`,
      {
        params: {
          fields: "id,name",
          access_token: channel.access_token,
        },
      }
    );

    db.prepare(`
      UPDATE channels
      SET status = 'connected', last_checked = datetime('now'), last_error = NULL
      WHERE id = ?
    `).run(id);

    return res.json({ ok: true, status: "connected" });
  } catch (err) {
    const fbErr = err?.response?.data?.error;
    const msg = fbErr?.message || err?.message || "verify_failed";

    // token errors commonly come as OAuthException code 190
    db.prepare(`
      UPDATE channels
      SET status = 'error', last_checked = datetime('now'), last_error = ?
      WHERE id = ?
    `).run(msg, id);

    return res.status(200).json({ ok: false, status: "error", error: msg });
  }
});

/* =========================
   POSTS API
========================= */
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (_, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${unique}-${file.originalname}`);
  },
});
const upload = multer({ storage });

app.get("/api/posts", (_, res) => {
  const posts = db.prepare(`
    SELECT posts.*, channels.name AS channel_name, channels.platform
    FROM posts
    LEFT JOIN channels ON posts.channel_id = channels.id
    ORDER BY posts.created_at DESC
  `).all();

  res.json(posts);
});

app.post("/api/posts", upload.array("media", 5), (req, res) => {
  const { content, status = "draft", scheduled_for, channel_id } = req.body;

  if (!content || !channel_id) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const media = req.files
    ? JSON.stringify(req.files.map((f) => `/uploads/${f.filename}`))
    : null;

  db.prepare(`
    INSERT INTO posts (content, status, scheduled_for, media, channel_id)
    VALUES (?, ?, ?, ?, ?)
  `).run(content, status, scheduled_for, media, channel_id);

  res.json({ success: true });
});

app.delete("/api/posts/:id", (req, res) => {
  db.prepare("DELETE FROM posts WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

/**
 * ✅ “Attempt Publish” endpoint (Meta-safe)
 * For now we block Facebook publishing until Meta approves permissions like pages_manage_posts. :contentReference[oaicite:1]{index=1}
 */
app.post("/api/posts/:id/publish", (req, res) => {
  const postId = req.params.id;

  const post = db.prepare(`
    SELECT posts.*, channels.platform
    FROM posts
    JOIN channels ON posts.channel_id = channels.id
    WHERE posts.id = ?
  `).get(postId);

  if (!post) return res.status(404).json({ error: "Post not found" });

  if (post.platform === "facebook") {
    return res.status(403).json({
      blocked: true,
      reason: "facebook_permissions_pending",
      message:
        "Facebook publishing requires Meta App Review approval (e.g., pages_manage_posts).",
    });
  }

  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
