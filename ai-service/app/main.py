from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import chat, quiz, summarize

app = FastAPI(
    title="NovaLearn-AI Service",
    description="AI-powered endpoints for chatbot, quizzes, and summarization",
    version="1.0.0"
)

# CORS middleware
origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(chat.router, prefix="/ai/chat", tags=["AI Chat"])
app.include_router(quiz.router, prefix="/ai/quiz", tags=["Quiz Generator"])
app.include_router(summarize.router, prefix="/ai/summarize", tags=["Summarizer"])

@app.get("/")
def root():
    return {"message": "Welcome to NovaLearn AI Service 🚀"}
