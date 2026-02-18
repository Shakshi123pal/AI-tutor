/**
 * Guardrail Node
 * Validates that question is placement-relevant and safe
 */

const { isPlacementRelevant } = require('../../middleware/guardrails');

/**
 * Guardrail validation node
 * @param {Object} state - Current graph state
 * @returns {Object} Updated state with guardrail result
 */
async function guardrailNode(state) {
  const { question } = state;

  // Check if question is valid and placement-relevant
  const isValid = isPlacementRelevant(question);

  if (!isValid) {
    return {
      ...state,
      passedGuardrails: false,
      guardrailError: 'Question is not related to placement preparation topics. Please ask about MERN Stack, System Design, DSA, etc.'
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

