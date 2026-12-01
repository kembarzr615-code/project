// Salin ke G:\PELATIHAN\web_umkm\src\api.js
const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const req = async (path, opts = {}) => {
  const r = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (!r.ok) throw new Error((await r.json()).message || "Gagal");
  return r.json();
};

export const getPackages = () => req("/packages");
export const getHighlights = () => req("/highlights");
export const sendInquiry = (data) => req("/inquiries", { method: "POST", body: data });
export const sendOrder = (data) => req("/orders", { method: "POST", body: data });
