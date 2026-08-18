from fastapi import APIRouter, HTTPException, Depends
from app.models.schemas import TutorRequest, TutorResponse
from app.services.gemini_service import GeminiTutorService

router = APIRouter(prefix="/api", tags=["tutor"])

# Dependency to get Gemini service instance
def get_gemini_service() -> GeminiTutorService:
    return GeminiTutorService()

@router.post("/tutor", response_model=TutorResponse)
def get_tutor_feedback(
    request: TutorRequest,
    service: GeminiTutorService = Depends(get_gemini_service)
):
    try:
        if not request.input_text.strip():
            raise HTTPException(status_code=400, detail="Input text cannot be empty.")
            
        feedback = service.get_tutor_response(request.input_text)
        return feedback
    except ValueError as ve:
        raise HTTPException(status_code=502, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tutor service error: {str(e)}")
