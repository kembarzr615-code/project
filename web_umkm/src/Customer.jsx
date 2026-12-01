import { useEffect, useState } from "react";
import "./Customer.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const STATUS_LABEL = {
  baru: "Menunggu diproses",
  diproses: "Sedang dikerjakan",
  selesai: "Selesai",
  batal: "Dibatalkan",
};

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
  v ? new Date(v).toLocaleDateString("id-ID", { dateStyle: "medium" }) : "-";

function AuthForm({ onAuth }) {
  const [mode, setMode] = useState("login"); // login | register
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const isLogin = mode === "login";
      const body = isLogin ? { identifier: form.email, password: form.password } : form;
      const data = await request(isLogin ? "/login" : "/customer/register", null, {
        method: "POST",
        body: JSON.stringify(body),
      });
      onAuth({ token: data.token, role: data.role || "customer" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cus-card">
      <a href="#/" className="cus-back">← Beranda</a>
      <h1>{mode === "login" ? "Masuk" : "Daftar Akun"}</h1>
      <p className="cus-sub">
        {mode === "login"
          ? "Masuk untuk melihat status pesanan Anda."
          : "Buat akun agar pesanan Anda mudah dipantau."}
      </p>

      <form onSubmit={submit}>
        {mode === "register" && (
          <>
            <input placeholder="Nama lengkap" value={form.name} onChange={set("name")} />
            <input placeholder="No. WhatsApp (opsional)" value={form.phone} onChange={set("phone")} />
          </>
        )}
        <input
          type={mode === "register" ? "email" : "text"}
          placeholder={mode === "register" ? "Email" : "Email atau username"}
          value={form.email}
          onChange={set("email")}
        />
        <input
          type="password"
          placeholder={mode === "register" ? "Password (minimal 6 karakter)" : "Password"}
          value={form.password}
          onChange={set("password")}
        />
        {error && <p className="cus-error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
        </button>
      </form>

      <p className="cus-switch">
        {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login" ? "Daftar" : "Masuk"}
        </button>
      </p>
    </div>
  );
}

function Account({ token, onLogout }) {
  const [me, setMe] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([request("/customer/me", token), request("/customer/orders", token)])
      .then(([m, o]) => {
        setMe(m);
        setOrders(o);
      })
      .catch((e) => {
        if (e.status === 401) onLogout();
        else setError(e.message);
      });
  }, [token]);

  return (
    <div className="cus-wrap">
      <header className="cus-head">
        <div>
          <h1>Pesanan Saya</h1>
          {me && <p className="cus-sub">Halo, {me.name} ({me.email})</p>}
        </div>
        <div className="cus-actions">
          <a href="#/pesan" className="cus-btn">+ Pesan paket</a>
          <a href="#/" className="cus-btn sec">Beranda</a>
          <button className="cus-btn sec" onClick={onLogout}>Keluar</button>
        </div>
      </header>

      {error && <p className="cus-error">{error}</p>}
      {!orders && !error && <p className="cus-sub">Memuat...</p>}
      {orders && orders.length === 0 && (
        <div className="cus-empty">
          <p>Belum ada pesanan.</p>
          <a href="#/pesan" className="cus-btn">Pesan paket sekarang</a>
        </div>
      )}

      <div className="cus-list">
        {orders?.map((o) => (
          <div key={o.id} className="cus-order">
            <div className="cus-order-top">
              <strong>{o.package_name}</strong>
              <span className={`cus-badge ${o.status}`}>{STATUS_LABEL[o.status] || o.status}</span>
            </div>
            <p>Rp {Number(o.price).toLocaleString("id-ID")}</p>
            {o.business_name && <p>Usaha: {o.business_name}</p>}
            {o.notes && <p className="cus-note">{o.notes}</p>}
            <small>Dipesan {tanggal(o.created_at)} · #{o.id}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Customer() {
  const [token, setToken] = useState(() => sessionStorage.getItem("customer_token") || "");

  function login({ token: t, role }) {
    if (role === "admin") {
      sessionStorage.setItem("admin_token", t);
      window.location.hash = "#/admin";
      return;
    }
    sessionStorage.setItem("customer_token", t);
    setToken(t);
  }
  function logout() {
    sessionStorage.removeItem("customer_token");
    setToken("");
  }

  // Admin yang sudah login langsung diarahkan ke dashboard
  if (sessionStorage.getItem("admin_token")) {
    window.location.hash = "#/admin";
    return null;
  }

  return token ? <Account token={token} onLogout={logout} /> : <AuthForm onAuth={login} />;
}
