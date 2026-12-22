from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from api.bot_connection import router as bot_router

app = FastAPI(title="Agent Nadya")
app.include_router(bot_router)

ui_dir = Path(__file__).resolve().parent / "ui"
app.mount("/", StaticFiles(directory=ui_dir, html=True), name="ui")
