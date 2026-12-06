
const express = require("express");
const cors = require("cors");
const { generatePairingCode } = require("./pair");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let requests = 0;
const startedAt = Date.now();
const limits = new Map();

// Basic per-IP rate limit
app.use("/api/pair", (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const record = limits.get(ip) || {
    count: 0,
    reset: now + 15 * 60 * 1000
  };

  if (now > record.reset) {
    record.count = 0;
    record.reset = now + 15 * 60 * 1000;
  }

  if (record.count >= 5) {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Try again later."
    });
  }

  record.count++;
  limits.set(ip, record);
  next();
});

app.use((req, res, next) => {
  requests++;
  next();
});

app.get("/", (req, res) => {
  res.json({
    name: "SHERRI MD API",
    status: "online",
    version: "1.0.0"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "online"
  });
});

app.get("/api/stats", (req, res) => {
  res.json({
    success: true,
    requests,
    uptime: Math.floor((Date.now() - startedAt) / 1000)
  });
});

app.get("/api/pair", async (req, res) => {
  const number = String(req.query.number || "")
    .replace(/\D/g, "");

  if (number.length < 10 || number.length > 15) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid number with country code."
    });
  }

  try {
    const code = await generatePairingCode(number);

    res.json({
      success: true,
      number,
      code
    });
  } catch (error) {
    console.error("Pairing error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to generate pairing code. Try again."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SHERRI MD API running on port ${PORT}`);
});
