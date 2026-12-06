
const express = require("express");
const cors = require("cors");
const pino = require("pino");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const logger = pino({ level: "silent" });

let requests = 0;
const startedAt = Date.now();

app.use((req, res, next) => {
  requests++;
  next();
});

// Home route
app.get("/", (req, res) => {
  res.json({
    name: "SHERRI MD API",
    status: "online",
    version: "1.0.0",
    endpoints: [
      "/api/health",
      "/api/stats",
      "/api/pair"
    ]
  });
});

// Health route
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "online",
    message: "SHERRI MD API is running"
  });
});

// Stats route
app.get("/api/stats", (req, res) => {
  res.json({
    success: true,
    requests,
    uptime: Math.floor((Date.now() - startedAt) / 1000)
  });
});

// Pair route placeholder
app.get("/api/pair", (req, res) => {
  res.status(501).json({
    success: false,
    message: "Pairing engine will be added in the next step"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SHERRI MD API running on port ${PORT}`);
});
