import os
import sys
from app.config import settings
from app.services.whisper_service import WhisperService

def test():
    print("Testing Whisper Service initialization...")
    try:
        # Override env vars for test if needed
        os.environ["GEMINI_API_KEY"] = settings.gemini_api_key
        
        service = WhisperService()
        print("WhisperService initialized successfully!")
        
        # Test with a dummy empty/fake audio content or just check initialization
        print("Creating dummy WebM file...")
        dummy_webm = b"RIFF\x24\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x80\x3e\x00\x00\x00\x7d\x00\x00\x02\x00\x10\x00data\x00\x00\x00\x00"
        
        try:
            print("Running transcription on dummy file...")
            text = service.transcribe_audio(dummy_webm)
            print(f"Transcription finished! Output text: '{text}'")
        except Exception as ex:
            print(f"Transcription failed: {ex}")
            
    except Exception as e:
        print(f"Initialization failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    # Add parent directory to path so app imports work
    sys.path.append(os.path.abspath(os.path.dirname(__file__)))
    test()
