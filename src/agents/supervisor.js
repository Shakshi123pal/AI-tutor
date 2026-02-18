/**
 * Supervisor Agent (Minimal Orchestration)
 * Routes question through content generation and media pipeline
 * Stateless for each request
 */

const { ResearcherAgent } = require('./researcher');
const { MediaEngineAgent } = require('./mediaEngine');

async function supervisorProcess(question, includeMedia = true) {
  try {
    const researcher = new ResearcherAgent();
    const mediaEngine = new MediaEngineAgent();

    // Step 1: Generate explanation (researcher handles complexity internally)
    const explanation = await researcher.generateContent(question);

    // Step 2: Generate media content if requested
    let media = null;
    if (includeMedia) {
      media = await mediaEngine.prepareMedia(question);
    }

    // Step 3: Combine and return
    return {
      success: true,
      explanation,
      media,
      timestamp: Date.now()
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  supervisorProcess
};
