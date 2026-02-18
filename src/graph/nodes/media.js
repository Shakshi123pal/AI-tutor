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

// Audio directory configuration
const AUDIO_DIR = path.join(__dirname, '../../audio');

// Initialize Groq client (for audio script generation)
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Ensure audio directory exists
 * @private
 */
async function ensureAudioDir() {
  try {
    await fs.mkdir(AUDIO_DIR, { recursive: true });
  } catch (error) {
    console.error('Error creating audio directory:', error);
  }
}

/**
 * Generate audio script using Groq API (faster + free)
 * @private
 */
async function generateAudioScriptGroq(explanation, topic) {
  try {
    const message = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `Create a concise TTS audio script based on this explanation. Keep it engaging and clear for audio narration.

Topic: ${topic}

Explanation:
${explanation.substring(0, 1000)}

Generate a natural-sounding script suitable for text-to-speech (2-3 minutes duration).`
        }
      ]
    });

    const audioScript = message.choices[0].message.content;
    return {
      script: audioScript,
      success: true
    };
  } catch (error) {
    console.error('Groq audio script generation error:', error.message);
    // Return mock script on error
    return {
      script: `This is an audio script for ${topic}. ` + explanation.substring(0, 500),
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate ASCII diagram for topic
 * @private
 */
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

/**
 * Generate code example for topic
 * @private
 */
function generateCodeExample(topic) {
  const examples = {
    'MERN Stack': `
// Express API endpoint with MongoDB
const express = require('express');
const router = express.Router();

router.post('/api/tutorial', authenticateToken, async (req, res) => {
  try {
    const { topic, duration } = req.body;
    
    // Fetch from MongoDB
    const tutorial = await Tutorial.findOne({ topic });
    
    // Apply duration control
    const content = applyDuration(tutorial.content, duration);
    
    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
    `,
    'System Design': `
// Load Balancer with Round Robin
class LoadBalancer {
  constructor(servers) {
    this.servers = servers;
    this.currentIndex = 0;
  }

  selectServer() {
    const server = this.servers[this.currentIndex];
    this.currentIndex = (this.currentIndex + 1) % this.servers.length;
    return server;
  }

  async handleRequest(request) {
    const server = this.selectServer();
    return server.process(request);
  }
}
    `,
    'DSA': `
// Binary Search Implementation
function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  
  return -1; // Not found
}

// Time Complexity: O(log n)
// Space Complexity: O(1)
    `
  };

  return examples[topic] || '// Code example for ' + topic;
}

/**
 * Media generation node
 * Generates diagrams, code examples, and audio scripts (via Groq only)
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with media content
 */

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

function generateImage(topic) {
  const filename = `diagram-${Date.now()}.svg`;
  const imageDir = path.join(__dirname, '../../public/images');

  if (!fs.existsSync(imageDir)) {
    fs.mkdirSync(imageDir, { recursive: true });
  }

  const filepath = path.join(imageDir, filename);

  // Topic-specific SVG diagrams (simple, clear visuals for POC)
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



async function mediaNode(state) {
  const { explanation, includeMedia, topic, passedGuardrails } = state;

  if (!passedGuardrails || !includeMedia) {
    return {
      ...state,
      media: {
        diagrams: "",
        codeExamples: "",
        audioScript: "",
        audioPath: null,
        audioGenerationSuccess: false
      }
    };
  }

  try {
    const diagrams = generateDiagram(topic);
    const codeExamples = generateCodeExample(topic);
    const imagePath = generateImage(topic);


    // 👇 IMPORTANT — generate audio script first
    const audioScriptResult = await generateAudioScriptGroq(explanation, topic);

    let audioPath = null;
    let audioSuccess = false;

    if (audioScriptResult.script) {
      try {
        const audioFile = await generateAudioFile(audioScriptResult.script);
        audioPath = `/audio/${audioFile.filename}`;
        audioSuccess = true;
      } catch (err) {
        console.error("TTS Error:", err);
      }
    }

    return {
      ...state,
      media: {
        diagrams,
        codeExamples,
        image:imagePath,
        audioScript: audioScriptResult.script,
        audioPath,
        audioGenerationSuccess: audioSuccess
      }
    };

  } catch (error) {
    console.error("Media node error:", error);

    return {
      ...state,
      media: {
        diagrams: "Error generating diagrams",
        codeExamples: "Error generating code examples",
        audioScript: "",
        audioPath: null,
        audioGenerationSuccess: false
      }
    };
  }
}


module.exports = {
  mediaNode
};
