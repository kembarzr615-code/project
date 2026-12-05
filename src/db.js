import { readFileSync } from "node:fs";
import mysql from "mysql2/promise";
import "dotenv/config";

// Database hosting (TiDB Cloud, Aiven, dll.) mewajibkan koneksi terenkripsi.
// Set DB_SSL=true di .env / Environment Variables untuk mengaktifkannya.
// DB_SSL_CA opsional: isi dengan isi sertifikat PEM, atau path file CA.
function sslConfig() {
  if (process.env.DB_SSL !== "true") return undefined;
  const cfg = { minVersion: "TLSv1.2" };
  const ca = process.env.DB_SSL_CA;
  if (ca) cfg.ca = ca.includes("BEGIN CERTIFICATE") ? ca : readFileSync(ca, "utf8");
  return cfg;
}

const ssl = sslConfig();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl,
  connectTimeout: 10000,
  waitForConnections: true,
  connectionLimit: 10,
});