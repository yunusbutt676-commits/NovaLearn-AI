from pydantic import BaseModel

class QuizRequest(BaseModel):
    topic: str
    num_questions: int = 5

class QuizResponse(BaseModel):
    result: str   # plain text instead of JSON array
