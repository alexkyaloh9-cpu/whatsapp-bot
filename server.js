const express = require("express");
const {
  default: makeWASocket,
  useMultiFileAuthState
} = require("@whiskeysockets/baileys");
const pino = require("pino");

const app = express();
const PORT = process.env.PORT || 3000;

// ===== START BOT =====
async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth");

  const sock = makeWASocket({
    logger: pino({ level: "silent" }),
    auth: state
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, qr }) => {
    if (qr) console.log("📱 Scan QR:\n", qr);

    if (connection === "open") {
      console.log("✅ Bot is online!");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;

    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      "";

    console.log("📩", text);

    // ===== MENU =====
    if (text === "!menu") {
      return sock.sendMessage(from, {
        text: `🤖 BOT READY

!hi
!time
!truth
!dare`
      });
    }

    if (text === "!hi") {
      return sock.sendMessage(from, { text: "👋 Hello!" });
    }

    if (text === "!time") {
      return sock.sendMessage(from, {
        text: new Date().toLocaleString()
      });
    }

    if (text === "!truth") {
      return sock.sendMessage(from, {
        text: "😈 What is your biggest secret?"
      });
    }

    if (text === "!dare") {
      return sock.sendMessage(from, {
        text: "🔥 Send a voice note saying I love you"
      });
    }
  });
}

// ===== BASIC SERVER =====
app.get("/", (req, res) => {
  res.send("🤖 WhatsApp Bot Running");
});

app.listen(PORT, () => {
  console.log("🌐 Server running on port", PORT);
});

// START BOT
startBot();