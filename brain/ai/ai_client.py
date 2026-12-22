import os
import json
import urllib.request


def call_ai(prompt: str, provider: str = "gemini", api_key: str | None = None) -> str:
    provider = (provider or "gemini").lower()
    key = (api_key or os.getenv("GEMINI_API_KEY") or "").strip()

    if not key:
        return "Weka GEMINI_API_KEY (au API key kwenye UI) ili Agent Nadya ajibu."

    if provider == "gemini":
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"gemini-2.5-flash:generateContent?key={key}"
        )
        body = {
            "system_instruction": {
                "parts": [
                    {
                        "text": "Wewe ni Agent Nadya. Jibu kwa ufupi, kwa ufasaha, na kwa Kiswahili."
                    }
                ]
            },
            "contents": [{"parts": [{"text": prompt}]}],
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = json.loads(resp.read().decode("utf-8"))

        candidates = data.get("candidates") or []
        parts = (candidates[0].get("content") or {}).get("parts") or []
        return (parts[0].get("text") or "Hakuna jibu.").strip()

    return f"Provider '{provider}' bado haijaunganishwa kwenye ai_client.py."
