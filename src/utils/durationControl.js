/**
 * Duration Control Utility
 * Manages explanation length and detail level
 */

// Word-to-minute mapping
const WORDS_PER_MINUTE = 130;

/**
 * Calculate word count for target duration
 * @param {number} minutes - Target duration in minutes (2-5)
 * @returns {number} Word count
 */
function getWordCountForDuration(minutes) {
  const clamped = Math.max(2, Math.min(5, minutes || 3));
  return clamped * WORDS_PER_MINUTE;
}

/**
 * Trim response to target word count
 * @param {string} content - Text content
 * @param {number} targetWords - Target word count
 * @returns {string} Trimmed content
 */
function trimToWordCount(content, targetWords) {
  const words = content.split(/\s+/);
  
  if (words.length <= targetWords) {
    return content;
  }
  
  return words.slice(0, targetWords).join(' ') + '...';
}

/**
 * Apply duration control to response
 * @param {Object} response - Agent response object
 * @param {number} durationMinutes - Target duration
 * @returns {Object} Modified response
 */
function applyDurationControl(response, durationMinutes = 3) {
  const targetWords = getWordCountForDuration(durationMinutes);
  
  return {
    ...response,
    explanation: trimToWordCount(response.explanation, targetWords),
    metadata: {
      ...response.metadata,
      targetDurationMinutes: durationMinutes,
      estimatedReadingMinutes: Math.ceil(response.explanation.split(/\s+/).length / WORDS_PER_MINUTE),
      wordCount: response.explanation.split(/\s+/).length
    }
  };
}

module.exports = {
  getWordCountForDuration,
  trimToWordCount,
  applyDurationControl,
  WORDS_PER_MINUTE
};
