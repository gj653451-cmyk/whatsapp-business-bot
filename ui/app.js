const form = document.getElementById("chatForm");
const promptInput = document.getElementById("prompt");
const apiKeyInput = document.getElementById("apiKey");
const messages = document.getElementById("messages");
const connStatus = document.getElementById("connStatus");

function addMsg(text, who) {
  const el = document.createElement("div");
  el.className = `bubble ${who}`;
  el.textContent = text;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return el;
}

async function checkConnection() {
  try {
    const res = await fetch("/api/status");
    const data = await res.json();
    connStatus.textContent = data.connected ? "Connected (/api)" : "Disconnected";
  } catch {
    connStatus.textContent = "Preview tu (washa Python server kwa /api)";
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = promptInput.value.trim();
  if (!text) return;

  addMsg(text, "user");
  promptInput.value = "";
  const pending = addMsg("...", "bot");

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        provider: "gemini",
        api_key: apiKeyInput.value.trim() || null,
      }),
    });
    const data = await res.json();
    pending.textContent = data.reply || "Hakuna jibu.";
  } catch {
    pending.textContent = "Imeshindwa kufika /api/chat. Hakikisha server ya Python inaendesha.";
  }
});

checkConnection();
