from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.models.schemas import TranscribeResponse
from app.services.whisper_service import WhisperService
from app.config import settings

router = APIRouter(prefix="/api", tags=["transcribe"])

def get_whisper_service() -> WhisperService:
    return WhisperService()

@router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(
    audio: UploadFile = File(...),
    service: WhisperService = Depends(get_whisper_service)
):
    try:
        content = await audio.read()
        
        max_bytes = settings.max_audio_mb * 1024 * 1024
        if len(content) > max_bytes:
            raise HTTPException(status_code=413, detail=f"Audio file is too large. Max size is {settings.max_audio_mb}MB.")
            
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="Empty audio file received.")

        # Perform transcription
        transcription = service.transcribe_audio(content)
        
        return TranscribeResponse(input_text=transcription)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription error: {str(e)}")
