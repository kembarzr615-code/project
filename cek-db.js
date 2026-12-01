import { pool } from "./src/db.js";

const tabel = ["packages", "package_features", "highlights", "inquiries", "orders", "customers", "admins"];

try {
  for (const t of tabel) {
    try {
      const [kolom] = await pool.query(`DESCRIBE \`${t}\``);
      console.log(`\n== ${t} ==`);
      console.log(kolom.map((k) => `${k.Field} (${k.Type})`).join(", "));
    } catch (e) {
      console.log(`\n== ${t} == GAGAL: ${e.code || ""} ${e.message || e.errors?.[0]?.message || e}`);
    }
  }
} finally {
  await pool.end();
}