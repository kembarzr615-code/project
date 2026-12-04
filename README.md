# Web UMKM

Website UMKM + API. Frontend React (Vite) ada di `web_umkm/`, API Express + MySQL ada di `src/`.

## Menjalankan di lokal

```bash
# API (root, port 5000)
npm install
npm run dev

# Frontend (terminal lain)
cd web_umkm
npm install
npm run dev
```

Salin `.env.example` menjadi `.env` lalu isi kredensial MySQL dan `JWT_SECRET`.

## Deploy ke Vercel

Proyek ini di-deploy sebagai **satu proyek Vercel**: frontend statis + API Express sebagai serverless function (`api/index.js`), diatur oleh `vercel.json`.

1. **Database**: Vercel tidak bisa memakai MySQL `localhost`. Pindahkan database ke layanan MySQL hosting (misalnya Aiven, Railway, Clever Cloud, atau PlanetScale), lalu impor skema dan datanya.
2. **Push kode** ke GitHub (repo `origin` sudah ada).
3. Di [vercel.com](https://vercel.com) buka **Add New → Project**, pilih repo ini, lalu **Import**.
4. Framework Preset: **Other**. Build Command dan Output Directory sudah diambil dari `vercel.json` (frontend di-build dari `web_umkm/`).
5. Tambahkan **Environment Variables**:
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` → kredensial database hosting
   - `JWT_SECRET` → string acak panjang
   - `CORS_ORIGIN` → alamat hasil deploy, misalnya `https://nama-proyek.vercel.app`
6. Klik **Deploy**. Frontend dan API akan tersedia di domain yang sama (`/` dan `/api/...`).

Catatan:
- `VITE_API_URL` tidak perlu diisi: di produksi frontend otomatis memakai `/api` pada domain yang sama.
- Setelah deploy, buat admin dengan menjalankan `node buat-admin.js <username> <password>` di mesin lokal yang `.env`-nya mengarah ke database hosting.
- Jangan commit `.env` (sudah diabaikan oleh `.gitignore`).
