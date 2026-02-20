/**
 * Media Node
 * Generates media content: diagrams, code examples, and audio scripts
 * Uses:
 * - Groq API: For generating audio scripts (fast, intelligent, no cost for scripts)
 */

const Groq = require('groq-sdk');
const fs = require("fs");
const gTTS = require("gtts");
const path = require("path");

// ============================================================================
// CONFIGURATION
// ============================================================================

const AUDIO_DIR = path.join(__dirname, '../../../audio');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// ============================================================================
// HELPER: Ensure audio directory exists
// ============================================================================

async function ensureAudioDir() {
  try {
    await fs.mkdir(AUDIO_DIR, { recursive: true });
  } catch (error) {
    console.error('Error creating audio directory:', error);
  }
}

// ============================================================================
// HELPER: Generate diagram for topic (ASCII format)
// ============================================================================

function generateDiagram(topic) {
  const diagrams = {
    'MERN Stack': `
┌─────────────────────────────────────────┐
│          MERN Architecture              │
├─────────────────────────────────────────┤
│  Frontend: React                        │
│  ├─ Components & State (Context API)    │
│  ├─ Hooks (useState, useEffect)         │
│  └─ Routing (React Router)              │
├─────────────────────────────────────────┤
│  Backend: Express + Node.js             │
│  ├─ RESTful API Routes                  │
│  ├─ Middleware & Auth                   │
│  └─ Business Logic                      │
├─────────────────────────────────────────┤
│  Database: MongoDB                      │
│  └─ Document-based NoSQL Storage        │
└─────────────────────────────────────────┘
    `,
    'System Design': `
┌──────────────────────────────────────────┐
│      Scalable System Architecture       │
├──────────────────────────────────────────┤
│  Client Layer                            │
│  └─ Web/Mobile Clients                  │
│      ▼                                   │
│  API Gateway / Load Balancer             │
│      ▼                                   │
│ ┌───────────┬───────────┬───────────┐   │
│ │ Server 1  │ Server 2  │ Server 3  │   │
│ │ (stateless)│(stateless)│(stateless)│   │
│ └─────┬──────┴─────┬─────┴─────┬──────┘  │
│       │            │            │        │
│       └────────────┼────────────┘        │
│                    ▼                     │
│          Distributed Cache               │
│          (Redis/Memcached)               │
│                    ▼                     │
│          Database Cluster                │
│          (Sharded MongoDB/PostgreSQL)    │
└──────────────────────────────────────────┘
    `,
    'DSA': `
┌─────────────────────────────────────────┐
│    Data Structures & Algorithms         │
├─────────────────────────────────────────┤
│  Data Structures:                       │
│  ├─ Arrays, Linked Lists, Trees         │
│  ├─ Graphs, Hash Tables, Heaps          │
│  └─ Stacks, Queues                      │
├─────────────────────────────────────────┤
│  Algorithm Techniques:                  │
│  ├─ Sorting (Quick, Merge, Heap)        │
│  ├─ Searching (Binary, DFS, BFS)        │
│  ├─ Dynamic Programming                 │
│  └─ Greedy, Divide & Conquer            │
├─────────────────────────────────────────┤
│  Complexity Analysis:                   │
│  ├─ Time Complexity (Big O)             │
│  └─ Space Complexity                    │
└─────────────────────────────────────────┘
    `
  };

  return diagrams[topic] || '📊 [Diagram for ' + topic + ']';
}

// ============================================================================
// HELPER: Generate code examples for topics
// ============================================================================

function generateCodeExample(topic) {
  const key = (topic || '').toLowerCase();

  // Binary Search example
  if (key.includes('binary')) {
    return `// Binary Search (iterative)\nfunction binarySearch(arr, target) {\n  let left = 0, right = arr.length - 1;\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}\n\n// O(log n) time, O(1) space`;
  }

  // Stack example
  if (key.includes('stack')) {
    return `// Stack (using array)\nclass Stack {\n  constructor() { this.items = []; }\n  push(x) { this.items.push(x); }\n  pop() { return this.items.pop(); }\n  peek() { return this.items[this.items.length - 1]; }\n  isEmpty() { return this.items.length === 0; }\n}\n\n// Example usage:\nconst s = new Stack(); s.push(1); s.push(2); console.log(s.pop());`;
  }

  // Queue example
  if (key.includes('queue')) {
    return `// Queue (circular buffer)\nclass Queue {\n  constructor() { this.items = []; }\n  enqueue(x) { this.items.push(x); }\n  dequeue() { return this.items.shift(); }\n  peek() { return this.items[0]; }\n  isEmpty() { return this.items.length === 0; }\n}\n\n// Example usage:\nconst q = new Queue(); q.enqueue(1); q.enqueue(2); console.log(q.dequeue());`;
  }

  // MERN/React example
  if (key.includes('mern') || key.includes('react')) {
    return `// Simple Express route (MERN)\nconst express = require('express');\nconst router = express.Router();\n\nrouter.post('/api/tutorial', async (req, res) => {\n  const { topic } = req.body;\n  // Fetch content from DB and return\n  res.json({ success: true, data: { topic } });\n});`;
  }

  // System Design example
  if (key.includes('system design')) {
    return `// Example: Simple round-robin load balancer (conceptual)\nclass LoadBalancer {\n  constructor(servers) { this.servers = servers; this.idx = 0; }\n  next() { const s = this.servers[this.idx]; this.idx = (this.idx + 1) % this.servers.length; return s; }\n}`;
  }

  // No code match
  return '';
}

