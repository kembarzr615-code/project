import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { pool } from "./db.js";
import { requireAdmin } from "./auth.js";

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => {
    console.error(e);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  });

const STATUS = ["baru", "diproses", "selesai", "batal"];

// ---------- PUBLIK ----------
app.get("/", (_req, res) => res.json({ status: "ok", message: "API Web UMKM berjalan" }));

app.get("/api/packages", wrap(async (_req, res) => {
  const [pk] = await pool.query("SELECT * FROM packages ORDER BY id");
  const [ft] = await pool.query("SELECT * FROM package_features");
  res.json(pk.map((p) => ({ ...p, features: ft.filter((f) => f.package_id === p.id) })));
}));

app.get("/api/highlights", wrap(async (_req, res) => {
  const [rows] = await pool.query("SELECT * FROM highlights");
  res.json(rows);
}));

app.get("/api/settings", wrap(async (_req, res) => {
  const [rows] = await pool.query("SELECT * FROM settings");
  res.json(rows);
}));

// Form kontak / konsultasi
app.post("/api/inquiries", wrap(async (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !(email || phone) || !message)
    return res.status(400).json({ message: "Nama, kontak, dan pesan wajib diisi" });
  await pool.query(
    "INSERT INTO inquiries (name, email, phone, message) VALUES (?, ?, ?, ?)",
    [name, email || null, phone || null, message]
  );
  res.status(201).json({ message: "Pesan terkirim" });
}));

// Pesan paket
// Token customer memakai secret berbeda dari admin, supaya token customer
// tidak bisa dipakai membuka endpoint admin.
const CUSTOMER_SECRET = `${process.env.JWT_SECRET}:customer`;
const signCustomer = (id) => jwt.sign({ id }, CUSTOMER_SECRET, { expiresIn: "7d" });

function customerIdFrom(req) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    return jwt.verify(token, CUSTOMER_SECRET).id;
  } catch {
    return null;
  }
}

function requireCustomer(req, res, next) {
  const id = customerIdFrom(req);
  if (!id) return res.status(401).json({ message: "Silakan login terlebih dahulu" });
  req.customerId = id;
  next();
}

app.post("/api/orders", wrap(async (req, res) => {
  const { name, email, phone, package_id, business_name, notes } = req.body;
  if (!package_id) return res.status(400).json({ message: "Paket wajib dipilih" });

  const [pk] = await pool.query("SELECT id FROM packages WHERE id = ?", [package_id]);
  if (pk.length === 0) return res.status(400).json({ message: "Paket tidak ditemukan" });

  let customerId = customerIdFrom(req); // login: pesanan otomatis terhubung ke akun
  if (!customerId) {
    if (!name || !(email || phone))
      return res.status(400).json({ message: "Nama dan kontak wajib diisi" });
    const [cust] = await pool.query(
      "INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)",
      [name, email || null, phone || null]
    );
    customerId = cust.insertId;
  }
  await pool.query(
    "INSERT INTO orders (customer_id, package_id, business_name, notes) VALUES (?, ?, ?, ?)",
    [customerId, package_id, business_name || null, notes || null]
  );
  res.status(201).json({ message: "Pesanan terkirim" });
}));

// ---------- AKUN CUSTOMER ----------
app.post("/api/customer/register", wrap(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "Nama, email, dan password wajib diisi" });
  if (password.length < 6)
    return res.status(400).json({ message: "Password minimal 6 karakter" });

  const [rows] = await pool.query("SELECT id, password FROM customers WHERE email = ?", [email]);
  if (rows.some((r) => r.password))
    return res.status(409).json({ message: "Email sudah terdaftar, silakan login" });

  const hash = await bcrypt.hash(password, 10);
  let id;
  if (rows.length) {
    // email pernah dipakai memesan sebagai tamu: aktifkan akunnya
    id = rows[0].id;
    await pool.query(
      "UPDATE customers SET name = ?, phone = COALESCE(?, phone), password = ? WHERE id = ?",
      [name, phone || null, hash, id]
    );
  } else {
    const [r] = await pool.query(
      "INSERT INTO customers (name, email, phone, password) VALUES (?, ?, ?, ?)",
      [name, email, phone || null, hash]
    );
    id = r.insertId;
  }
  res.status(201).json({ token: signCustomer(id), name });
}));

// Login tunggal: cocokkan ke admin (username) dulu, lalu ke customer (email).
// Role menentukan token mana yang dikeluarkan; secret keduanya berbeda.
app.post("/api/login", wrap(async (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password)
    return res.status(400).json({ message: "Email/username dan password wajib diisi" });

  const [admins] = await pool.query("SELECT * FROM admins WHERE username = ? LIMIT 1", [identifier]);
  const admin = admins[0];
  if (admin && (await bcrypt.compare(password, admin.password))) {
    const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: "8h" });
    return res.json({ token, role: "admin", name: admin.username });
  }

  const [custs] = await pool.query(
    "SELECT * FROM customers WHERE email = ? AND password IS NOT NULL LIMIT 1",
    [identifier]
  );
  const c = custs[0];
  if (c && (await bcrypt.compare(password, c.password)))
    return res.json({ token: signCustomer(c.id), role: "customer", name: c.name });

  res.status(401).json({ message: "Email/username atau password salah" });
}));

