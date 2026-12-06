
const express = require("express");
const cors = require("cors");

const {
  generatePairingCode,
  sessions
} = require("./pair");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

let totalRequests = 0;

app.use((req, res, next) => {
  totalRequests++;
  next();
});

// Home
app.get("/", (req, res) => {
  res.json({
    success: true,
    name: "SHERRI MD API",
    status: "online",
    version: "1.0.0",
    endpoints: [
      "/api/health",
      "/api/stats",
      "/api/pair?number=923XXXXXXXXX"
    ]
  });
});

// Health
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "online",
    service: "SHERRI MD API"
  });
});

// Stats
app.get("/api/stats", (req, res) => {
  res.json({
    success: true,
    requests: totalRequests,
    activeSessions: sessions.size,
    uptime: Math.floor(process.uptime())
  });
});

// Pairing
app.get("/api/pair", async (req, res) => {
  const number = String(req.query.number || "")
    .replace(/\D/g, "");

  if (number.length < 10 || number.length > 15) {
    return res.status(400).json({
      success: false,
      message: "Valid phone number with country code required"
    });
  }

  try {
    const result = await generatePairingCode(number);

    return res.json({
      success: true,
      number: result.number,
      code: result.code,
      message: "Pairing code generated successfully"
    });

  } catch (error) {
    console.error("Pairing error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("SHERRI MD API running on port " + PORT);
});
