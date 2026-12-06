
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const fs = require("fs");
const path = require("path");

const sessions = new Map();
const pending = new Map();

const SESSION_DIR =
  process.env.SESSION_DIR ||
  path.join(__dirname, "sessions");

async function generatePairingCode(number) {
  number = String(number).replace(/\D/g, "");

  if (number.length < 10 || number.length > 15) {
    throw new Error("Invalid phone number");
  }

  if (pending.has(number)) {
    throw new Error("Pairing request already in progress");
  }

  if (sessions.has(number)) {
    throw new Error("Session already exists");
  }

  pending.set(number, true);

  const authDir = path.join(SESSION_DIR, number);
  fs.mkdirSync(authDir, { recursive: true });

  let sock;

  try {
    const { state, saveCreds } =
      await useMultiFileAuthState(authDir);

    if (state.creds.registered) {
      throw new Error("Number is already paired");
    }

    sock = makeWASocket({
      auth: state,
      logger: pino({ level: "silent" }),
      browser: ["SHERRI MD", "Chrome", "1.0.0"],
      printQRInTerminal: false,
      markOnlineOnConnect: false
    });

    sock.ev.on("creds.update", saveCreds);

    sessions.set(number, sock);

    const code = await sock.requestPairingCode(number);

    return {
      code,
      number
    };

  } catch (error) {
    if (sock) {
      sessions.delete(number);
      try {
        sock.end(undefined);
      } catch (_) {}
    }

    throw error;

  } finally {
    pending.delete(number);
  }
}

module.exports = {
  generatePairingCode,
  sessions
};
