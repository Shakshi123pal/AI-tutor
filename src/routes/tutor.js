/**
 * Tutor Routes
 * Main API endpoints for the tutor service
 * Now using LangGraph for orchestration
 */

const express = require('express');
const { executeTutorFlow } = require('../graph/workflow');
const { guardrailMiddleware } = require('../middleware/guardrails');

const router = express.Router();

/**
 * POST /api/tutor/ask
 * Ask a question and get an explanation with optional media
 * Uses LangGraph workflow: guardrail → researcher → media → duration
 */
router.post('/ask', guardrailMiddleware, async (req, res) => {
  try {
    const { question, duration = 3, includeMedia = true } = req.body;

    // Validate duration parameter
    const durationMinutes = Math.max(2, Math.min(5, parseInt(duration) || 3));

    // Execute LangGraph workflow
    const finalState = await executeTutorFlow({
      question,
      durationMinutes,
      includeMedia
    });

    // Check if guardrails passed
    if (!finalState.passedGuardrails) {
      return res.status(403).json({
        error: finalState.guardrailError || 'Question failed guardrail validation',
        code: 'GUARDRAIL_FAILED'
      });
    }

    // Return the processed response
    res.json({
      success: true,
      data: {
        explanation: finalState.explanation,
        media: finalState.media,
        metadata: {
          topic: finalState.topic,
          complexity: finalState.complexity,
          targetDurationMinutes: durationMinutes,
          estimatedReadingMinutes: finalState.estimatedMinutes,
          wordCount: finalState.wordCount,
          timestamp: finalState.timestamp
        }
      }
    });
  } catch (error) {
    console.error('Tutor workflow error:', error);
    res.status(500).json({
      error: 'Internal server error',
      details: error.message,
      code: 'SERVER_ERROR'
    });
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

    if (!require('../middleware/guardrails').isPlacementRelevant(question)) {
      return res.status(200).json({
        valid: false,
        reason: 'Question is not related to placement preparation',
        suggestion: 'Try asking about MERN Stack, System Design, DSA, etc.'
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
