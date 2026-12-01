import OrderForm from "./OrderForm";
import TemplatePreview from "./TemplatePreview";
import { LANGKAH, IlTentang, IlVisi, IlKonsultasi, IL_KEUNGGULAN } from "./ProsesIlustrasi";
import { useEffect, useState } from "react";
import { getHighlights, sendInquiry } from "./api";
import "./App.css";

const WA = "6283171770994"; // ganti dengan nomor WhatsApp Anda (format 62...)
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const DEFAULT_HIGHLIGHTS = [
  { id: 1, title: "Pengerjaan Tepat Waktu", description: "Website Anda siap beroperasi dalam hitungan hari, dengan jadwal yang jelas sejak awal." },
  { id: 2, title: "Optimal di Perangkat Seluler", description: "Tampilan responsif dan nyaman diakses dari ponsel, perangkat yang paling sering digunakan pelanggan Anda." },
  { id: 3, title: "Harga Transparan", description: "Biaya disesuaikan dengan kebutuhan UMKM, tanpa biaya tersembunyi." },
];

// Cari token login di penyimpanan browser: "admin" atau "customer", null kalau belum login
function getAuth() {
  try {
    for (const store of [sessionStorage, localStorage]) {
      for (let i = 0; i < store.length; i++) {
        const key = store.key(i).toLowerCase();
        if (key.includes("token") && store.getItem(store.key(i))) {
          return key.includes("admin") ? "admin" : "customer";
        }
      }
    }
  } catch {}
  return null;
}

