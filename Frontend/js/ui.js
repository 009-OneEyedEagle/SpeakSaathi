const UI = {
  // Elements
  elements: {
    modeSwitcher: document.getElementById('modeSwitcher'),
    modeVoiceBtn: document.getElementById('modeVoiceBtn'),
    modeTextBtn: document.getElementById('modeTextBtn'),
    
    errorBanner: document.getElementById('errorBanner'),
    errorMessage: document.getElementById('errorMessage'),
    
    voicePanel: document.getElementById('voicePanel'),
    textPanel: document.getElementById('textPanel'),
    
    micBtn: document.getElementById('micBtn'),
    micIcon: document.getElementById('micIcon'),
    micLabel: document.getElementById('micLabel'),
    durationTimer: document.getElementById('durationTimer'),
    
    reviewCard: document.getElementById('reviewCard'),
    reviewTextarea: document.getElementById('reviewTextarea'),
    improveVoiceBtn: document.getElementById('improveVoiceBtn'),
    
    textInput: document.getElementById('textInput'),
    charCount: document.getElementById('charCount'),
    improveTextBtn: document.getElementById('improveTextBtn'),
    
    loadingIndicator: document.getElementById('loadingIndicator'),
    loadingText: document.getElementById('loadingText'),
    
    resultSection: document.getElementById('resultSection'),
    resultEnglish: document.getElementById('resultEnglish'),
    resultOriginal: document.getElementById('resultOriginal'),
    resultExplanation: document.getElementById('resultExplanation'),
    resultCardEnglish: document.getElementById('resultCardEnglish'),
    badgeCorrect: document.getElementById('badgeCorrect'),
    
    voiceSelect: document.getElementById('voiceSelect'),
    btnSpeak: document.getElementById('btnSpeak'),
    btnStop: document.getElementById('btnStop')
  },

  /**
   * Switch between voice and text mode panels
   * @param {string} mode - 'voice' or 'text'
   */
  setMode(mode) {
    if (mode === 'voice') {
      this.elements.modeSwitcher.classList.remove('text-active');
      this.elements.modeVoiceBtn.classList.add('active');
      this.elements.modeTextBtn.classList.remove('active');
      this.elements.voicePanel.classList.add('active');
      this.elements.textPanel.classList.remove('active');
    } else {
      this.elements.modeSwitcher.classList.add('text-active');
      this.elements.modeVoiceBtn.classList.remove('active');
      this.elements.modeTextBtn.classList.add('active');
      this.elements.voicePanel.classList.remove('active');
      this.elements.textPanel.classList.add('active');
      this.elements.textInput.focus();
    }
    this.hideError();
    this.elements.resultSection.classList.remove('visible');
    this.elements.reviewCard.classList.remove('visible');
  },

  /**
   * Update the character count and button state in Text Mode
   */
  updateTextCounter() {
    const text = this.elements.textInput.value;
    this.elements.charCount.textContent = text.length;
    this.elements.improveTextBtn.disabled = text.trim().length === 0;
  },

  /**
   * Format duration in seconds to m:ss format
   * @param {number} seconds
   */
  formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  },

  /**
   * Update mic button UI when recording starts
   */
  setRecordingUIState(isRecording, seconds = 0) {
    if (isRecording) {
      this.elements.micBtn.classList.add('recording');
      this.elements.micIcon.setAttribute('data-lucide', 'square');
      this.elements.micLabel.textContent = "Listening... Release to stop";
      this.elements.durationTimer.textContent = this.formatDuration(seconds);
    } else {
      this.elements.micBtn.classList.remove('recording');
      this.elements.micIcon.setAttribute('data-lucide', 'mic');
      this.elements.micLabel.textContent = "Press and hold to speak";
    }
    lucide.createIcons();
  },

  /**
   * Update mic recording timer
   * @param {number} seconds
   */
  updateTimerUI(seconds) {
    this.elements.durationTimer.textContent = this.formatDuration(seconds);
  },

  /**
   * Set loading indicator visibility
   * @param {boolean} isLoading
   * @param {string} text - text to show under loader
   */
  setLoading(isLoading, text = 'Processing...') {
    if (isLoading) {
      this.elements.loadingIndicator.classList.add('visible');
      this.elements.loadingText.textContent = text;
      this.elements.resultSection.classList.remove('visible');
    } else {
      this.elements.loadingIndicator.classList.remove('visible');
    }
  },

  /**
   * Display transcribed text in Review card
   * @param {string} text
   */
  showReviewCard(text) {
    this.elements.reviewTextarea.value = text;
    this.elements.reviewCard.classList.add('visible');
    this.elements.reviewTextarea.focus();
  },

  /**
   * Display the AI correction/translation results
   * @param {{original_input: string, english: string, explanation: string, is_correct: boolean}} data
   */
  showResults(data) {
    this.elements.resultOriginal.textContent = data.original_input;
    this.elements.resultEnglish.textContent = data.english;
    this.elements.resultExplanation.textContent = data.explanation;

    if (data.is_correct) {
      this.elements.resultCardEnglish.classList.add('correct-input');
      this.elements.badgeCorrect.style.display = 'inline-block';
    } else {
      this.elements.resultCardEnglish.classList.remove('correct-input');
      this.elements.badgeCorrect.style.display = 'none';
    }

    this.elements.resultSection.classList.add('visible');
    
    // Smooth scroll down to results
    this.elements.resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },

  /**
   * Render voice options in select element
   * @param {SpeechSynthesisVoice[]} voices
   */
  populateVoiceSelector(voices) {
    this.elements.voiceSelect.innerHTML = '';
    
    // Add default browser voice option
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'System Default Voice';
    this.elements.voiceSelect.appendChild(defaultOpt);

    voices.forEach(voice => {
      const option = document.createElement('option');
      option.value = voice.name;
      option.textContent = `${voice.name} (${voice.lang})`;
      
      // Auto select Indian English if available
      if (voice.lang === 'en-IN' && !this.elements.voiceSelect.value) {
        option.selected = true;
      }
      
      this.elements.voiceSelect.appendChild(option);
    });
  },

  /**
   * Toggle speaker buttons between speak / stop
   */
  setSpeakerState(isSpeaking) {
    if (isSpeaking) {
      this.elements.btnSpeak.style.display = 'none';
      this.elements.btnStop.style.display = 'inline-flex';
    } else {
      this.elements.btnSpeak.style.display = 'inline-flex';
      this.elements.btnStop.style.display = 'none';
    }
  },

  /**
   * Show error alert banner
   * @param {string} msg
   */
  showError(msg) {
    this.elements.errorMessage.textContent = msg;
    this.elements.errorBanner.classList.add('visible');
    
    // Hide error automatically after 6 seconds
    if (this._errorTimer) clearTimeout(this._errorTimer);
    this._errorTimer = setTimeout(() => this.hideError(), 6000);
  },

  /**
   * Hide error banner
   */
  hideError() {
    this.elements.errorBanner.classList.remove('visible');
    if (this._errorTimer) {
      clearTimeout(this._errorTimer);
      this._errorTimer = null;
    }
  }
};
