from fastapi import APIRouter
from pydantic import BaseModel
from brain.main.nadya_brain import run_nadya_brain

router = APIRouter(prefix="/api", tags=["bot-connection"])


class ChatRequest(BaseModel):
    message: str
    provider: str = "gemini"
    api_key: str | None = None


@router.get("/status")
def bot_status():
    return {
        "bot": "Agent Nadya",
        "connected": True,
        "chain": "ui/js -> api -> brain/main -> brain/ai",
    }


@router.post("/chat")
def chat_with_nadya(payload: ChatRequest):
    reply = run_nadya_brain(
        message=payload.message,
        provider=payload.provider,
        api_key=payload.api_key,
    )
    return {"bot": "Agent Nadya", "reply": reply}
