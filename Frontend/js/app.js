document.addEventListener('DOMContentLoaded', async () => {
  
  // 1. Initial configuration and voice selection loading
  try {
    const voices = await TTS.getEnglishVoices();
    UI.populateVoiceSelector(voices);
  } catch (err) {
    console.warn("TTS voices initialization failed:", err);
  }

  // 2. Mode Switching Logic
  UI.elements.modeVoiceBtn.addEventListener('click', () => UI.setMode('voice'));
  UI.elements.modeTextBtn.addEventListener('click', () => UI.setMode('text'));

  // 3. Text Mode Input Validation
  UI.elements.textInput.addEventListener('input', () => UI.updateTextCounter());

  // 4. Text Mode Submit Callback
  UI.elements.improveTextBtn.addEventListener('click', async () => {
    const text = UI.elements.textInput.value.trim();
    if (!text) return;

    UI.setLoading(true, "AI is correcting your English...");
    UI.hideError();

    try {
      const result = await API.improveEnglish(text);
      UI.setLoading(false);
      UI.showResults(result);

      // Auto-play the natural English translation
      speakText(result.english);
    } catch (err) {
      UI.setLoading(false);
      UI.showError(err.message || "Failed to process English translation.");
    }
  });

  // 5. Voice Mode Press-and-Hold Recorder setup
  AudioRecorder.onRecordingStart = () => {
    UI.setRecordingUIState(true);
    UI.hideError();
    UI.elements.reviewCard.classList.remove('visible');
    UI.elements.resultSection.classList.remove('visible');
  };

  AudioRecorder.onTimerUpdate = (seconds) => {
    UI.updateTimerUI(seconds);
  };

  AudioRecorder.onRecordingStop = async (audioBlob) => {
    UI.setRecordingUIState(false);
    
    // Check if the recording was extremely short (less than 1 second)
    if (AudioRecorder.durationSeconds < 1) {
      UI.showError("Recording too short. Please press and hold to speak.");
      return;
    }

    UI.setLoading(true, "Transcribing your voice... Please wait.");

    try {
      const transcriptionResult = await API.transcribeAudio(audioBlob);
      UI.setLoading(false);
      
      if (transcriptionResult.input_text.trim()) {
        UI.showReviewCard(transcriptionResult.input_text);
      } else {
        UI.showError("No speech detected. Please try speaking again.");
      }
    } catch (err) {
      UI.setLoading(false);
      UI.showError(err.message || "Failed to transcribe your audio recording.");
    }
  };

  AudioRecorder.onError = (errorMsg) => {
    UI.setRecordingUIState(false);
    UI.showError(errorMsg);
  };

  // Setup the press-and-hold bindings on the microphone button
  AudioRecorder.setupPressAndHold(UI.elements.micBtn);

  // 6. Voice Mode Review/Edit Submit Callback
  UI.elements.improveVoiceBtn.addEventListener('click', async () => {
    const text = UI.elements.reviewTextarea.value.trim();
    if (!text) {
      UI.showError("Please enter some text or record again.");
      return;
    }

    UI.setLoading(true, "AI is correcting your English...");
    UI.hideError();

    try {
      const result = await API.improveEnglish(text);
      UI.setLoading(false);
      UI.showResults(result);

      // Auto-play the correct sentence
      speakText(result.english);
    } catch (err) {
      UI.setLoading(false);
      UI.showError(err.message || "Failed to process English translation.");
    }
  });

  // 7. TTS Playback Management
  function speakText(text) {
    const selectedVoiceName = UI.elements.voiceSelect.value;
    
    UI.setSpeakerState(true);
    TTS.speak(
      text,
      selectedVoiceName,
      // onStart
      () => UI.setSpeakerState(true),
      // onEnd
      () => UI.setSpeakerState(false),
      // onError
      (err) => {
        UI.setSpeakerState(false);
        console.error("TTS failed:", err);
      }
    );
  }

  UI.elements.btnSpeak.addEventListener('click', () => {
    const text = UI.elements.resultEnglish.textContent;
    if (text && text !== "...") {
      speakText(text);
    }
  });

  UI.elements.btnStop.addEventListener('click', () => {
    TTS.stop();
    UI.setSpeakerState(false);
  });

  // Stop TTS if user leaves the tab or changes voices
  UI.elements.voiceSelect.addEventListener('change', () => {
    TTS.stop();
    UI.setSpeakerState(false);
  });

  window.addEventListener('beforeunload', () => {
    TTS.stop();
  });
});
