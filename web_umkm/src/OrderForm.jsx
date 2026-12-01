import { useEffect, useState } from "react";
import "./OrderForm.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const kosong = { name: "", phone: "", email: "", business_name: "", notes: "" };

export default function OrderForm() {
  const [packages, setPackages] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [packageId, setPackageId] = useState(null);
  const [form, setForm] = useState(kosong);
  const [status, setStatus] = useState("idle"); // idle | sending | done
  const [error, setError] = useState("");
  const customerToken = sessionStorage.getItem("customer_token");
  const loggedIn = Boolean(customerToken);

  useEffect(() => {
    fetch(`${API}/packages`)
      .then((r) => r.json())
      .then((data) => {
        setPackages(data);
        if (data.length) setPackageId(data[0].id);
      })
      .catch(() => setLoadError("Paket belum bisa dimuat. Coba muat ulang halaman."));
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!packageId) return setError("Pilih paket terlebih dahulu.");
    if (!loggedIn) {
      if (!form.name.trim()) return setError("Nama wajib diisi.");
      if (!form.phone.trim() && !form.email.trim())
        return setError("Isi nomor WhatsApp atau email agar kami bisa menghubungi Anda.");
    }

    setStatus("sending");
    try {
      const res = await fetch(`${API}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(loggedIn ? { Authorization: `Bearer ${customerToken}` } : {}),
        },
        body: JSON.stringify({ ...form, package_id: packageId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Pesanan gagal dikirim.");
      setStatus("done");
      setForm(kosong);
    } catch (err) {
      setError(err.message);
      setStatus("idle");
    }
  }

  const dipilih = packages.find((p) => p.id === packageId);

  return (
    <section id="pesan" className="order">
      <h2>Pesan Paket</h2>
      <p className="order-sub">Pilih paket, isi data singkat, dan kami akan menghubungi Anda.</p>

      {loadError && <p className="order-error">{loadError}</p>}

      {status === "done" ? (
        <div className="order-done">
          <h3>Pesanan terkirim ✅</h3>
          <p>Terima kasih! Kami akan menghubungi Anda secepatnya untuk membahas website usaha Anda.</p>
          <button onClick={() => setStatus("idle")}>Buat pesanan lain</button>
        </div>
      ) : (
        <>
          <div className="order-packages">
            {packages.map((p) => (
              <button
                type="button"
                key={p.id}
                className={`order-pkg ${p.id === packageId ? "on" : ""}`}
                onClick={() => setPackageId(p.id)}
              >
                <strong>{p.name}</strong>
                <span className="price">Rp {Number(p.price).toLocaleString("id-ID")}</span>
                <small>{p.description}</small>
                <ul>
                  {p.features.map((f) => (
                    <li key={f.id}>{f.feature}</li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <form className="order-form" onSubmit={submit}>
            {dipilih && (
              <p className="order-chosen">
                Paket dipilih: <b>{dipilih.name}</b> (Rp {Number(dipilih.price).toLocaleString("id-ID")})
              </p>
            )}
            {loggedIn ? (
              <p className="order-chosen">
                Anda login sebagai pelanggan. Pesanan ini akan muncul di <a href="#/akun">Pesanan Saya</a>.
              </p>
            ) : (
              <>
                <input placeholder="Nama Anda *" value={form.name} onChange={set("name")} />
                <div className="order-row">
                  <input placeholder="No. WhatsApp" value={form.phone} onChange={set("phone")} />
                  <input type="email" placeholder="Email" value={form.email} onChange={set("email")} />
                </div>
                <p className="order-chosen">
                  Punya akun? <a href="#/akun">Masuk</a> agar pesanan mudah dipantau.
                </p>
              </>
            )}
            <input placeholder="Nama usaha" value={form.business_name} onChange={set("business_name")} />
            <textarea
              rows="4"
              placeholder="Ceritakan kebutuhan website Anda (opsional)"
              value={form.notes}
              onChange={set("notes")}
            />
            {error && <p className="order-error">{error}</p>}
            <button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Mengirim..." : "Kirim Pesanan"}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
