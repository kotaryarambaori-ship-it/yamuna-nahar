require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = process.env.DATA_DIR || path.join(__dirname, "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "yamuna-nahar.sqlite"));
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    image_url TEXT NOT NULL,
    caption TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "Yamuna Nahar website" }));
app.get("/api/updates", (_req, res) => {
  res.json(db.prepare("SELECT id,title,body,created_at FROM updates ORDER BY id DESC LIMIT 30").all());
});
app.get("/api/gallery", (_req, res) => {
  res.json(db.prepare("SELECT id,title,image_url,caption,created_at FROM gallery ORDER BY id DESC LIMIT 60").all());
});
app.post("/api/messages", (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 80);
  const message = String(req.body.message || "").trim().slice(0, 2000);
  if (!name || !message) return res.status(400).json({ error: "Name and message are required." });
  const result = db.prepare("INSERT INTO messages(name,message) VALUES(?,?)").run(name, message);
  res.status(201).json({ ok: true, id: result.lastInsertRowid });
});
function adminOnly(req, res, next) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return res.status(503).json({ error: "Admin is not configured. Set ADMIN_PASSWORD in environment variables." });
  if (req.get("x-admin-password") !== expected) return res.status(401).json({ error: "Incorrect admin password." });
  next();
}
app.get("/api/admin/messages", adminOnly, (_req, res) => {
  res.json(db.prepare("SELECT id,name,message,created_at FROM messages ORDER BY id DESC LIMIT 100").all());
});
app.post("/api/admin/updates", adminOnly, (req, res) => {
  const title = String(req.body.title || "").trim().slice(0, 140);
  const body = String(req.body.body || "").trim().slice(0, 3000);
  if (!title || !body) return res.status(400).json({ error: "Title and details are required." });
  const result = db.prepare("INSERT INTO updates(title,body) VALUES(?,?)").run(title, body);
  res.status(201).json({ ok: true, id: result.lastInsertRowid });
});
app.post("/api/admin/gallery", adminOnly, (req, res) => {
  const title = String(req.body.title || "").trim().slice(0, 140);
  const image_url = String(req.body.image_url || "").trim().slice(0, 1000);
  const caption = String(req.body.caption || "").trim().slice(0, 500);
  if (!title || !/^https:\/\//i.test(image_url)) return res.status(400).json({ error: "Title and a valid HTTPS image URL are required." });
  const result = db.prepare("INSERT INTO gallery(title,image_url,caption) VALUES(?,?,?)").run(title, image_url, caption);
  res.status(201).json({ ok: true, id: result.lastInsertRowid });
});
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`Yamuna Nahar site listening on ${PORT}`));