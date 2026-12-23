// Vercel Function: skip link sfl.gl, khusus role owner/admin
const FIREBASE_KEY = "AIzaSyAnJRMU2h1oATlFYZx33uj3wktMayEjA98"; // key web Firebase (memang publik)
const PROJECT = "tes-aja-6f691";

export default async function handler(req, res) {
  const kirim = (code, body) => res.status(code).json(body);
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    if (!token) return kirim(401, { error: "login dulu" });

    const a = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_KEY, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ idToken: token })
    });
    const uid = a.ok && (await a.json()).users?.[0]?.localId;
    if (!uid) return kirim(401, { error: "sesi login tidak valid" });

    const d = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/users/${uid}`, {
      headers: { authorization: "Bearer " + token }
    });
    const role = d.ok && (await d.json()).fields?.role?.stringValue;
    if (!["owner", "admin"].includes(role)) return kirim(403, { error: "khusus Premium" });

    let target;
    try { target = new URL(req.query.url); } catch { return kirim(400, { error: "link tidak valid" }); }
    if (!["sfl.gl", "www.sfl.gl"].includes(target.hostname)) return kirim(400, { error: "hanya untuk link sfl.gl" });

    if (!process.env.CLOUD_KEY) return kirim(500, { error: "CLOUD_KEY belum diisi di Vercel" });
    const api = new URL("https://api-cloud.my.id/bypass/skiplink");
    api.searchParams.set("url", target.href);
    api.searchParams.set("apikey", process.env.CLOUD_KEY);
    const r = await fetch(api);
    if (r.status === 401) return kirim(502, { error: "API key ditolak api-cloud (401)" });
    if (!r.ok) return kirim(502, { error: "api-cloud status " + r.status });
    return kirim(200, await r.json());
  } catch {
    return kirim(502, { error: "server skip link gagal" });
  }
}
