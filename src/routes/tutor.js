/**
 * Tutor Routes
 * Main API endpoints for the tutor service
 * Now using LangGraph for orchestration
 */

const express = require('express');
const { executeTutorFlow } = require('../graph/workflow');
const { guardrailMiddleware } = require('../middleware/guardrails');
// NOTE: We require the LLM client lazily inside the route to avoid startup
// failures when the SDK or API key is not available. A fallback generator
// is used when the LLM cannot be called.

function generateFallbackPlan(durationInDays, target) {
  const days = Math.max(7, Math.min(90, Number(durationInDays) || 14));
  const weeks = Math.max(1, Math.ceil(days / 7));
  const lines = [];
  lines.push(`Personalized Learning Plan — Target: ${target} — Duration: ${days} days`);
  for (let w = 1; w <= weeks; w++) {
    lines.push(`Week ${w}:`);
    // Core distribution: focus DSA early, add system design mid, mock interviews later
    if (w === 1) {
      lines.push('- Topics: Arrays, Strings, Basic Sorting');
      lines.push('- Practice focus: Implement basic problems, write clean code');
      lines.push('- Interview goal: Solve simple problems in 15-20 mins');
    } else if (w === 2) {
      lines.push('- Topics: Searching, Recursion, Hashmaps');
      lines.push('- Practice focus: Medium-difficulty problems and edge cases');
      lines.push('- Interview goal: Explain approach and handle edge cases');
    } else if (w === Math.ceil(weeks/2)) {
      lines.push('- Topics: Trees, Graphs fundamentals, System Design basics');
      lines.push('- Practice focus: Design trade-offs and traversal problems');
      lines.push('- Interview goal: Present a high-level system architecture');
    } else if (w >= weeks - 1) {
      lines.push('- Topics: Mock Interviews, Optimization, Complexity analysis');
      lines.push('- Practice focus: Full-length mocks and timed problem solving');
      lines.push('- Interview goal: Improve speed and communication');
    } else {
      lines.push('- Topics: Dynamic Programming, Heaps, Advanced Sorting');
      lines.push('- Practice focus: Pattern recognition and optimization');
      lines.push('- Interview goal: Confidently discuss time/space trade-offs');
    }
  }
  return lines.join('\n');
}

const router = express.Router();

/**
 * POST /api/tutor/ask
 * Ask a question and get an explanation with optional media
 * Uses LangGraph workflow: guardrail → researcher → media → duration
 */
router.post('/ask', guardrailMiddleware, async (req, res) => {
  try {
    const { question, duration = 3, includeMedia = true, mode = 'learn', contentType = 'both' } = req.body;

    // Validate duration parameter
    const durationMinutes = Math.max(2, Math.min(5, parseInt(duration) || 3));

    // Execute LangGraph workflow
    const finalState = await executeTutorFlow({
      question,
      durationMinutes,
      includeMedia,
      mode,
      contentType
    });

    // Return the structured response from researcher node
    res.json({
      success: true,
      explanation: finalState.explanation,
      code: finalState.code,
      steps: finalState.steps || [],
      diagram: finalState.diagram,
      media: finalState.media || {},
      topics: finalState.topics || [],
      level: finalState.level,
      timeComplexity: finalState.timeComplexity,
      spaceComplexity: finalState.spaceComplexity,
      followUpQuestions: finalState.followUpQuestions || [],
      interviewFeedback: finalState.interviewFeedback || {
        clarity: 0,
        technicalDepth: 0,
        coverage: 0,
        overallScore: 0
      },
      audio: finalState.audio,
      metadata: {
        question: question,
        mode: mode,
        contentType: contentType,
        targetDurationMinutes: durationMinutes,
        estimatedReadingMinutes: finalState.estimatedMinutes,
        wordCount: finalState.wordCount,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Tutor workflow error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error.message,
      errorCode: 'SERVER_ERROR',
      explanation: null,
      code: null,
      steps: [],
      topics: [],
      interviewFeedback: {
        clarity: 0,
        technicalDepth: 0,
        coverage: 0,
        overallScore: 0
      }
    });
  }
});


/**
 * POST /api/tutor/learning-plan
 * Generate a personalized learning plan roadmap using LLM
 */
// Learning plan does not need the placement-question guardrail middleware
// because it's a curriculum generator that accepts duration and target.
router.post('/learning-plan', async (req, res) => {
  try {
    const { durationInDays = 14, target = 'Placement' } = req.body || {};

    const userPrompt = `Create a structured placement preparation roadmap for:\nTarget: ${target}\nDuration: ${durationInDays} days.\n\nDivide into weekly plan:\nWeek 1:\n  - Topics\n  - Practice focus\n  - Interview goal\n\nWeek 2:\n  - Topics\n  - Practice focus\n  - Interview goal\n\nContinue until the duration is covered. Ensure plan includes:\n- DSA\n- System Design basics\n- Core CS subjects\n- Mock interview practice\n\nReturn clean plain text (no markdown symbols like ###).`;

    // Validate and sanitize duration
    const days = Math.max(7, Math.min(90, Number(durationInDays) || 14));

    let planText = '';
    let usedFallback = false;

    if (process.env.GROQ_API_KEY) {
      try {
        const Groq = require('groq-sdk');
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

        const response = await groq.chat.completions.create({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: 'You are an expert curriculum designer for placement preparation. Produce clear weekly roadmaps.' },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 800
        });

        planText = (response && response.choices && response.choices[0] && response.choices[0].message && response.choices[0].message.content) || '';
      } catch (err) {
        console.error('LLM call failed for learning plan:', err && err.message ? err.message : err);
        planText = generateFallbackPlan(days, target);
        usedFallback = true;
      }
    } else {
      // No API key configured — use fallback
      planText = generateFallbackPlan(days, target);
      usedFallback = true;
    }

    // Ensure we always return a successful payload with text
    res.json({ success: true, learningPlan: planText, usedFallback });
  } catch (error) {
    console.error('Learning plan generation error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

/**
 * GET /api/tutor/topics
 * Get list of available topics
 */
router.get('/topics', (req, res) => {
  const { PLACEMENT_TOPICS } = require('../middleware/guardrails');

  // Helper to format topic strings into readable titles
  const exceptions = {
    dsa: 'DSA',
    'mern stack': 'MERN Stack',
    'data structures': 'Data Structures',
    algorithms: 'Algorithms',
    interview: 'Interview Preparation',
    aptitude: 'Aptitude'
  };

  const titleize = (s) => {
    if (exceptions[s]) return exceptions[s];
    return s.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  res.json({
    success: true,
    topics: PLACEMENT_TOPICS.map(t => titleize(t))
  });
});

/**
 * POST /api/tutor/validate
 * Validate a question without generating full response
 */
router.post('/validate', (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        error: 'Question is required',
        valid: false
      });
    }

    const { isPlacementQuestion } = require('../middleware/guardrails');
    const validation = isPlacementQuestion(question);
    
    if (!validation.passedGuardrails) {
      return res.status(200).json({
        valid: false,
        reason: validation.reason,
        suggestion: 'Try asking about DSA, System Design, DBMS, OS, OOP, MERN Stack, or Interview Preparation.'
      });
    }

    res.json({
      valid: true,
      message: 'Question is valid and can be processed'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Validation error',
      code: 'VALIDATION_ERROR'
    });
  }
});

module.exports = router;


