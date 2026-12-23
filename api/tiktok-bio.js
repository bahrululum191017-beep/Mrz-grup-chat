module.exports = async (req, res) => {
  const name = String(req.query.username || "");
  if (!/^[\w.]{1,30}$/.test(name)) return res.status(400).json({ msg: "username tidak valid" });
  try {
    const r = await fetch("https://www.tiktok.com/@" + name, {
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36" }
    });
    if (!r.ok) return res.status(502).json({ msg: "TikTok menolak, status " + r.status });
    const m = (await r.text()).match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    const user = m && JSON.parse(m[1]).__DEFAULT_SCOPE__?.["webapp.user-detail"]?.userInfo?.user;
    if (!user) return res.status(502).json({ msg: "data profil tidak terbaca" });
    res.status(200).json({ data: { user: { signature: user.signature || "" } } });
  } catch {
    res.status(502).json({ msg: "server tidak bisa membaca TikTok" });
  }
};
