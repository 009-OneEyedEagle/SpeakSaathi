const AudioRecorder = {
  mediaRecorder: null,
  audioChunks: [],
  recordTimer: null,
  durationSeconds: 0,
  isRecording: false,
  stream: null,

  // Callbacks
  onRecordingStart: null,
  onRecordingStop: null,
  onTimerUpdate: null,
  onError: null,

  /**
   * Initialize microphone permissions early if possible
   */
  async requestPermission() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return true;
    } catch (err) {
      if (this.onError) this.onError("Microphone permission denied.");
      return false;
    }
  },

  /**
   * Start recording audio
   */
  async start() {
    if (this.isRecording) return;
    this.audioChunks = [];
    this.durationSeconds = 0;

    try {
      if (!this.stream) {
        const permitted = await this.requestPermission();
        if (!permitted) return;
      }

      // Check supported MIME types
      let mimeType = 'audio/webm';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = 'audio/ogg';
      }
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        mimeType = ''; // Let browser choose default
      }

      const options = mimeType ? { mimeType } : {};
      this.mediaRecorder = new MediaRecorder(this.stream, options);
      
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: mimeType || 'audio/webm' });
        if (this.onRecordingStop) {
          this.onRecordingStop(audioBlob);
        }
        this._stopStreamTracks();
      };

      this.mediaRecorder.start(250); // capture in chunks
      this.isRecording = true;

      // Start timer
      if (this.onTimerUpdate) this.onTimerUpdate(0);
      this.recordTimer = setInterval(() => {
        this.durationSeconds++;
        if (this.onTimerUpdate) {
          this.onTimerUpdate(this.durationSeconds);
        }
      }, 1000);

      if (this.onRecordingStart) this.onRecordingStart();

    } catch (err) {
      console.error("Failed to start recording:", err);
      if (this.onError) this.onError("Could not access microphone: " + err.message);
      this.isRecording = false;
    }
  },

  /**
   * Stop recording audio
   */
  stop() {
    if (!this.isRecording) return;

    if (this.recordTimer) {
      clearInterval(this.recordTimer);
      this.recordTimer = null;
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }

    this.isRecording = false;
  },

  /**
   * Release resources
   */
  _stopStreamTracks() {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null; // Re-request stream next time to keep active mic indicator clean
    }
  },

  /**
   * Attach pointer event listeners for press-and-hold behavior
   * @param {HTMLElement} element - The mic button element
   */
  setupPressAndHold(element) {
    // We use pointer events to support both touch and mouse interactions uniformly
    const handleStart = (e) => {
      e.preventDefault();
      // Only record on primary click/tap
      if (e.button !== undefined && e.button !== 0) return;
      
      element.setPointerCapture(e.pointerId);
      this.start();
    };

    const handleEnd = (e) => {
      e.preventDefault();
      if (!this.isRecording) return;
      
      try {
        element.releasePointerCapture(e.pointerId);
      } catch (err) {}
      this.stop();
    };

    element.addEventListener('pointerdown', handleStart);
    element.addEventListener('pointerup', handleEnd);
    element.addEventListener('pointercancel', handleEnd); // system cancel (e.g. alert popup)
    
    // Also stop if they move their pointer completely off the button (safety fallback)
    element.addEventListener('pointerleave', (e) => {
      if (this.isRecording) {
        handleEnd(e);
      }
    });
  }
};
