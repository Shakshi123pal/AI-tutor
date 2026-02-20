/**
 * Tutor Graph Workflow
 * Linear flow: START → guardrail → researcher → mediaEngine → duration → END
 */

const { StateGraph, START, END } = require('@langchain/langgraph');
const guardrailModule = require('./nodes/guardrail');
const researcherModule = require('./nodes/researcher');
const mediaModule = require('./nodes/media');
const durationModule = require('./nodes/duration');
const { createInitialState } = require('./state');

/**
 * Create the AI Tutor graph
 * Linear workflow with 4 processing nodes
 * @returns {Object} Compiled graph ready to execute
 */
function createTutorGraph() {
  // Initialize the state graph
  const graph = new StateGraph({
    channels: {
      // Input channels
      question: { value: null },
      // Mode and content selection controlled by frontend
      mode: { value: null },
      contentType: { value: null },
      durationMinutes: { value: null },
      includeMedia: { value: null },

      // Processing channels
      passedGuardrails: { value: null },
      guardrailError: { value: null },

      // Content channels
      explanation: { value: null },
      code: { value: null },
      steps: { value: null },
      diagram: { value: null },
      topics: { value: null },
      media: { value: null },

      // Metadata channels
      complexity: { value: null },
      topic: { value: null },
      level: { value: null },
      timeComplexity: { value: null },
      spaceComplexity: { value: null },
      followUpQuestions: { value: null },
      interviewFeedback: { value: null },
      wordCount: { value: null },
      estimatedMinutes: { value: null },
      timestamp: { value: null },
      structuredResponse: { value: null }
    }
  });

  // Add nodes to graph
  // Resolve exported functions (support named or default exports)
  const guardrailNode = guardrailModule && (guardrailModule.guardrailNode || guardrailModule.default || guardrailModule);
  const researcherNode = researcherModule && (researcherModule.researcherNode || researcherModule.default || researcherModule);
  const mediaNode = mediaModule && (mediaModule.mediaNode || mediaModule.default || mediaModule);
  const durationNode = durationModule && (durationModule.durationNode || durationModule.default || durationModule);

  // Resolved node functions (no debug logs in production)

  graph.addNode('guardrail', guardrailNode);
  graph.addNode('researcher', researcherNode);
  graph.addNode('mediaEngine', mediaNode);
  graph.addNode('duration', durationNode);

  // Define linear edges: START → nodes → END
  graph.addEdge(START, 'guardrail');
  graph.addEdge('guardrail', 'researcher');
  graph.addEdge('researcher', 'mediaEngine');
  graph.addEdge('mediaEngine', 'duration');
  graph.addEdge('duration', END);

  // Compile the graph
  return graph.compile();
}

// Create and export the compiled graph
const tutorGraph = createTutorGraph();

/**
 * Execute the tutor workflow
 * @param {Object} input - User input
 * @param {string} input.question - The question
 * @param {number} input.durationMinutes - Target duration (2-5 minutes)
 * @param {boolean} input.includeMedia - Whether to include media content
 * @returns {Promise<Object>} Final state with all outputs
 */
async function executeTutorFlow(input) {
  // Create initial state
  const initialState = createInitialState(input);

  // Execute the graph
  const finalState = await tutorGraph.invoke(initialState);

  return finalState;
}

module.exports = {
  createTutorGraph,
  executeTutorFlow,
  tutorGraph
};
