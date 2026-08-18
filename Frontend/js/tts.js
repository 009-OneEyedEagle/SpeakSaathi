const TTS = {
  synth: window.speechSynthesis,
  voices: [],

  /**
   * Get available English voices in the browser
   * @returns {Promise<SpeechSynthesisVoice[]>}
   */
  getEnglishVoices() {
    return new Promise((resolve) => {
      // If voices are already loaded
      let list = this.synth.getVoices();
      if (list.length > 0) {
        this.voices = list.filter(v => v.lang.startsWith('en'));
        resolve(this.voices);
        return;
      }

      // If they load asynchronously
      this.synth.onvoiceschanged = () => {
        list = this.synth.getVoices();
        this.voices = list.filter(v => v.lang.startsWith('en'));
        resolve(this.voices);
      };
    });
  },

  /**
   * Speak the given text
   * @param {string} text - The text to read aloud
   * @param {string} voiceName - Selected voice name (optional)
   * @param {Function} onStart - Callback when speech starts
   * @param {Function} onEnd - Callback when speech ends
   * @param {Function} onError - Callback on error
   */
  speak(text, voiceName = '', onStart = null, onEnd = null, onError = null) {
    if (!this.synth) {
      if (onError) onError("Browser Speech Synthesis is not supported.");
      return;
    }

    this.stop(); // Stop any currently speaking voice

    if (!text) return;

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Find voice by name or language fallback
    if (voiceName) {
      const selectedVoice = this.voices.find(v => v.name === voiceName);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    } else {
      // Fallback: try to find an Indian English or US English voice as default
      const defaultVoice = this.voices.find(v => v.lang === 'en-IN') || 
                           this.voices.find(v => v.lang === 'en-US') || 
                           this.voices[0];
      if (defaultVoice) {
        utterance.voice = defaultVoice;
      }
    }

    utterance.onstart = () => {
      if (onStart) onStart();
    };

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    utterance.onerror = (event) => {
      console.error("SpeechSynthesis error:", event);
      if (onError) onError(event.error || "Speech playback failed.");
    };

    this.synth.speak(utterance);
  },

  /**
   * Stop speaking
   */
  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }
};
