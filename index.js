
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
const VERIFY_TOKEN = process.env.META_VERIFY_TOKEN;

let totalRequests = 0;

app.use((req, res, next) => {
  totalRequests++;
  next();
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    name: "SHERRI MD API",
    status: "online",
    version: "1.1.0",
    endpoints: ["/api/health", "/api/stats", "/webhook"]
  });
});

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "online" });
});

app.get("/api/stats", (req, res) => {
  res.json({
    success: true,
    requests: totalRequests,
    activeSessions: sessions.size,
    uptime: Math.floor(process.uptime())
  });
});

app.get("/api/pair", async (req, res) => {
  const number = String(req.query.number || "").replace(/\D/g, "");

  if (number.length < 10 || number.length > 15) {
    return res.status(400).json({
      success: false,
      message: "Valid phone number required"
    });
  }

  try {
    const result = await generatePairingCode(number);
    res.json({
      success: true,
      number: result.number,
      code: result.code
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Meta webhook verification
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

// Instagram webhook notifications
app.post("/webhook", (req, res) => {
  console.log("Instagram webhook:", JSON.stringify(req.body));
  return res.sendStatus(200);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("SHERRI MD API running on port " + PORT);
});
