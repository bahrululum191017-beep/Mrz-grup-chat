module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ msg: "gunakan POST" });
  const body = req.body;
  if (!Buffer.isBuffer(body) || !body.length) return res.status(400).json({ msg: "gambar kosong" });
  try {
    const form = new FormData();
    form.append("file", new Blob([body], { type: "image/jpeg" }), "foto.jpg");
    const r = await fetch("https://tmpfiles.org/api/v1/upload", { method: "POST", body: form });
    const url = (await r.json()).data?.url;
    if (!url) throw new Error();
    res.status(200).json({ url: url.replace(/^https?:\/\/tmpfiles\.org\//, "https://tmpfiles.org/dl/") });
  } catch {
    res.status(502).json({ msg: "upload ke tmpfiles gagal" });
  }
};
