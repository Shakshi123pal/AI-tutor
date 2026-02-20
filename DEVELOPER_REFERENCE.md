# 🔧 Developer Quick Reference

## Tree of Changes

```
d:\Ai-tutor\
├── public/
│   └── index.html                    [REWRITTEN] 10 UI improvements
├── src/
│   ├── graph/
│   │   ├── state.js                  [UPDATED] Added mode, contentType
│   │   ├── workflow.js               [UPDATED] Added channels
│   │   └── nodes/
│   │       ├── researcher.js         [UPDATED] Mode-aware LLM
│   │       └── media.js              [UPDATED] ContentType filtering
│   ├── middleware/
│   │   └── guardrails.js             [UPDATED] Strict whitelist
│   └── routes/
│       └── tutor.js                  [UPDATED] Route handlers
├── PRODUCTION_UPGRADE.md             [NEW] Feature documentation
├── DEPLOYMENT_CHECKLIST.md           [NEW] Testing & verification
└── PROJECT_SUMMARY.md                [NEW] Executive summary
```

---

## Quick API Reference

### Request Format
```javascript
POST /api/tutor/ask
Content-Type: application/json

{
  "question": "Explain Binary Search",
  "duration": 3,
  "mode": "learn" | "interview",
  "contentType": "both" | "explain" | "code",
  "includeMedia": true
}
```

### Response Structure
```javascript
{
  "success": true,
  "data": {
    "explanation": "string",
    "media": {
      "codeExamples": "string or empty",
      "image": "path or empty",
      "audioPath": "path or empty",
      "audioScript": "string"
    },
    "metadata": {
      "topic": "DSA | System Design | MERN | Aptitude",
      "complexity": "beginner | medium | advanced",
      "mode": "learn | interview",
      "contentType": "both | explain | code"
    }
  }
}
```

### Error Response
```javascript
{
  "success": false,
  "error": "This AI Tutor only supports placement topics...",
  "code": "OFF_TOPIC | GUARDRAIL_FAILED | INVALID_INPUT"
}
```

---

## Frontend Key Functions

### Mode Control
```javascript
setMode('learn')        // Switch to learn mode
setMode('interview')    // Switch to interview mode
```

### Content Selection
```javascript
setContentType('both')      // Show explanation + code
setContentType('explain')   // Show explanation only
setContentType('code')      // Show code only
```

### Core Functions
```javascript
askTutor()              // Main query handler
switchBoardTab(mode)    // Switch explanation/code tab
playBoardAudio(url)     // Play audio narration
askFollowup(topic)      // Generate follow-up questions
updateProgressTracker() // Update topics covered
```

---

## Backend Key Functions

### State Management
```javascript
createInitialState(input)  // Initialize workflow state
// Returns: { question, mode, contentType, ... }
```

### Researcher Node
```javascript
generateExplanation(question, complexity, mode, contentType)
// Returns: Formatted explanation string
// Handles: Mode-aware prompts, follow-up generation
```

### Media Node
```javascript
generateCodeExample(topic)
// Returns: Real code implementation or empty string
// Supports: Binary Search, Stack, Queue, MERN, System Design

generateAudioScriptGroq(explanation, topic, contentType)
// Returns: TTS-friendly narration script

mediaNode(state)
// Main node handler - orchestrates all media generation
```

### Guardrails
```javascript
isPlacementRelevant(query)
// Returns: boolean
// Checks against PLACEMENT_TOPICS whitelist

guardrailMiddleware(req, res, next)
// Express middleware - validates all incoming requests
```

---

## Environment Setup

### Required Variables
```bash
GROQ_API_KEY=your_groq_api_key_here
NODE_ENV=production
PORT=3000 (optional)
```

### Directory Structure  
```
src/audio/              # Generated audio files (auto-created)
public/images/          # Generated diagrams (auto-created)
```

---

## Common Workflows

### Adding a New Topic Code Example
**Location**: `src/graph/nodes/media.js` → `generateCodeExample()`

