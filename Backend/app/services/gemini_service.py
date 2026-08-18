import google.generativeai as genai
from app.config import settings
from app.models.schemas import TutorResponse
import json

class GeminiTutorService:
    def __init__(self):
        genai.configure(api_key=settings.gemini_api_key)
        self.model = genai.GenerativeModel("gemini-3.5-flash")

    def get_tutor_response(self, input_text: str) -> TutorResponse:
        prompt = (
            "You are SpeakSaathi, a patient, encouraging, and friendly English speaking tutor for Hindi/Hinglish speakers.\n"
            "The user will provide input in Romanized Hindi/Hinglish (e.g. 'Main aaj market ja raha hoon'), "
            "incorrect/broken English (e.g. 'I is going to market'), "
            "correct/natural English (e.g. 'I am going to the market'), or a mix of both.\n\n"
            "Your tasks are:\n"
            "1. Analyze the input. If it is Romanized Hindi/Hinglish, translate it into natural, conversational, everyday English.\n"
            "2. If it is English and contains mistakes (spelling, grammar, or awkward phrasing), correct it to natural, standard English.\n"
            "3. If it is already correct English, keep it as is, confirm it's correct, and praise the user. You can suggest a small alternative phrasing or vocabulary choice if helpful.\n"
            "4. Determine if the input was already correct, natural English (is_correct = true). If it was Hinglish/Hindi or incorrect English, set is_correct = false.\n"
            "5. Provide a brief explanation (1-2 sentences) of what changed and why (or why it is correct, if is_correct is true). Use simple, easy-to-understand language.\n\n"
            f"User Input: \"{input_text}\""
        )

        response = self.model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json",
                response_schema=TutorResponse,
                temperature=0.3
            )
        )
        
        try:
            data = json.loads(response.text)
            return TutorResponse(**data)
        except Exception as e:
            raise ValueError(f"Failed to parse Gemini response: {e}. Raw response: {response.text}")
