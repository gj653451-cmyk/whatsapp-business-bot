const form = document.getElementById("form");
const textInput = document.getElementById("text");
const apiKeyInput = document.getElementById("apiKey");
const chat = document.getElementById("chat");
const statusEl = document.getElementById("status");

const MODEL_NAME = "gemini-3.5-flash-lite";
const STORAGE_KEY = "nadya_gemini_key";
const history = [];

const savedKey = localStorage.getItem(STORAGE_KEY);
if (savedKey && apiKeyInput) {
  apiKeyInput.value = savedKey;
}

function cleanApiKey(rawKey) {
  return (rawKey || "").replace(/[\s\r\n]+/g, "").trim();
}

function addMsg(text, who) {
  const div = document.createElement("div");
  div.className = `msg ${who}`;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

function clearChat() {
  history.length = 0;
  chat.innerHTML = "";
  addMsg("Chat imefutwa. Tuma ujumbe mpya kwa Agent Nadya (au andika /clear).", "bot");
}

apiKeyInput?.addEventListener("change", () => {
  const cleaned = cleanApiKey(apiKeyInput.value);
  apiKeyInput.value = cleaned;
  if (cleaned) {
    localStorage.setItem(STORAGE_KEY, cleaned);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const text = textInput.value.trim();
  const key = cleanApiKey(apiKeyInput.value);
  apiKeyInput.value = key;

  if (!text) return;

  if (text.toLowerCase() === "/clear") {
    textInput.value = "";
    clearChat();
    return;
  }

  addMsg(text, "user");
  textInput.value = "";

  if (!key) {
    addMsg("Weka Gemini API Key halali juu kwanza.", "bot");
    return;
  }

  localStorage.setItem(STORAGE_KEY, key);

  history.push({
    role: "user",
    parts: [{ text }]
  });

  const pending = addMsg("...", "bot");
  statusEl.textContent = "anaandika...";

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${encodeURIComponent(key)}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [
            {
              text: "Wewe ni Agent Nadya. Jibu kwa ufupi, kwa ufasaha, na kwa Kiswahili."
            }
          ]
        },
        contents: history.slice(-12)
      })
    });

    const data = await res.json();

    if (!res.ok) {
      history.pop();
      const apiMsg = data?.error?.message || `HTTP ${res.status}`;
      pending.textContent = `Hitilafu: ${apiMsg}`;
      return;
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("")
        .trim() || "Hakuna jibu.";

    history.push({
      role: "model",
      parts: [{ text: reply }]
    });

    pending.textContent = reply;
  } catch {
    history.pop();
    pending.textContent = "Imeshindwa kuunganisha na AI. Kagua intaneti yako.";
  } finally {
    statusEl.textContent = "Tayari";
  }
});