```javascript
if (key.includes('your-topic')) {
  return `// Your code example here`;
}
```

### Adding a New Guardrail Topic
**Location**: `src/middleware/guardrails.js` → `PLACEMENT_TOPICS`

```javascript
const PLACEMENT_TOPICS = [
  // ... existing topics
  'your-new-topic',
];
```

### Customizing LLM Behavior
**Location**: `src/graph/nodes/researcher.js` → `generateExplanation()`

Update `systemPrompt` or `userPrompt` to change LLM behavior:
```javascript
// Add condition for specific modes
if (mode === 'your-mode') {
  systemPrompt += 'Your custom instruction here';
}
```

### Changing Audio Generation
**Location**: `src/graph/nodes/media.js` → `generateAudioScriptGroq()`

Modify Groq API call parameters:
```javascript
const message = await groq.chat.completions.create({
  model: 'llama-3.1-8b-instant',
  max_tokens: 1000,  // Adjust here
  messages: [ ... ]
});
```

---

## Testing Snippets

### Test Mode Toggle
```bash
curl -X POST http://localhost:3000/api/tutor/ask \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Explain Binary Search",
    "mode": "learn",
    "contentType": "both"
  }'
```

### Test Guardrail
```bash
curl -X POST http://localhost:3000/api/tutor/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Tell me a joke"}' 
# Expected: 403 OFF_TOPIC error
```

### Test Content Filtering
```bash
# Code only (should hide explanation filler)
curl -X POST http://localhost:3000/api/tutor/ask \
  -H "Content-Type: application/json" \
  -d '{
    "question": "Stack implementation",
    "contentType": "code"
  }'
```

---

## Frontend UI States

| State | Shown | Hidden |
|-------|-------|--------|
| Explanation | Always | - |
| Teaching Board | If media exists | - |
| Code Tab | If codeExamples exist | If empty |
| Audio Card | If audioPath exists | If empty |
| Difficulty Badge | Always (on explanation) | - |
| Follow-ups Button | Always | - |
| Progress Tracker | If topics > 0 | If topics empty |

---

## Performance Tips

### Slow Response?
1. Check `max_tokens` in groq.chat.completions.create()
2. Verify GROQ_API_KEY is valid
3. Check network latency to Groq

### Slow Audio Generation?
1. gTTS takes ~1-2 seconds naturally
2. Longer scripts = longer generation
3. Cache audio files if same text requested

### Frontend Lag?
1. Check DevTools for JavaScript errors
2. Verify no console warnings
3. Check localStorage size (`topicsCovered`)

---

## Debugging

### Enable Detailed Logging
```javascript
// In researcher.js
console.log('Mode:', mode, 'ContentType:', contentType);
console.log('Generated explanation length:', explanation.length);

// In media.js
console.log('Code examples:', codeExamples);
console.log('Audio generation success:', audioSuccess);
```

### Browser DevTools
```javascript
// In console
JSON.parse(localStorage.getItem('tutorTopics'))  // View topics
currentMode                                        // View mode
currentContentType                                 // View content type
```

### Node.js Debugging
```bash
node --inspect src/app.js
# Then open chrome://inspect
```

---

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Code tab not showing | Check `media.codeExamples` not empty |
| Audio not playing | Verify `/audio` directory writable |
| Mode not working | Check request includes `mode` parameter |
| Guardrail not working | Verify keyword in `PLACEMENT_TOPICS` |
| LLM response slow | Check GROQ_API_KEY valid, network OK |
| Topics not persisting | Check localStorage enabled in browser |
| Mobile layout broken | Check viewport meta tag in HTML |

---

## Version Info

- **Node.js**: 14+
- **Express**: 4.17+
- **LangGraph**: Latest
- **Groq SDK**: Latest
- **gTTS**: 2.2+

---

## Useful Commands

```bash
# Development
npm start                    # Start server (with nodemon if installed)
npm test                     # Run tests (if available)

# Cleanup
rm -r src/audio/*.mp3       # Clear audio cache
rm -r public/images/*       # Clear diagram cache

# Production
NODE_ENV=production npm start  # Run in production mode
```

---

## Support Contacts

- **Groq API Issues**: support@groq.com
- **gTTS Issues**: github.com/pndtlll/gtts
- **Express Issues**: expressjs.com
- **LangGraph Issues**: github.com/langchain-ai/langgraph

---

**Last Updated**: Feb 19, 2026  
**Version**: 1.0  
**Status**: Production Ready ✅