// ============================================================================
// HELPER: Generate audio script using Groq API
// ============================================================================

async function generateAudioScriptGroq(explanation, topic, contentType = 'both') {
  try {
    const systemMsg = contentType === 'code'
      ? `You are a tutor narrating code line-by-line for a learner. Speak slowly, clearly, and describe what each line does without including raw code in the narration.`
      : `You are a professional placement preparation tutor creating an audio script. Narrate explanations in a clear, engaging manner suitable for TTS. Use short pauses. Do not include raw code.`;

    const userMsg = contentType === 'code'
      ? `Create a slow, deliberate narration that explains the code implementation for topic: ${topic}. Read and explain code line-by-line in plain English. Keep sentences short and clear.`
      : `Create a clear, natural audio narration script for this explanation. Topic: ${topic}. Explanation: ${explanation.substring(0, 1500)}. Requirements: Use short sentences, emphasize key points, include pauses, suitable for TTS.`;

    const message = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: systemMsg },
        { role: 'user', content: userMsg }
      ]
    });

    const audioScript = message.choices[0].message.content;
    return { script: audioScript, success: true };
  } catch (error) {
    console.error('Groq audio script generation error:', error.message);
    return {
      script: `Let me explain ${topic} to you. ${explanation.substring(0, 300).replace(/[•\-\*]/g, ' ').replace(/\s+/g, ' ')}. This is a fundamental concept in placement preparation. Understanding this will help you in both interviews and real-world scenarios.`,
      success: false,
      error: error.message
    };
  }
}

// ============================================================================
// HELPER: Generate audio file from text using gTTS
// ============================================================================

function generateAudioFile(text) {
  return new Promise((resolve, reject) => {
    const filename = `audio-${Date.now()}.mp3`;
    const filepath = path.join(AUDIO_DIR, filename);

    if (!fs.existsSync(AUDIO_DIR)) {
      fs.mkdirSync(AUDIO_DIR, { recursive: true });
    }

    const gtts = new gTTS(text, "en");

    gtts.save(filepath, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({
          filename,
          filepath
        });
      }
    });
  });
}

// ============================================================================
// HELPER: Generate SVG diagram image
// ============================================================================

// ============================================================================
// HELPER: Generate external image URL (Pollinations POC)
// ============================================================================
function generateImageUrl(topic) {
  // Pollinations simple prompt-based image generation (no API key)
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(topic + ' technical diagram')}`;
}


function generateImage(topic) {
  const filename = `diagram-${Date.now()}.svg`;
  const imageDir = path.join(__dirname, '../../../public/images');

  if (!fs.existsSync(imageDir)) {
    fs.mkdirSync(imageDir, { recursive: true });
  }

  const filepath = path.join(imageDir, filename);

  function getDiagramSVG(t) {
    const key = (t || 'General').toLowerCase();

    const diagrams = {
      'mern stack': `
<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" fill="#0f172a"/>
  <text x="50%" y="40" font-size="24" fill="#ffffff" text-anchor="middle">MERN Stack Architecture</text>
  <rect x="90" y="80" width="180" height="80" rx="8" fill="#1e40af"/>
  <text x="180" y="130" font-size="14" fill="#c7d2fe" text-anchor="middle">React (Frontend)</text>
  <rect x="310" y="80" width="180" height="80" rx="8" fill="#0ea5a4"/>
  <text x="400" y="130" font-size="14" fill="#ccfbf1" text-anchor="middle">Express / Node (API)</text>
  <rect x="530" y="80" width="180" height="80" rx="8" fill="#16a34a"/>
  <text x="620" y="130" font-size="14" fill="#bbf7d0" text-anchor="middle">MongoDB (DB)</text>
  <line x1="270" y1="120" x2="310" y2="120" stroke="#94a3b8" stroke-width="2"/>
  <line x1="490" y1="120" x2="530" y2="120" stroke="#94a3b8" stroke-width="2"/>
</svg>
      `,

      'system design': `
<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" fill="#071431"/>
  <text x="50%" y="30" font-size="22" fill="#e6eef8" text-anchor="middle">System Design Overview</text>
  <circle cx="150" cy="120" r="40" fill="#0ea5a4"/>
  <text x="150" y="125" font-size="12" fill="#06201f" text-anchor="middle">Client</text>
  <rect x="300" y="80" width="200" height="60" rx="6" fill="#1f6feb"/>
  <text x="400" y="115" font-size="12" fill="#eaf2ff" text-anchor="middle">API Gateway / Load Balancer</text>
  <rect x="150" y="200" width="120" height="60" rx="6" fill="#f59e0b"/>
  <rect x="340" y="200" width="120" height="60" rx="6" fill="#f59e0b"/>
  <rect x="530" y="200" width="120" height="60" rx="6" fill="#f59e0b"/>
  <text x="200" y="235" font-size="12" fill="#2b1600" text-anchor="middle">Server 1</text>
  <text x="390" y="235" font-size="12" fill="#2b1600" text-anchor="middle">Server 2</text>
  <text x="580" y="235" font-size="12" fill="#2b1600" text-anchor="middle">Server 3</text>
