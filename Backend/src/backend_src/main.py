import logging
from fastapi import FastAPI
from src.backend_src.api.chat import router as chat_router
from src.backend_src.config.backend_settings import Settings
from fastapi.middleware.cors import CORSMiddleware

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)

app = FastAPI()
app.include_router(chat_router)

origins = [
    "http://localhost:5173",
    # Add more origins here
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

settings = Settings()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "src.backend_src.main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
    )