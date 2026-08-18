from pydantic import BaseModel, Field

class TutorRequest(BaseModel):
    input_text: str = Field(..., max_length=1000, description="Hinglish or English input text")

class TutorResponse(BaseModel):
    original_input: str
    english: str
    explanation: str
    is_correct: bool = Field(..., description="Whether the input was correct/natural English")

class TranscribeResponse(BaseModel):
    input_text: str
    confidence: str = "high"