app.post("/api/customer/login", wrap(async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await pool.query(
    "SELECT * FROM customers WHERE email = ? AND password IS NOT NULL LIMIT 1",
    [email]
  );
  const c = rows[0];
  if (!c || !(await bcrypt.compare(password || "", c.password)))
    return res.status(401).json({ message: "Email atau password salah" });
  res.json({ token: signCustomer(c.id), name: c.name });
}));

app.get("/api/customer/me", requireCustomer, wrap(async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, name, email, phone FROM customers WHERE id = ?",
    [req.customerId]
  );
  if (!rows[0]) return res.status(401).json({ message: "Akun tidak ditemukan" });
  res.json(rows[0]);
}));

app.get("/api/customer/orders", requireCustomer, wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT o.id, o.business_name, o.notes, o.status, o.created_at,
            p.name AS package_name, p.price
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     JOIN packages p ON p.id = o.package_id
     WHERE c.email = (SELECT email FROM customers WHERE id = ?)
     ORDER BY o.id DESC`,
    [req.customerId]
  );
  res.json(rows);
}));

// ---------- ADMIN ----------
app.post("/api/admin/login", wrap(async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await pool.query("SELECT * FROM admins WHERE username = ? LIMIT 1", [username]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password)))
    return res.status(401).json({ message: "Username atau password salah" });
  const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.json({ token });
}));

app.get("/api/admin/inquiries", requireAdmin, wrap(async (_req, res) => {
  const [rows] = await pool.query("SELECT * FROM inquiries ORDER BY id DESC");
  res.json(rows);
}));

app.get("/api/admin/orders", requireAdmin, wrap(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT o.*, c.name AS customer_name, c.phone, p.name AS package_name
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     JOIN packages p ON p.id = o.package_id
     ORDER BY o.id DESC`
  );
  res.json(rows);
}));

app.patch("/api/admin/orders/:id", requireAdmin, wrap(async (req, res) => {
  const { status, business_name, notes } = req.body;

  if (status !== undefined && !STATUS.includes(status))
    return res.status(400).json({ message: "Status tidak valid" });

  const fields = [];
  const values = [];
  if (status !== undefined) { fields.push("status = ?"); values.push(status); }
  if (business_name !== undefined) { fields.push("business_name = ?"); values.push(business_name); }
  if (notes !== undefined) { fields.push("notes = ?"); values.push(notes); }

  if (fields.length === 0)
    return res.status(400).json({ message: "Tidak ada data yang diubah" });

  const [result] = await pool.query(
    `UPDATE orders SET ${fields.join(", ")} WHERE id = ?`,
    [...values, req.params.id]
  );
  if (result.affectedRows === 0)
    return res.status(404).json({ message: "Pesanan tidak ditemukan" });

  res.json({ message: "Pesanan diperbarui" });
}));

// Di Vercel aplikasi ini berjalan sebagai serverless function (lihat api/index.js),
// jadi hanya dengarkan port saat dijalankan lokal atau di server biasa.
if (!process.env.VERCEL) {
  app.listen(process.env.PORT || 5000, () =>
    console.log(`API jalan di http://localhost:${process.env.PORT || 5000}`)
  );
}

app.delete("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM orders WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Pesanan tidak ditemukan" });
    }
    res.json({ message: "Pesanan dihapus" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// Validasi: link kosong boleh, selain itu harus diawali http:// atau https://
const linkAman = (u) => !u || /^https?:\/\//i.test(u);

function bacaTemplate(body) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim() || null;
  const description = String(body.description || "").trim() || null;
  const image_url = String(body.image_url || "").trim() || null;
  const demo_url = String(body.demo_url || "").trim() || null;
  if (!name) return { error: "Nama template wajib diisi" };
  if (name.length > 100) return { error: "Nama template maksimal 100 karakter" };
  if (!linkAman(image_url) || !linkAman(demo_url))
    return { error: "Link harus diawali http:// atau https://" };
  return { data: [name, category, description, image_url, demo_url] };
}

// Publik: dipakai beranda
app.get("/api/templates", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM templates ORDER BY id DESC");
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// Admin: tambah
app.post("/api/admin/templates", requireAdmin, async (req, res) => {
  const { data, error } = bacaTemplate(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    const [r] = await pool.query(
      "INSERT INTO templates (name, category, description, image_url, demo_url) VALUES (?, ?, ?, ?, ?)",
      data
    );
    res.status(201).json({ id: r.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// Admin: ubah
app.put("/api/admin/templates/:id", requireAdmin, async (req, res) => {
  const { data, error } = bacaTemplate(req.body);
  if (error) return res.status(400).json({ message: error });
  try {
    const [r] = await pool.query(
      "UPDATE templates SET name = ?, category = ?, description = ?, image_url = ?, demo_url = ? WHERE id = ?",
      [...data, req.params.id]
    );
    if (r.affectedRows === 0) return res.status(404).json({ message: "Template tidak ditemukan" });
    res.json({ message: "Template diperbarui" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

// Admin: hapus
app.delete("/api/admin/templates/:id", requireAdmin, async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM templates WHERE id = ?", [req.params.id]);
    if (r.affectedRows === 0) return res.status(404).json({ message: "Template tidak ditemukan" });
    res.json({ message: "Template dihapus" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
});

export default app;