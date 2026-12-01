import bcrypt from "bcryptjs";
import { pool } from "./src/db.js";

const [, , username, password] = process.argv;
if (!username || !password) {
  console.log("Pemakaian: node buat-admin.js <username> <password>");
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO admins (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = VALUES(password)",
    [username, hash]
  );
  console.log(`Admin "${username}" siap dipakai.`);
} finally {
  await pool.end();
}