export default function App() {
  const [highlights, setHighlights] = useState(DEFAULT_HIGHLIGHTS);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [templates, setTemplates] = useState([]);
  const auth = getAuth();

  useEffect(() => {
    getHighlights().then((h) => h.length && setHighlights(h)).catch(console.error);
    // Contoh template yang ditambahkan admin; kalau gagal dimuat, bagiannya disembunyikan
    fetch(`${API}/templates`)
      .then((r) => (r.ok ? r.json() : []))
      .then((t) => Array.isArray(t) && setTemplates(t))
      .catch(() => {});
  }, []);

  // Efek 1: bayangan pada navbar setelah halaman digulir
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Efek 2: elemen muncul perlahan saat masuk layar (reveal on scroll).
  // Dijalankan ulang saat highlights berubah supaya kartu dari database ikut dianimasikan.
  useEffect(() => {
    const targets = document.querySelectorAll(
      ".section > h2, .section > .section-sub, .about-text, .about-facts li, .vm-visi, .vm > .card, .grid .card, .steps li, .form"
    );
    const baru = Array.from(targets).filter((el) => !el.classList.contains("in"));
    if (!baru.length) return;

    if (!("IntersectionObserver" in window)) return; // tanpa observer, konten tetap tampil biasa

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          el.classList.add("in");
          setTimeout(() => el.classList.add("done"), 1200);
          io.unobserve(el);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    baru.forEach((el) => {
      const urutan = Array.from(el.parentElement.children).indexOf(el);
      el.style.setProperty("--d", Math.min(urutan, 4) * 80 + "ms");
      el.classList.add("reveal");
      io.observe(el);
    });

    return () => io.disconnect();
  }, [highlights, templates]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Gulir ke bagian halaman lewat kode, supaya hash tidak berubah
  // dan halaman tidak dimuat ulang oleh main.jsx (penyebab klik harus dua kali).
  const onAnchorClick = (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    // Biarkan #/akun dan #/admin berjalan seperti biasa
    if (!href.startsWith("#") || href.startsWith("#/")) return;
    e.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
  };

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setStatus({ type: "", text: "" });
    try {
      await sendInquiry({ name: form.name, phone: form.phone, message: form.message });
      setStatus({ type: "ok", text: "Terima kasih! Kami akan segera menghubungi Anda." });
      setForm({ name: "", phone: "", message: "" });
    } catch (err) {
      setStatus({ type: "err", text: err.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <header className={"nav" + (scrolled ? " scrolled" : "")}>
        <strong>WebUMKM</strong>
        <nav onClick={onAnchorClick}>
          <a href="#tentang">Tentang</a>
          <a href="#visi-misi">Visi Misi</a>
          <a href="#keunggulan">Keunggulan</a>
          {templates.length > 0 && <a href="#template">Template</a>}
          <a href="#proses">Proses</a>
          <a href="#pesan">Pesan</a>
          <a href="#kontak">Konsultasi</a>
          {auth ? (
            <a
              href={auth === "admin" ? "#/admin" : "#/akun"}
              className="btn-akun"
              title="Akun saya"
              aria-label="Akun saya"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
              </svg>
            </a>
          ) : (
            <a href="#/akun" className="btn-login">Login</a>
          )}
        </nav>
      </header>

      <section className="hero">
        <div>
          <h1>Website Profesional untuk UMKM Anda</h1>
          <p>Bawa usaha Anda online. Cepat, rapi, dan harganya masuk akal.</p>
          <div className="actions" onClick={onAnchorClick}>
            <a className="btn" href="#pesan">Pesan Paket</a>
            <a className="btn ghost" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat WhatsApp</a>
          </div>
          <p className="hero-note">Dibuat di Bandung, untuk warung, toko, dan jasa di sekitar Anda.</p>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="mock">
            <div className="mock-bar">
              <i /><i /><i />
              <span>warungbudi.id</span>
            </div>
            <div className="mock-body">
              <h3>Warung Budi</h3>
              <p>Nasi timbel dan es teh, buka setiap hari.</p>
              <span className="mock-cta">Pesan lewat WhatsApp</span>
              <div className="mock-tiles"><div /><div /><div /></div>
            </div>
          </div>
          <div className="mock-chip">Pesanan baru masuk</div>
        </div>
      </section>

      <section id="tentang" className="section">
        <h2>Tentang Kami</h2>
        <p className="section-sub">Mengenal WebUMKM sebelum Anda memutuskan bekerja sama.</p>
        <div className="about">
          <div className="about-text">
            <p>WebUMKM adalah jasa pembuatan website untuk usaha kecil dan menengah di Bandung dan sekitarnya. Kami percaya warung, toko, dan penyedia jasa lokal pantas tampil sama profesionalnya dengan usaha besar.</p>
            <p>Setiap website dibuat sesuai kebutuhan usaha Anda dan terhubung dengan sistem pesanan, sehingga pesan dan pesanan pelanggan tercatat rapi dan mudah dipantau.</p>
          </div>
          <div className="about-side">
            <div className="il-art"><IlTentang /></div>
            <ul className="about-facts">
              <li><strong>Berbasis di Bandung</strong><span>Mudah dihubungi dan paham kebutuhan usaha lokal.</span></li>
              <li><strong>Khusus UMKM</strong><span>Warung, toko, kuliner, dan jasa.</span></li>
              <li><strong>Pesanan terpantau</strong><span>Pelanggan bisa memeriksa status pesanannya lewat akun.</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section id="visi-misi" className="section alt">
        <h2>Visi dan Misi</h2>
        <p className="section-sub">Arah yang kami pegang setiap kali mengerjakan website untuk usaha Anda.</p>
        <div className="vm">
          <div className="vm-visi">
            <h3>Visi</h3>
            <p>Menjadi mitra digital terpercaya bagi UMKM Indonesia, dimulai dari Bandung, agar setiap usaha kecil punya kehadiran online yang profesional.</p>
            <div className="il-art"><IlVisi /></div>
          </div>
          <div className="card">
            <h3>Misi</h3>
            <ul>
              <li>Membuat website yang cepat, rapi, dan nyaman dibuka di ponsel.</li>
              <li>Menyediakan paket dengan harga jelas dan terjangkau bagi UMKM.</li>
              <li>Mendampingi pemilik usaha dari konsultasi sampai website tayang.</li>
              <li>Menjelaskan semuanya dengan bahasa yang mudah dipahami, tanpa istilah teknis yang berlebihan.</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="keunggulan" className="section">
        <h2>Mengapa Memilih Kami</h2>
        <p className="section-sub">
          Tiga komitmen yang kami terapkan pada setiap website yang kami kerjakan.
        </p>
        <div className="grid">
          {highlights.map((h, i) => {
            const Art = IL_KEUNGGULAN[i % IL_KEUNGGULAN.length];
            return (
              <div className="card il-card" key={h.id}>
                <div className="il-art"><Art /></div>
                <div className="il-body">
                  <h3>{h.title}</h3>
                  <p>{h.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {templates.length > 0 && (
        <section id="template" className="section alt">
          <h2>Contoh Template</h2>
          <p className="section-sub">Beberapa contoh tampilan website yang bisa disesuaikan untuk usaha Anda.</p>
          <div className="grid tpl-grid" onClick={onAnchorClick}>
            {templates.map((t) => (
              <article className="card tpl-card" key={t.id}>
                <TemplatePreview {...t} />
                <div className="tpl-body">
                  {t.category && <small>{t.category}</small>}
                  <h3>{t.name}</h3>
                  {t.description && <p>{t.description}</p>}
                  <div className="tpl-actions">
                    <a className="btn" href="#pesan">Pesan serupa</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section id="proses" className={"section" + (templates.length ? "" : " alt")}>
        <h2>Cara Kerja Kami</h2>
        <p className="section-sub">Empat langkah dari obrolan pertama sampai website Anda bisa dibuka pelanggan.</p>
        <ol className="steps">
          {LANGKAH.map(({ judul, teks, Art }) => (
            <li className="step" key={judul}>
              <div className="step-art"><Art /></div>
              <h3>{judul}</h3>
              <p>{teks}</p>
            </li>
          ))}
        </ol>
      </section>

      <div id="pesan">
        <OrderForm />
      </div>

      <section id="kontak" className="section">
        <h2>Konsultasi Gratis</h2>
        <p className="section-sub">Belum yakin paket mana? Ceritakan usaha Anda, kami bantu pilihkan. Untuk memesan paket, gunakan formulir "Pesan Paket" di atas.</p>
        <div className="konsul">
          <form className="form" onSubmit={submit}>
            <input placeholder="Nama" value={form.name} onChange={set("name")} required />
            <input placeholder="No. WhatsApp" value={form.phone} onChange={set("phone")} required />
            <textarea rows="4" placeholder="Ceritakan usaha dan kebutuhan Anda" value={form.message} onChange={set("message")} required />
            <button className="btn" disabled={sending}>{sending ? "Mengirim..." : "Kirim Konsultasi"}</button>
            {status.text && <p className={status.type}>{status.text}</p>}
          </form>
          <div className="il-art konsul-art"><IlKonsultasi /></div>
        </div>
      </section>

      <footer className="footer">© {new Date().getFullYear()} WebUMKM, Bandung</footer>
    </>
  );
}
