/**
 * Guardrail Node
 * Validates that question is placement-relevant and safe
 */

const { isPlacementQuestion } = require('../../middleware/guardrails');

/**
 * Guardrail validation node
 * @param {Object} state - Current graph state
 * @returns {Object} Updated state with guardrail result
 */
async function guardrailNode(state) {
  const { question } = state;

  // Check if question is valid and placement-relevant
  const validation = isPlacementQuestion(question);

  if (!validation.passedGuardrails) {
    return {
      ...state,
      passedGuardrails: false,
      guardrailError: validation.reason || 'Question is not related to placement preparation topics. Please ask about MERN Stack, System Design, DSA, etc.'
    };
  }

  return {
    ...state,
    passedGuardrails: true,
    guardrailError: null
  };
}

module.exports = {
  guardrailNode
};

