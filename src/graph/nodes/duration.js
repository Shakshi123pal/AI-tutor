/**
 * Duration Control Node
 * Trims explanation to target word count based on duration
 */

const WORDS_PER_MINUTE = 130;

/**
 * Calculate target word count for duration
 * @private
 */
function getTargetWordCount(durationMinutes) {
  const clamped = Math.max(2, Math.min(5, durationMinutes || 3));
  return clamped * WORDS_PER_MINUTE;
}

/**
 * Count words in text
 * @private
 */
function countWords(text) {
  return text.trim().split(/\s+/).length;
}

/**
 * Trim text to target word count
 * @private
 */
function trimToWordCount(text, targetWords) {
  const words = text.split(/\s+/);

  if (words.length <= targetWords) {
    return {
      text: text,
      wordCount: words.length
    };
  }

  const trimmed = words.slice(0, targetWords).join(' ') + ' [...]';
  return {
    text: trimmed,
    wordCount: targetWords
  };
}

/**
 * Duration control node
 * Adjusts explanation length based on target duration
 * @param {Object} state - Current graph state
 * @returns {Object} Updated state with trimmed explanation
 */
function durationNode(state) {
  const { explanation, durationMinutes, passedGuardrails } = state;

  // Skip if guardrails failed
  if (!passedGuardrails) {
    return state;
  }

  try {
    const targetWords = getTargetWordCount(durationMinutes);
    const { text: trimmedExplanation, wordCount } = trimToWordCount(
      explanation,
      targetWords
    );

    const estimatedMinutes = Math.ceil(wordCount / WORDS_PER_MINUTE);

    return {
      ...state,
      explanation: trimmedExplanation,
      wordCount,
      estimatedMinutes
    };
  } catch (error) {
    console.error('Duration node error:', error);
    return state;
  }
}

module.exports = {
  durationNode,
  WORDS_PER_MINUTE,
  getTargetWordCount,
  countWords
};
