
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const fs = require("fs");
const path = require("path");

const sessions = new Map();

async function generatePairingCode(number) {
  number = String(number).replace(/\D/g, "");

  if (number.length < 10 || number.length > 15) {
    throw new Error("Invalid phone number");
  }

  const sessionId = number;
  const authDir = path.join(__dirname, "sessions", sessionId);

  fs.mkdirSync(authDir, { recursive: true });

  const { state, saveCreds } =
    await useMultiFileAuthState(authDir);

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["SHERRI MD", "Chrome", "1.0.0"],
    printQRInTerminal: false,
    markOnlineOnConnect: false
  });

  sessions.set(sessionId, sock);

  sock.ev.on("creds.update", saveCreds);

  return new Promise((resolve, reject) => {
    let finished = false;

    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        reject(new Error("Pairing code timeout"));
      }
    }, 60000);

    sock.ev.on("connection.update", async (update) => {
      if (
        update.connection === "close" &&
        !finished
      ) {
        finished = true;
        clearTimeout(timer);
        reject(new Error("WhatsApp connection closed"));
      }
    });

    const requestCode = async () => {
      try {
        if (!sock.authState.creds.registered) {
          const code = await sock.requestPairingCode(number);

          if (!finished) {
            finished = true;
            clearTimeout(timer);
            resolve(code);
          }
        } else {
          finished = true;
          clearTimeout(timer);
          resolve("ALREADY_PAIRED");
        }
      } catch (error) {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          reject(error);
        }
      }
    };

    setTimeout(requestCode, 3000);
  });
}

module.exports = { generatePairingCode };
