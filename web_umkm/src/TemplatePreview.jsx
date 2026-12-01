import { useState } from "react";
import "./TemplatePreview.css";

// Warna aksen (tanpa hijau). Dipilih otomatis dari nama, jadi template yang sama selalu berwarna sama.
const WARNA = ["#2563eb", "#7c3aed", "#d97706", "#e11d48", "#0891b2", "#ea580c"];

function warna(teks) {
  let h = 0;
  for (const c of String(teks)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return WARNA[h % WARNA.length];
}

const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 18) || "usahaanda";

// Lima tata letak halaman. Dipilih dari kata kunci di kategori atau nama template.
export const LAYOUTS = ["landing", "katalog", "kuliner", "booking", "galeri"];

const KATA = [
  ["kuliner", /kuliner|kue|roti|makan|warung|resto|kafe|cafe|kopi|bakery|minum|catering/],
  ["galeri", /foto|studio|portofolio|portfolio|desain|wedding|event|kreatif|interior|arsitek/],
  ["booking", /salon|barber|bengkel|klinik|jasa|laundry|\bles\b|kursus|servis|service|\bspa\b|kecantikan/],
  ["katalog", /toko|online|fashion|butik|jual|belanja|produk|olshop|kerajinan/],
];

function pilihLayout(name, category, layout) {
  if (LAYOUTS.includes(layout)) return layout;
  const t = `${category || ""} ${name || ""}`.toLowerCase();
  const cocok = KATA.find(([, re]) => re.test(t));
  return cocok ? cocok[0] : "landing";
}

const Nav = ({ judul, children }) => (
  <div className="tp-nav">
    <b>{judul}</b>
    {children || (
      <>
        <span /><span /><span />
      </>
    )}
  </div>
);

const Garis = ({ pendek }) => <i className={"tp-l" + (pendek ? " s" : "")} />;

function Halaman({ layout, judul, teks }) {
  if (layout === "katalog") {
    return (
      <div className="tp-page">
        <Nav judul={judul}>
          <div className="tp-search" />
          <i className="tp-cart" />
        </Nav>
        <div className="tp-promo">
          <strong>Promo spesial minggu ini</strong>
          <em>Belanja sekarang</em>
        </div>
        <div className="tp-chips"><span /><span /><span /><span /></div>
        <div className="tp-products">
          {[0, 1, 2, 3].map((i) => (
            <div className="tp-prod" key={i}>
              <div className="tp-prod-img" />
              <Garis />
              <Garis pendek />
              <u />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "kuliner") {
    return (
      <div className="tp-page">
        <Nav judul={judul}>
          <span /><span /><em className="tp-pill">Pesan</em>
        </Nav>
        <div className="tp-split">
          <div className="tp-copy">
            <h4>{judul}</h4>
            <p>{teks}</p>
            <em>Lihat menu</em>
          </div>
          <div className="tp-plate"><i /><i /><i /></div>
        </div>
        <div className="tp-menu">
          {[0, 1, 2, 3].map((i) => (
            <div className="tp-row" key={i}>
              <Garis />
              <i className="tp-dots" />
              <i className="tp-price" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "booking") {
    return (
      <div className="tp-page">
        <Nav judul={judul}>
          <span /><span /><em className="tp-pill">Masuk</em>
        </Nav>
        <div className="tp-split">
          <div className="tp-copy">
            <h4>{judul}</h4>
            <p>{teks}</p>
            <em>Lihat layanan</em>
          </div>
          <div className="tp-form">
            <Garis pendek />
            <div className="tp-field" />
            <div className="tp-field" />
            <div className="tp-field" />
            <em>Pesan jadwal</em>
          </div>
        </div>
        <div className="tp-services">
          {[0, 1, 2].map((i) => (
            <div className="tp-svc" key={i}>
              <i className="tp-ic" />
              <div><Garis /><Garis pendek /></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "galeri") {
    return (
      <div className="tp-page">
        <Nav judul={judul} />
        <div className="tp-cover">
          <h4>{judul}</h4>
          <em>Lihat karya</em>
        </div>
        <div className="tp-mosaic">
          <div /><div /><div /><div /><div />
        </div>
      </div>
    );
  }

  // landing (bawaan)
  return (
    <div className="tp-page">
      <Nav judul={judul} />
      <div className="tp-hero">
        <h4>{judul}</h4>
        <p>{teks}</p>
        <em>Hubungi kami</em>
      </div>
      <div className="tp-tiles"><div /><div /><div /></div>
    </div>
  );
}

/**
 * Gambar contoh halaman website.
 * Kalau image_url (tangkapan layar asli) diisi dan bisa dimuat, itu yang dipakai.
 * Kalau kosong atau gagal dimuat, dibuat tiruan halaman website dari nama, kategori, dan deskripsi.
 * Prop layout (opsional) memaksa salah satu dari LAYOUTS; tanpa itu dipilih otomatis.
 */
export default function TemplatePreview({ name, category, description, image_url, layout }) {
  const [gagal, setGagal] = useState(false);
  const judul = String(name || "").trim() || "Nama Usaha";
  const teks = String(description || "").trim() || String(category || "").trim() || "Selamat datang di website kami";

  if (/^https?:\/\//i.test(image_url || "") && !gagal) {
    return (
      <div className="tp tp-foto">
        <img src={image_url} alt={`Contoh halaman website ${judul}`} loading="lazy" onError={() => setGagal(true)} />
      </div>
    );
  }

  return (
    <div className="tp" style={{ "--acc": warna(judul) }} role="img" aria-label={`Contoh halaman website ${judul}`}>
      <div className="tp-bar" aria-hidden="true">
        <i /><i /><i />
        <span>{slug(judul)}.id</span>
      </div>
      <div className="tp-frame" aria-hidden="true">
        <Halaman layout={pilihLayout(name, category, layout)} judul={judul} teks={teks} />
      </div>
    </div>
  );
}