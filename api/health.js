
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    name: "SHERRI MD API",
    status: "online",
    version: "1.0.0",
    platform: "Vercel"
  });
}
