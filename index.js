import express from "express";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || "";
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID || "";

const FAQ = {
  bei: "Bei inategemea kifurushi unachohitaji. Tuambie unataka huduma gani nikupatie maelezo.",
  namba: "Namba yetu ya mawasiliano ni +255759032921.",
  saa: "Tunapatikana kila siku kuanzia saa 2:00 asubuhi hadi saa 3:00 usiku (EAT).",
};

function matchFaq(text) {
  const clean = text.toLowerCase().trim();
  for (const key of Object.keys(FAQ)) {
    if (clean.includes(key)) return FAQ[key];
  }
  return null;
}

async function askGemini(prompt) {
  if (!GEMINI_API_KEY) {
    return "Asante kwa ujumbe wako. Agent Nadya atawasiliana nawe hivi punde.";
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Wewe ni Agent Nadya, msaidizi wa WhatsApp wa Kiswahili. Jibu kwa ufupi, heshima, na kwa vitendo: ${prompt}`,
              },
            ],
          },
        ],
      }),
    }
  );

  const data = await res.json().catch(() => ({}));
  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    "Samahani, nimepokea ujumbe wako. Tafadhali jaribu tena baada ya muda mfupi."
  );
}

async function sendWhatsAppReply(to, bodyText) {
  if (!WHATSAPP_TOKEN || !PHONE_NUMBER_ID) return;

  await fetch(
    `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        text: { body: bodyText.slice(0, 1000) },
      }),
    }
  );
}

// 1. Webhook verification (GET)
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.status(403).send("Forbidden");
});

// 2. Incoming WhatsApp message (POST)
app.post("/webhook", async (req, res) => {
  const message =
    req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  const from = message?.from;
  const text = message?.text?.body;

  if (from && text) {
    const reply = matchFaq(text) || (await askGemini(text));
    await sendWhatsAppReply(from, reply);
  }

  return res.status(200).send("EVENT_RECEIVED");
});

app.get("/", (_req, res) => {
  res.status(200).send("Whatapp_bot (Agent Nadya) is running");
});

app.listen(PORT, () => {
  console.log(`Whatapp_bot listening on port ${PORT}`);
});
