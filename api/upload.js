module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ msg: "gunakan POST" });
  const body = req.body;
  if (!Buffer.isBuffer(body) || !body.length) return res.status(400).json({ msg: "gambar kosong" });
  const foto = new Blob([body], { type: "image/jpeg" });
  try {
    const form = new FormData();
    form.append("reqtype", "fileupload");
    form.append("time", "1h");
    form.append("fileToUpload", foto, "foto.jpg");
    const r = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", { method: "POST", body: form });
    const url = (await r.text()).trim();
    if (r.ok && url.startsWith("https://")) return res.status(200).json({ url });
  } catch {}
  try {
    const form = new FormData();
    form.append("files[]", foto, "foto.jpg");
    const r = await fetch("https://uguu.se/upload", { method: "POST", body: form });
    const url = (await r.json()).files?.[0]?.url;
    if (url) return res.status(200).json({ url });
  } catch {}
  res.status(502).json({ msg: "upload foto gagal" });
};
