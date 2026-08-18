# SpeakSaathi — AI English Speaking Tutor

**SpeakSaathi** (*Saathi* meaning companion in Hindi) is a friendly, single-page English speaking tutor app designed specifically for Hindi/Hinglish speakers. It allows users to type or record voice input in Romanized Hindi (Hinglish) and receive the natural conversational English translation along with a brief, helpful explanation of the grammar changes.

---

## 🚀 Key Features

*   **Hinglish-First Input:** Type or speak natural Romanized Hindi (e.g., *"Tum kab ja rahe ho"*).
*   **Dual Modes:** Toggle easily between **Voice Mode** (speech-to-text) and **Text Mode**.
*   **Voice Review Step:** Record audio, view the transcribed Hinglish text, edit it if necessary, and then request improvements.
*   **AI Tutor Engine:** Powered by Google's **Gemini API** (`gemini-2.0-flash`), which translates and explains grammar corrections rather than just translating literally.
*   **Built-in TTS:** Integrated browser `SpeechSynthesis` to read responses aloud using English (US/India) voices.
*   **Senior-Friendly UI:** Designed with high contrast, clear font hierarchies (20px base), and large interactive elements (min-height 56px).

---

## 📁 Folder Structure

```text
English Speaking/
├── Frontend/
│   ├── index.html              # Single-page application shell
│   ├── css/
│   │   ├── variables.css       # Design tokens (colors, sizes, fonts)
│   │   └── styles.css          # Layout, components, and animations
│   ├── js/
│   │   ├── app.js              # Application init and mode orchestration
│   │   ├── api.js              # Fetch client for backend API endpoints
│   │   ├── audio.js            # MediaRecorder voice input handling
│   │   ├── tts.js              # Browser SpeechSynthesis wrapper
│   │   └── ui.js               # UI updates, states, and loaders
│   └── assets/
│       ├── logo.svg            # SpeakSaathi brand icon
│       └── favicon.svg         # Favicon asset
│
├── Backend/
│   ├── app/
│   │   ├── main.py             # FastAPI entry, CORS, and static file mounting
│   │   ├── config.py           # Configuration loading via pydantic-settings
│   │   ├── routers/
│   │   │   ├── transcribe.py   # Voice transcription router (POST /api/transcribe)
│   │   │   └── tutor.py        # Gemini translation router (POST /api/tutor)
│   │   ├── services/
│   │   │   ├── whisper_service.py # faster-whisper singleton manager
│   │   │   └── gemini_service.py  # Gemini API interaction logic
│   │   └── models/
│   │       └── schemas.py      # Request/response validation schemas
│   ├── requirements.txt        # Python backend dependencies
│   ├── .env                    # Local environment secrets (ignored by Git)
│   ├── .env.example            # Environment variables template
│   └── .gitignore              # Python and IDE gitignore configs
│
└── README.md                   # This documentation file
```

---

## 🛠️ Local Development Setup

### Prerequisites

1.  **Python 3.10+** installed on your system.
2.  **FFmpeg** installed and added to your system's `PATH`.
    *   *Windows (via Chocolatey):* `choco install ffmpeg`
    *   *macOS (via Homebrew):* `brew install ffmpeg`
    *   *Linux:* `sudo apt install ffmpeg`
3.  **Google AI Studio API Key:** Get one free from [Google AI Studio](https://aistudio.google.com/apikey).

### Installation Steps

1.  **Clone the Repository:**
    ```bash
    git clone <your-repo-url>
    cd English Speaking
    ```

2.  **Set up Backend Virtual Environment:**
    ```bash
    cd Backend
    python -m venv venv
    
    # Activate virtual environment
    # On Windows:
    .\venv\Scripts\activate
    # On macOS/Linux:
    source venv/bin/activate
    ```

3.  **Install Python Dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Configure Environment Variables:**
    Copy the `.env.example` file to `.env`:
    ```bash
    cp .env.example .env
    ```
    Open `.env` and fill in your details:
    ```env
    GEMINI_API_KEY=your_actual_gemini_api_key_here
    WHISPER_MODEL_SIZE=small
    WHISPER_DEVICE=cpu
    WHISPER_COMPUTE_TYPE=int8
    ```

5.  **Run the Server:**
    ```bash
    uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
    ```

6.  **Access the Application:**
    Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your web browser.

---

## 🔌 API Reference

### 1. Health Check
*   **Endpoint:** `GET /api/health`
*   **Description:** Liveness check to confirm API status.
*   **Response:**
    ```json
    { "status": "ok" }
    ```

### 2. Audio Transcription
*   **Endpoint:** `POST /api/transcribe`
*   **Content-Type:** `multipart/form-data`
*   **Request Payload:**
    *   `audio`: Audio file (WebM, WAV, OGG) from browser recording.
*   **Response:**
    ```json
    {
      "input_text": "Tum kab ja rahe ho",
      "confidence": "high"
    }
    ```

### 3. Tutor / Improvement
*   **Endpoint:** `POST /api/tutor`
*   **Content-Type:** `application/json`
*   **Request Body:**
    ```json
    { "input_text": "Tum kab ja rahe ho" }
    ```
*   **Response:**
    ```json
    {
      "original_input": "Tum kab ja rahe ho",
      "english": "When are you leaving?",
      "explanation": "Used natural English question word order ('When are you...') instead of a word-for-word translation."
    }
    ```

---

## ☁️ Production Deployment on Render

SpeakSaathi is designed to run as a single unified service. The FastAPI backend serves the API and also hosts the static Frontend files.

### Deploy Steps
1. Create a Web Service on Render connecting to your Git repository.
2. Select **Python 3** environment.
3. Configure the **Build Command**:
   ```bash
   pip install -r Backend/requirements.txt
   ```
4. Configure the **Start Command**:
   ```bash
   cd Backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. In **Environment Variables**, add:
   *   `GEMINI_API_KEY`: *(Your key)*
   *   `WHISPER_MODEL_SIZE`: `base` (Memory optimized for Render free tier)
   *   `WHISPER_DEVICE`: `cpu`
   *   `WHISPER_COMPUTE_TYPE`: `int8`
6. Add the **FFmpeg** Apt Buildpack if not using Docker. Or deploy via a `Dockerfile`.

*Note: Since the free tier on Render has a 512 MB memory limit, it is crucial to use the `base` Whisper model with `int8` quantization to prevent Out Of Memory (OOM) errors.*
