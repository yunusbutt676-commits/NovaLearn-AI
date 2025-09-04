from fastapi import APIRouter
from app.schemas.summarize_schema import SummarizeRequest, SummarizeResponse
from app.services.llm_service import generate_summary

router = APIRouter()

@router.post("/", response_model=SummarizeResponse)
async def summarize_endpoint(request: SummarizeRequest):
    summary = generate_summary(request.text)

    # If generate_summary returns a list, join it into text
    if isinstance(summary, list):
        summary_text = "\n- " + "\n- ".join(summary)
    else:
        summary_text = str(summary)

    return SummarizeResponse(result=summary_text)
