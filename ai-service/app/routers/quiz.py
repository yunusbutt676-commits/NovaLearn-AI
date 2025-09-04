from fastapi import APIRouter
from app.schemas.quiz_schema import QuizRequest, QuizResponse
from app.services.llm_service import generate_quiz

router = APIRouter()

@router.post("/", response_model=QuizResponse)
async def quiz_endpoint(request: QuizRequest):
    questions = generate_quiz(request.topic, request.num_questions)

    formatted = "\n\n".join(
        f"{i+1}. {q['question']}\nOptions: {', '.join(q['options'])}\nAnswer: {q['answer']}"
        for i, q in enumerate(questions)
    )

    return QuizResponse(result=formatted)
