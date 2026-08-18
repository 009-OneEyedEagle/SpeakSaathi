import os
import subprocess
import tempfile
import re
import static_ffmpeg
from faster_whisper import WhisperModel
import google.generativeai as genai
from app.config import settings

# Register the bundled ffmpeg binaries on PATH (required on Render / cloud hosts)
static_ffmpeg.add_paths()

class WhisperService:
    _instance = None

    def __new__(cls, *args, **kwargs):
        if not cls._instance:
            cls._instance = super(WhisperService, cls).__new__(cls, *args, **kwargs)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if self._initialized:
            return
        
        print(f"Loading Whisper model '{settings.whisper_model_size}' on '{settings.whisper_device}' ({settings.whisper_compute_type})...")
        self.model = WhisperModel(
            settings.whisper_model_size,
            device=settings.whisper_device,
            compute_type=settings.whisper_compute_type
        )
        print("Whisper model loaded successfully.")
        
        # Configure Gemini for transliteration fallback
        genai.configure(api_key=settings.gemini_api_key)
        self.gemini_model = genai.GenerativeModel("gemini-3.5-flash")
        
        self._initialized = True

    def _convert_to_wav(self, audio_bytes: bytes) -> str:
        # Create temp files
        temp_input = tempfile.NamedTemporaryFile(delete=False, suffix=".webm")
        temp_input.write(audio_bytes)
        temp_input.close()

        temp_output_path = temp_input.name + ".wav"

        try:
            cmd = [
                "ffmpeg",
                "-y",
                "-nostdin",
                "-i", temp_input.name,
                "-ar", "16000",
                "-ac", "1",
                temp_output_path
            ]
            subprocess.run(
                cmd,
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True
            )
            return temp_output_path
        except Exception as e:
            if os.path.exists(temp_output_path):
                os.unlink(temp_output_path)
            raise RuntimeError(f"FFmpeg conversion failed: {e}")
        finally:
            if os.path.exists(temp_input.name):
                os.unlink(temp_input.name)

    def _has_devanagari(self, text: str) -> bool:
        # Unicode range for Devanagari is U+0900 to U+097F
        return bool(re.search(r"[\u0900-\u097f]", text))

    def _transliterate_to_roman(self, text: str) -> str:
        prompt = (
            "You are a helper that transliterates Devanagari script (Hindi) into Romanized Hinglish (Hindi written in the Latin alphabet).\n"
            "If the input is already in the Latin alphabet (English or Romanized Hinglish), output it exactly as is.\n"
            "Convert Devanagari script to standard Romanized Hinglish spelling (e.g., 'तुम कहाँ जा रहे हो' to 'tum kahaan ja rahe ho').\n"
            "Do NOT translate the meaning to English. Only convert the characters/pronunciation to the Latin alphabet.\n"
            "Output ONLY the final transliterated text. No explanation, no intro, no extra characters.\n\n"
            f"Input: {text}"
        )
        
        try:
            response = self.gemini_model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Gemini transliteration failed: {e}")
            return text  # Fallback to Devanagari if transliteration fails

    def transcribe_audio(self, audio_bytes: bytes) -> str:
        wav_path = self._convert_to_wav(audio_bytes)
        try:
            # Let Whisper auto-detect language
            segments, info = self.model.transcribe(wav_path, beam_size=5)
            transcription = " ".join([segment.text for segment in segments]).strip()
            
            # If the transcription contains Devanagari, transliterate it
            if self._has_devanagari(transcription):
                transcription = self._transliterate_to_roman(transcription)
                
            return transcription
        finally:
            if os.path.exists(wav_path):
                os.unlink(wav_path)
