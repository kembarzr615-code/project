import { useEffect, useState } from "react";
import { getPackages, getHighlights, sendInquiry, sendOrder } from "./api";
import "./App.css";

const WA = "6281234567890"; // ganti dengan nomor WhatsApp Anda (format 62...)
const DEFAULT_HIGHLIGHTS = [
  { id: 1, title: "Cepat Jadi", description: "Website siap online dalam hitungan hari, bukan bulan." },
  { id: 2, title: "Ramah HP", description: "Tampil rapi di ponsel, tempat kebanyakan pelanggan Anda." },
  { id: 3, title: "Harga Terjangkau", description: "Dirancang untuk kantong UMKM, tanpa biaya tersembunyi." },
];
const rupiah = (n) => "Rp " + Number(n).toLocaleString("id-ID");

export default function App() {
  const [packages, setPackages] = useState([]);
  const [highlights, setHighlights] = useState(DEFAULT_HIGHLIGHTS);
  const [form, setForm] = useState({ name: "", phone: "", business_name: "", package_id: "", message: "" });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getPackages().then(setPackages).catch(console.error);
    getHighlights().then((h) => h.length && setHighlights(h)).catch(console.error);
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setStatus({ type: "", text: "" });
    try {
      if (form.package_id) {
        await sendOrder({ ...form, notes: form.message });
      } else {
        await sendInquiry({ name: form.name, phone: form.phone, message: form.message });
      }
      setStatus({ type: "ok", text: "Terima kasih! Kami akan segera menghubungi Anda." });
      setForm({ name: "", phone: "", business_name: "", package_id: "", message: "" });
    } catch (err) {
      setStatus({ type: "err", text: err.message });
    } finally {
      setSending(false);
    }
  }

  const pilihPaket = (id) => {
    setForm((f) => ({ ...f, package_id: String(id) }));
    document.getElementById("kontak").scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header className="nav">
        <strong>WebUMKM</strong>
        <nav>
          <a href="#keunggulan">Keunggulan</a>
          <a href="#paket">Paket</a>
          <a href="#kontak">Kontak</a>
        </nav>
      </header>

      <section className="hero">
        <h1>Website Profesional untuk UMKM Anda</h1>
        <p>Bawa usaha Anda online. Cepat, rapi, dan harganya masuk akal.</p>
        <div className="actions">
          <a className="btn" href="#paket">Lihat Paket</a>
          <a className="btn ghost" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat WhatsApp</a>
        </div>
      </section>

      <section id="keunggulan" className="section">
        <h2>Kenapa Kami?</h2>
        <div className="grid">
          {highlights.map((h) => (
            <div className="card" key={h.id}>
              <h3>{h.title}</h3>
              <p>{h.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="paket" className="section alt">
        <h2>Pilih Paket</h2>
        <div className="grid">
          {packages.map((p) => (
            <div className="card" key={p.id}>
              <h3>{p.name}</h3>
              <div className="price">{rupiah(p.price)}</div>
              <p>{p.description}</p>
              <ul>{p.features.map((f) => <li key={f.id}>{f.feature}</li>)}</ul>
              <button className="btn" onClick={() => pilihPaket(p.id)}>Pesan Paket</button>
            </div>
          ))}
        </div>
      </section>

      <section id="kontak" className="section">
        <h2>Pesan atau Konsultasi</h2>
        <form className="form" onSubmit={submit}>
          <input placeholder="Nama" value={form.name} onChange={set("name")} required />
          <input placeholder="No. WhatsApp" value={form.phone} onChange={set("phone")} required />
          <select value={form.package_id} onChange={set("package_id")}>
            <option value="">Konsultasi dulu (belum pilih paket)</option>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name} - {rupiah(p.price)}</option>)}
          </select>
          {form.package_id && (
            <input placeholder="Nama usaha" value={form.business_name} onChange={set("business_name")} />
          )}
          <textarea rows="4" placeholder="Ceritakan kebutuhan Anda" value={form.message} onChange={set("message")} required />
          <button className="btn" disabled={sending}>{sending ? "Mengirim..." : "Kirim"}</button>
          {status.text && <p className={status.type}>{status.text}</p>}
        </form>
      </section>

      <footer className="footer">© {new Date().getFullYear()} WebUMKM · Bandung</footer>
    </>
  );
}