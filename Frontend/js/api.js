const API = {
  /**
   * Send audio blob to the backend for transcription
   * @param {Blob} audioBlob - Audio recording blob (typically webm)
   * @returns {Promise<{input_text: string}>}
   */
  async transcribeAudio(audioBlob) {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    const response = await fetch('/api/transcribe', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Failed to transcribe audio.' }));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Send text to the tutor API for correction/translation
   * @param {string} text - Hinglish or incorrect English text
   * @returns {Promise<{original_input: string, english: string, explanation: string, is_correct: boolean}>}
   */
  async improveEnglish(text) {
    const response = await fetch('/api/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ input_text: text })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Failed to connect to tutor service.' }));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    return await response.json();
  }
};