</svg>
      `,

      'dsa': `
<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" fill="#07112b"/>
  <text x="50%" y="40" font-size="22" fill="#e6eef8" text-anchor="middle">Data Structures & Algorithms</text>
  <rect x="120" y="120" width="160" height="60" rx="8" fill="#0ea5a4"/>
  <text x="200" y="155" font-size="12" fill="#04332b" text-anchor="middle">Arrays</text>
  <rect x="320" y="120" width="160" height="60" rx="8" fill="#7c3aed"/>
  <text x="400" y="155" font-size="12" fill="#f3e8ff" text-anchor="middle">Trees</text>
  <rect x="520" y="120" width="160" height="60" rx="8" fill="#ef4444"/>
  <text x="600" y="155" font-size="12" fill="#fff1f2" text-anchor="middle">Graphs</text>
</svg>
      `,

      'interview': `
<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" fill="#0b1226"/>
  <text x="50%" y="40" font-size="22" fill="#f8fafc" text-anchor="middle">Interview Preparation</text>
  <rect x="160" y="120" width="480" height="200" rx="8" fill="#0ea5a4"/>
  <text x="400" y="220" font-size="16" fill="#042f2a" text-anchor="middle">Topics: DSA, System Design, Behavioral</text>
</svg>
      `,

      'aptitude': `
<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" fill="#071431"/>
  <text x="50%" y="40" font-size="22" fill="#e6eef8" text-anchor="middle">Aptitude & Logical Reasoning</text>
  <circle cx="200" cy="200" r="60" fill="#f97316"/>
  <circle cx="400" cy="200" r="60" fill="#ef4444"/>
  <circle cx="600" cy="200" r="60" fill="#10b981"/>
</svg>
      `
    };

    return diagrams[key] || `
<svg width="800" height="400" xmlns="http://www.w3.org/2000/svg">
  <rect width="800" height="400" fill="#1f2937"/>
  <text x="50%" y="50%" font-size="24" fill="#ffffff" text-anchor="middle">${t} Diagram</text>
</svg>
    `;
  }

  const svgContent = getDiagramSVG(topic);
  fs.writeFileSync(filepath, svgContent);

  return `/images/${filename}`;
}

// ============================================================================
// MAIN NODE: Media generation for LangGraph
// ============================================================================

/**
 * Media node: Generates diagrams, code examples, and audio scripts
 * @param {Object} state - Current graph state with explanation, topic, etc.
 * @returns {Promise<Object>} Updated state with media content
 */
async function mediaNode(state) {
  const { explanation, code, includeMedia, topic, passedGuardrails, contentType } = state;

  // Early exit if guardrails failed or media not requested
  if (!passedGuardrails || !includeMedia) {
    return {
      ...state,
      media: {
        diagrams: "",
        codeExamples: code || "",
        audioScript: "",
        audioPath: null,
        audioGenerationSuccess: false
      }
    };
  }

  try {
    // Generate all media components
    const diagrams = generateDiagram(topic);
    // Use code from researcher node, or fallback to generated code
    const codeExamples = code || ((contentType === 'explain') ? '' : generateCodeExample(topic));
    const imagePath = generateImage(topic);

    // Generate audio script - use code if contentType is 'code', otherwise use explanation
    let audioInput = explanation;
    if (contentType === 'code' && code) {
      audioInput = code;
    }
    
    const audioScriptResult = await generateAudioScriptGroq(audioInput, topic, contentType || 'both');

    let audioPath = null;
    let audioSuccess = false;

    // Convert audio script to MP3 if script exists
    if (audioScriptResult.script) {
      try {
        const audioFile = await generateAudioFile(audioScriptResult.script);
        audioPath = `/audio/${audioFile.filename}`;
        audioSuccess = true;
      } catch (err) {
        console.error("TTS Error:", err);
      }
    }

    // Return updated state with media (include external imageUrl POC)
    return {
      ...state,
      media: {
        diagrams,
        codeExamples,
        image: imagePath,
        audioScript: audioScriptResult.script,
        audioPath,
        audioGenerationSuccess: audioSuccess,
        imageUrl: generateImageUrl(topic)
      }
    };

  } catch (error) {
    console.error("Media node error:", error);

    // Fallback error state
    return {
      ...state,
      media: {
        diagrams: "Error generating diagrams",
        codeExamples: code || "Error generating code examples",
        audioScript: "",
        audioPath: null,
        audioGenerationSuccess: false
      }
    };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  mediaNode
};
