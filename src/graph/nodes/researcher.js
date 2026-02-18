/**
 * Researcher Node
 * Generates explanation using OpenAI Chat API
 */

const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Detect complexity level from question
 * @private
 */
function detectComplexity(question) {
  const lower = question.toLowerCase();

  if (lower.includes('advanced') || lower.includes('optimize') || lower.includes('scale')) {
    return 'advanced';
  } else if (lower.includes('basics') || lower.includes('what is') || lower.includes('explain')) {
    return 'beginner';
  }
  return 'medium';
}

/**
 * Detect topic from question
 * @private
 */
function detectTopic(question) {
  const lower = question.toLowerCase();
  if (lower.includes('mern') || lower.includes('react')) return 'MERN Stack';
  if (lower.includes('system') && lower.includes('design')) return 'System Design';
  if (lower.includes('dsa') || lower.includes('algorithm')) return 'DSA';
  if (lower.includes('interview')) return 'Interview Prep';
  return 'General';
}

/**
 * Generate explanation using OpenAI
 * @private
 */
async function generateExplanation(question, complexity) {
  const systemPrompt = `You are an expert placement preparation tutor. 
Your role is to provide clear, step-by-step explanations for placement-related topics.
Be structured and pedagogical. Include practical examples.`;

  const userPrompt = `Question: ${question}

Complexity Level: ${complexity}

Please provide a comprehensive yet concise explanation suitable for ${complexity} level learners.
Structure your answer with:
1. Overview
2. Key Concepts
3. Step-by-Step Implementation
4. Best Practices
5. Interview Tips`;

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 1024,
    });

    return response.choices[0].message.content;

  } catch (error) {
    console.error("Groq API error:", error.message);
    // Return mock explanation on error
    return `Overview of ${question}:\n\n` +
           `This is a comprehensive explanation for ${complexity} level learners.\n\n` +
           `Key concepts and step-by-step implementation details would be provided here. ` +
           `Best practices and interview tips: Focus on clear communication and practical examples.`;
  }
}

/**
 * Researcher node - generates explanation via OpenAI
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with explanation
 */
async function researcherNode(state) {
  const { question, passedGuardrails } = state;

  // Skip if guardrails failed
  if (!passedGuardrails) {
    return state;
  }

  try {
    // Detect complexity and topic
    const complexity = detectComplexity(question);
    const topic = detectTopic(question);

    // Generate explanation via OpenAI
    const explanation = await generateExplanation(question, complexity);

    return {
      ...state,
      explanation,
      complexity,
      topic
    };
  } catch (error) {
    console.error('Researcher node error:', error);
    return {
      ...state,
      explanation: `Error generating explanation: ${error.message}`,
      complexity: 'medium',
      topic: 'General'
    };
  }
}

module.exports = {
  researcherNode
};
