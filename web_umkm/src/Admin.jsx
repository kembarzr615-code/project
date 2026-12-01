import { useEffect, useMemo, useState } from "react";
import TemplatePreview from "./TemplatePreview";
import "./Admin.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const STATUS = ["baru", "diproses", "selesai", "batal"];
const TEMPLATE_KOSONG = { name: "", category: "", description: "", image_url: "" };

async function request(path, token, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Permintaan gagal");
    err.status = res.status;
    throw err;
  }
  return data;
}

const tanggal = (v) =>
  v ? new Date(v).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";

const urlValid = (u) => !u || /^https?:\/\//i.test(u);

/* ---------- Ekspor dan cetak ---------- */

const KOLOM = [
  ["id", "ID"],
  ["created_at", "Tanggal"],
  ["customer_name", "Pelanggan"],
  ["package_name", "Paket"],
  ["business_name", "Usaha"],
  ["status", "Status"],
  ["notes", "Catatan"],
];

function nilai(o, k) {
  const v = o[k];
  if (v === null || v === undefined) return "";
  if (k === "created_at") {
    const d = new Date(v);
    return isNaN(d) ? String(v) : d.toLocaleDateString("id-ID");
  }
  return String(v);
}

function ekspor(daftar) {
  // Awali dengan ' agar sel yang diawali = + - @ tidak dibaca Excel sebagai rumus
  const esc = (v) => {
    let t = String(v);
    if (/^[=+\-@]/.test(t)) t = "'" + t;
    return `"${t.replace(/"/g, '""')}"`;
  };
  const baris = [
    KOLOM.map(([, judul]) => esc(judul)).join(";"),
    ...daftar.map((o) => KOLOM.map(([k]) => esc(nilai(o, k))).join(";")),
  ];
  const blob = new Blob(["\uFEFFsep=;\r\n" + baris.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `transaksi-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function cetak(daftar) {
  const h = (v) =>
    String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const w = window.open("", "_blank");
  if (!w) {
    alert("Pop-up diblokir browser. Izinkan pop-up untuk halaman ini, lalu coba lagi.");
    return;
  }
  const kepala = KOLOM.map(([, j]) => `<th>${h(j)}</th>`).join("");
  const isi = daftar
    .map((o) => `<tr>${KOLOM.map(([k]) => `<td>${h(nilai(o, k))}</td>`).join("")}</tr>`)
    .join("");
  w.document.write(`<!doctype html><html lang="id"><head><meta charset="utf-8">
<title>Laporan Transaksi WebUMKM</title>
<style>
  body { font: 13px Arial, sans-serif; color: #111; margin: 24px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  p { margin: 0 0 16px; color: #555; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #999; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #e5e7eb; }
  @media print { body { margin: 0; } }
</style></head><body>
<h1>Laporan Transaksi WebUMKM</h1>
<p>Dicetak ${h(new Date().toLocaleString("id-ID"))} | ${daftar.length} transaksi</p>
<table><thead><tr>${kepala}</tr></thead><tbody>${isi}</tbody></table>
</body></html>`);
  w.document.close();
  w.focus();
  w.print();
}

/* ---------- Komponen ---------- */

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem("admin_token") || "");
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [tplError, setTplError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");

  const [editing, setEditing] = useState(null); // modal edit pesanan
  const [saving, setSaving] = useState(false);
  const [tplForm, setTplForm] = useState(null); // modal tambah/edit template

  function notify(teks) {
    setNotice(teks);
    setTimeout(() => setNotice(""), 3000);
  }

  function logout() {
    sessionStorage.removeItem("admin_token");
    setToken("");
  }

  async function loadTemplates() {
    try {
      setTemplates(await request("/templates", token));
      setTplError("");
    } catch (e) {
      setTemplates([]);
      setTplError(
        e.message + ". Pastikan tabel templates sudah dibuat dan route /api/templates sudah ada di server.js."
      );
    }
  }

  async function load() {
    setError("");
    setLoading(true);
    try {
      const [o, i] = await Promise.all([
        request("/admin/orders", token),
        request("/admin/inquiries", token),
      ]);
      setOrders(o);
      setInquiries(i);
      await loadTemplates();
    } catch (e) {
      if (e.status === 401 || e.status === 403) logout();
      else setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

  // Tutup modal dengan tombol Esc
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setEditing(null);
        setTplForm(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterStatus !== "semua" && o.status !== filterStatus) return false;
      if (!q) return true;
      return [o.id, o.customer_name, o.name, o.business_name, o.package_name, o.notes]
        .filter((v) => v !== null && v !== undefined)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [orders, cari, filterStatus]);

  /* ----- Pesanan ----- */

  async function simpan(id, data) {
    setError("");
    try {
      await request(`/admin/orders/${id}`, token, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...data } : o)));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  async function simpanEdit() {
    setSaving(true);
    const { id, ...data } = editing;
    if (await simpan(id, data)) {
      setEditing(null);
      notify("Pesanan diperbarui.");
    }
    setSaving(false);
  }

  async function hapusPesanan(o) {
    const nama = o.business_name || o.customer_name || "tanpa nama";
    if (!window.confirm(`Hapus pesanan #${o.id} (${nama})? Tindakan ini tidak bisa dibatalkan.`)) return;
    setError("");
    try {
      await request(`/admin/orders/${o.id}`, token, { method: "DELETE" });
      setOrders((list) => list.filter((x) => x.id !== o.id));
      notify(`Pesanan #${o.id} dihapus.`);
    } catch (e) {
      if (e.status === 401 || e.status === 403) logout();
      else setError(e.message);
    }
  }

  /* ----- Template beranda ----- */

  async function simpanTemplate() {
    const f = tplForm;
    if (!f.name.trim()) return setError("Nama template wajib diisi.");
    if (!urlValid(f.image_url))
      return setError("Link gambar harus diawali http:// atau https://");
    setError("");
    setSaving(true);
    try {
      const { id, ...data } = f;
      await request(id ? `/admin/templates/${id}` : "/admin/templates", token, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data),
      });
      await loadTemplates();
      setTplForm(null);
      notify(id ? "Template diperbarui." : "Template ditambahkan ke beranda.");
    } catch (e) {
      if (e.status === 401 || e.status === 403) logout();
      else setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function hapusTemplate(t) {
    if (!window.confirm(`Hapus template "${t.name}" dari beranda?`)) return;
    setError("");
    try {
      await request(`/admin/templates/${t.id}`, token, { method: "DELETE" });
      setTemplates((list) => list.filter((x) => x.id !== t.id));
      notify("Template dihapus.");
    } catch (e) {
      if (e.status === 401 || e.status === 403) logout();
      else setError(e.message);
    }
  }

  if (!token) {
    window.location.hash = "#/akun";
    return null;
  }

  const baru = orders.filter((o) => o.status === "baru").length;
  const diproses = orders.filter((o) => o.status === "diproses").length;

  const MENU = [
    ["orders", "Pesanan", orders.length],
    ["inquiries", "Pesan Masuk", inquiries.length],
    ["templates", "Template Beranda", templates.length],
  ];

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-brand">
          WebUMKM<span>Admin</span>
        </div>
        <nav className="adm-menu">
          {MENU.map(([key, label, jumlah]) => (
            <button key={key} className={tab === key ? "on" : ""} onClick={() => setTab(key)}>
              <span>{label}</span>
              <em>{jumlah}</em>
            </button>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="#/">Lihat beranda</a>
          <button onClick={logout}>Keluar</button>
        </div>
      </aside>

      <main className="adm-main">
        <header className="adm-top">
          <div>
            <h1>{MENU.find((m) => m[0] === tab)[1]}</h1>
            <p>
              {tab === "orders" && "Pantau dan kelola pesanan pelanggan."}
              {tab === "inquiries" && "Pertanyaan dari formulir konsultasi di beranda."}
              {tab === "templates" && "Contoh template yang tampil di beranda untuk calon pelanggan."}
            </p>
          </div>
          <button className="adm-btn ghost" onClick={load} disabled={loading}>
            {loading ? "Memuat..." : "Muat ulang"}
          </button>
        </header>

        <section className="adm-stats">
          <div><span>Total pesanan</span><b>{orders.length}</b></div>
          <div className="hl"><span>Pesanan baru</span><b>{baru}</b></div>
          <div><span>Sedang diproses</span><b>{diproses}</b></div>
          <div><span>Pesan masuk</span><b>{inquiries.length}</b></div>
        </section>

        {error && <p className="adm-error" role="alert">{error}</p>}
        {notice && <p className="adm-notice" role="status">{notice}</p>}

        {/* ===== Pesanan ===== */}
        {tab === "orders" && (
          <div className="adm-panel">
            <div className="adm-tools">
              <input
                type="search"
                placeholder="Cari nama, usaha, paket, atau catatan"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
              />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="semua">Semua status</option>
                {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="adm-tools-end">
                <button className="adm-btn ghost" onClick={() => ekspor(tampil)} disabled={!tampil.length}>Ekspor CSV</button>
                <button className="adm-btn ghost" onClick={() => cetak(tampil)} disabled={!tampil.length}>Cetak</button>
              </div>
            </div>
            <p className="adm-count">Menampilkan {tampil.length} dari {orders.length} pesanan</p>

            <div className="adm-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th><th>Pelanggan</th><th>Usaha</th><th>Paket</th><th>Catatan</th><th>Tanggal</th><th>Status</th><th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {tampil.length === 0 && (
                    <tr><td colSpan="8" className="adm-empty">{orders.length ? "Tidak ada pesanan yang cocok." : "Belum ada pesanan."}</td></tr>
                  )}
                  {tampil.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>{o.customer_name || o.name || o.customer_id}</td>
                      <td>{o.business_name || "-"}</td>
                      <td>{o.package_name || o.package_id}</td>
                      <td className="adm-note" title={o.notes || ""}>{o.notes || "-"}</td>
                      <td className="adm-nowrap">{tanggal(o.created_at)}</td>
                      <td>
                        <select
                          className={`adm-status st-${o.status}`}
                          value={o.status}
                          onChange={(e) => simpan(o.id, { status: e.target.value })}
                        >
                          {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="adm-nowrap">
                        <button
                          className="adm-btn sm ghost"
                          onClick={() =>
                            setEditing({
                              id: o.id,
                              business_name: o.business_name || "",
                              notes: o.notes || "",
                              status: o.status,
                            })
                          }
                        >
                          Edit
                        </button>
                        <button className="adm-btn sm danger" onClick={() => hapusPesanan(o)}>Hapus</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== Pesan masuk ===== */}
        {tab === "inquiries" && (
          <div className="adm-panel">
            <div className="adm-scroll">
              <table>
                <thead>
                  <tr><th>ID</th><th>Nama</th><th>Email</th><th>Telepon</th><th>Pesan</th><th>Tanggal</th></tr>
                </thead>
                <tbody>
                  {inquiries.length === 0 && <tr><td colSpan="6" className="adm-empty">Belum ada pesan.</td></tr>}
                  {inquiries.map((q) => (
                    <tr key={q.id}>
                      <td>#{q.id}</td>
                      <td>{q.name}</td>
                      <td>{q.email || "-"}</td>
                      <td>{q.phone || "-"}</td>
                      <td className="adm-note wide">{q.message}</td>
                      <td className="adm-nowrap">{tanggal(q.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== Template beranda ===== */}
        {tab === "templates" && (
          <div className="adm-panel">
            <div className="adm-tools">
              <p className="adm-count flat">{templates.length} template tampil di beranda</p>
              <div className="adm-tools-end">
                <button className="adm-btn" onClick={() => setTplForm({ ...TEMPLATE_KOSONG })}>+ Tambah template</button>
              </div>
            </div>

            {tplError && <p className="adm-error">{tplError}</p>}

            {!tplError && templates.length === 0 && (
              <p className="adm-empty block">
                Belum ada template. Tambahkan contoh website yang pernah Anda buat agar calon pelanggan bisa melihatnya di beranda.
              </p>
            )}

            <div className="adm-tpl-grid">
              {templates.map((t) => (
                <article className="adm-tpl" key={t.id}>
                  <TemplatePreview {...t} />
                  <div className="adm-tpl-body">
                    <h3>{t.name}</h3>
                    {t.category && <small>{t.category}</small>}
                    <p>{t.description || "Tanpa deskripsi."}</p>
                    <div className="adm-tpl-actions">
                      <button
                        className="adm-btn sm ghost"
                        onClick={() =>
                          setTplForm({
                            id: t.id,
                            name: t.name || "",
                            category: t.category || "",
                            description: t.description || "",
                            image_url: t.image_url || "",
                          })
                        }
                      >
                        Edit
                      </button>
                      <button className="adm-btn sm danger" onClick={() => hapusTemplate(t)}>Hapus</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ===== Modal edit pesanan ===== */}
      {editing && (
        <div className="adm-modal" onClick={() => setEditing(null)}>
          <div className="adm-modal-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>Edit pesanan #{editing.id}</h2>
            <label>Nama usaha</label>
            <input
              value={editing.business_name}
              onChange={(e) => setEditing({ ...editing, business_name: e.target.value })}
            />
            <label>Catatan</label>
            <textarea
              rows="4"
              value={editing.notes}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            />
            <label>Status</label>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value })}
            >
              {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="adm-modal-actions">
              <button className="adm-btn ghost" onClick={() => setEditing(null)}>Batal</button>
              <button className="adm-btn" onClick={simpanEdit} disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Modal template ===== */}
      {tplForm && (
        <div className="adm-modal" onClick={() => setTplForm(null)}>
          <div className="adm-modal-box" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>{tplForm.id ? "Edit template" : "Tambah template"}</h2>
            <div className="adm-preview"><TemplatePreview {...tplForm} /></div>
            <label>Nama template</label>
            <input
              placeholder="Contoh: Toko Kue Manis"
              value={tplForm.name}
              onChange={(e) => setTplForm({ ...tplForm, name: e.target.value })}
            />
            <label>Kategori</label>
            <input
              placeholder="Contoh: Kuliner, Toko online, Jasa"
              value={tplForm.category}
              onChange={(e) => setTplForm({ ...tplForm, category: e.target.value })}
            />
            <label>Deskripsi singkat</label>
            <textarea
              rows="3"
              value={tplForm.description}
              onChange={(e) => setTplForm({ ...tplForm, description: e.target.value })}
            />
            <label>Link tangkapan layar (opsional, kosongkan agar dibuat otomatis)</label>
            <input
              placeholder="https://..."
              value={tplForm.image_url}
              onChange={(e) => setTplForm({ ...tplForm, image_url: e.target.value })}
            />
            {error && <p className="adm-error">{error}</p>}
            <div className="adm-modal-actions">
              <button className="adm-btn ghost" onClick={() => setTplForm(null)}>Batal</button>
              <button className="adm-btn" onClick={simpanTemplate} disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
