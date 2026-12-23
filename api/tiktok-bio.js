module.exports = async (req, res) => {
  const name = String(req.query.username || "");
  if (!/^[\w.]{1,30}$/.test(name)) return res.status(400).json({ msg: "username tidak valid" });
  try {
    const r = await fetch("https://www.tikwm.com/api/user/info?unique_id=" + encodeURIComponent("@" + name));
    if (!r.ok) return res.status(502).json({ msg: "tikwm menolak, status " + r.status });
    res.status(200).json(await r.json());
  } catch {
    res.status(502).json({ msg: "server tidak bisa menghubungi tikwm" });
  }
};
