// Entry point serverless Vercel: seluruh API Express ditangani satu function.
// Permintaan /api/* diarahkan ke sini lewat rewrites di vercel.json.
import app from "../src/server.js";

export default app;
