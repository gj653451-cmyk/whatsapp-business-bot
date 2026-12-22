from brain.ai.ai_client import call_ai


def run_nadya_brain(message: str, provider: str = "gemini", api_key: str | None = None) -> str:
    clean_msg = (message or "").strip()
    if not clean_msg:
        return "Andika ujumbe kwanza."

    if clean_msg.lower() in {"/reset", "reset"}:
        return "Muktadha wa majaribio umefutwa. Tuma ujumbe mpya kwa Agent Nadya."

    guided_prompt = f"Mtumiaji amesema: {clean_msg}"
    return call_ai(prompt=guided_prompt, provider=provider, api_key=api_key)
