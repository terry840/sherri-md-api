
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    name: "SHERRI MD API",
    status: "online",
    backend: "not_configured",
    endpoints: 3,
    message: "API statistics endpoint is working"
  });
}
