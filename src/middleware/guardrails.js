/**
 * Guardrails Middleware
 * Validates that queries are related to placement topics
 */

const PLACEMENT_TOPICS = [
  'mern stack',
  'system design',
  'aptitude',
  'coding',
  'interview',
  'dsa',
  'data structures',
  'algorithms',
  'database',
  'frontend',
  'backend',
  'full stack'
];

const HARMFUL_PATTERNS = ['hack', 'exploit', 'bypass', 'illegal', 'malicious'];

/**
 * Check if query is placement-relevant
 */
function isPlacementRelevant(query) {
  const lowerQuery = query.toLowerCase();
  
  // Check for harmful content
  for (const pattern of HARMFUL_PATTERNS) {
    if (lowerQuery.includes(pattern)) {
      return false;
    }
  }
  
  // Check for placement topics
  const hasRelevantTopic = PLACEMENT_TOPICS.some(topic =>
    lowerQuery.includes(topic)
  );
  
  return hasRelevantTopic || query.length > 20; // Allow longer queries
}

/**
 * Guardrail validation middleware
 */
function guardrailMiddleware(req, res, next) {
  const { question } = req.body;
  
  if (!question || typeof question !== 'string') {
    return res.status(400).json({
      error: 'Invalid input. Please provide a question.',
      code: 'INVALID_INPUT'
    });
  }
  
  if (!isPlacementRelevant(question)) {
    return res.status(403).json({
      error: 'Question is not related to placement preparation topics.',
      code: 'OFF_TOPIC',
      suggestion: 'Please ask about topics like MERN Stack, System Design, DSA, Interview Prep, etc.'
    });
  }
  
  next();
}

module.exports = {
  guardrailMiddleware,
  isPlacementRelevant,
  PLACEMENT_TOPICS
};
