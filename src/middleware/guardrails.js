/**
 * Production-Level Guardrails Middleware
 * Validates that queries are ONLY placement-related technical questions
 * Scalable keyword-based system with comprehensive topic coverage
 */

/**
 * Comprehensive Placement Keywords
 * Covers all domains: DSA, System Design, DBMS, OS, CN, OOP, MERN Stack, Interview Prep
 * Easy to extend - just add keywords to relevant arrays
 */
const placementKeywords = {
  // DSA - Data Structures & Algorithms (most comprehensive section)
  dsa: [
    'dsa', 'data structure', 'algorithm',
    'array', 'string', 'list', 'linked list', 'linked-list',
    'stack', 'queue', 'deque', 'priority queue',
    'tree', 'binary tree', 'bst', 'avl', 'red-black', 'trie',
    'graph', 'directed graph', 'undirected graph',
    'heap', 'max heap', 'min heap', 'hash', 'hashtable', 'hash table',
    'sorting', 'sort', 'sorting algorithm', 'quicksort', 'mergesort', 'heapsort', 'bubble sort', 'insertion sort', 'selection sort',
    'searching', 'search', 'binary search', 'linear search', 'depth-first', 'breadth-first', 'bfs', 'dfs',
    'recursion', 'recursive', 'backtracking',
    'dynamic programming', 'dp', 'memoization',
    'greedy', 'sliding window', 'two pointer', 'two-pointer',
    'complexity', 'time complexity', 'space complexity', 'big o', 'asymptotic'
  ],

  // System Design
  systemDesign: [
    'system design', 'design', 'architecture', 'scalability', 'scalable',
    'load balancing', 'load balancer', 'round robin', 'consistent hashing',
    'caching', 'cache', 'redis', 'memcached',
    'database design', 'db', 'sharding', 'replication', 'replicat',
    'microservices', 'api gateway', 'gateway',
    'message queue', 'queue', 'pub sub', 'publish subscribe',
    'event driven', 'event-driven',
    'rate limiting', 'throttling', 'circuit breaker',
    'consistency', 'availability', 'partition', 'cap theorem',
    'distributed system', 'distributed', 'distributed computing',
    'docker', 'kubernetes', 'container'
  ],

  // Backend - MERN Stack
  backend: [
    'backend', 'node', 'node.js', 'nodejs',
    'express', 'express.js',
    'mern', 'mern stack',
    'rest', 'rest api', 'api', 'endpoint',
    'mongodb', 'mongoose',
    'sql', 'nosql', 'database',
    'authentication', 'auth', 'jwt', 'oauth', 'session',
    'middleware', 'routing', 'request', 'response',
    'async', 'await', 'promise', 'callback', 'event loop',
    'npm', 'package'
  ],

  // Frontend
  frontend: [
    'frontend', 'front-end',
    'react', 'jsx',
    'component', 'state', 'props', 'hook',
    'usestate', 'useeffect', 'lifecycle',
    'javascript', 'js', 'es6',
    'closure', 'prototype', 'scope', 'hoisting',
    'dom', 'html', 'css', 'css-in-js',
    'ui', 'ux', 'user experience',
    'optimization', 'lazy loading', 'code splitting'
  ],

  // DBMS - Database Management Systems
  dbms: [
    'database', 'dbms',
    'sql', 'nosql',
    'normalization', 'denormalization',
    'query', 'sql query',
    'transaction', 'acid', 'transactions',
    'index', 'indexing',
    'join', 'relational',
    'postgresql', 'mysql', 'oracle',
    'mongodb', 'cassandra', 'dynamodb'
  ],

  // OS - Operating Systems
  os: [
    'operating system', 'os',
    'process', 'thread', 'threading',
    'mutex', 'semaphore', 'lock',
    'deadlock', 'race condition',
    'scheduling', 'scheduler',
    'memory', 'virtual memory', 'paging',
    'cpu', 'processor',
    'sync', 'synchronization', 'asynchronous'
  ],

  // CN - Computer Networks
  cn: [
    'network', 'networking',
    'tcp', 'udp', 'ip',
    'http', 'https', 'socket',
    'dns', 'cdn', 'proxy',
    'encryption', 'ssl', 'tls',
    'bandwidth', 'latency'
  ],

  // OOP - Object Oriented Programming
  oops: [
    'object oriented', 'oop', 'oops',
    'class', 'object', 'instance',
    'inheritance', 'polymorphism',
    'encapsulation', 'abstraction',
    'interface', 'abstract',
    'design pattern', 'pattern',
    'solid', 'dry', 'kiss'
  ],

  // Aptitude & Interview
  aptitude: [
    'aptitude', 'placement',
    'interview', 'interview prep',
    'technical interview', 'coding interview',
    'behavioral',
    'logical reasoning', 'logic',
    'quantitative', 'math', 'mathematics',
    'probability', 'permutation', 'combination',
    'number system', 'algebra',
    'puzzle', 'sequence', 'pattern'
  ]
};

/**
 * Combined flat array of ALL placement keywords for quick lookup
 */
const allPlacementKeywords = Object.values(placementKeywords).flat();

/**
 * Non-Placement Content Blocklist
 * Patterns to explicitly reject (entertainment, lifestyle, hobbies, etc.)
 * Only matches exact non-technical entertainment/lifestyle topics
 */
const nonPlacementKeywords = {
  entertainment: [
    'movie', 'film', 'cinema', 'actor', 'actress', 'hollywood', 'bollywood',
    'tv show', 'series', 'episode', 'web series',
    'celebrity', 'celebrity gossip', 'famous',
    'music', 'song', 'singer', 'album', 'concert',
    'game', 'video game', 'gaming', 'esports',
    'anime', 'manga', 'cartoon',
    'meme', 'joke', 'funny', 'comedy', 'prank', 'riddle'
  ],
  sports: [
    'sports', 'cricket', 'football', 'soccer', 'basketball', 'tennis', 'badminton',
    'match', 'player', 'team', 'coach', 'tournament', 'league',
    'batting', 'bowling', 'wicket'
  ],
  politics: [
    'politics', 'political', 'government', 'election', 'politician',
    'minister', 'president', 'prime minister', 'parliament',
    'party', 'voting', 'law', 'legal'
  ],
  lifestyle: [
    'recipe', 'cooking', 'cook', 'food', 'diet', 'nutrition',
    'exercise', 'fitness', 'gym', 'yoga', 'meditation',
    'fashion', 'clothes', 'dress', 'makeup',
    'travel', 'tourism', 'vacation', 'holiday', 'trip',
    'relationship', 'dating', 'marriage', 'love',
    'astrology', 'horoscope', 'zodiac',
    'self-help', 'motivational', 'personal advice'
  ],
  general: [
    'weather', 'climate', 'rain', 'snow',
    'news', 'current event', 'recent',
    'stock market', 'stock', 'crypto', 'bitcoin', 'share',
    'history', 'geography', 'civics'
  ]
};

/**
 * Combine all non-placement keywords into flat array
 */
const allNonPlacementKeywords = Object.values(nonPlacementKeywords).flat();

/**
 * Check if question is explicitly non-placement
 * @param {string} query - User question
 * @returns {boolean} True if question is non-placement
 * @private
 */
function isExplicitlyNonPlacement(query) {
  const lowerQuery = query.toLowerCase();
  return allNonPlacementKeywords.some(keyword => lowerQuery.includes(keyword));
}

/**
 * Check if question contains placement-related keywords
 * @param {string} query - User question
 * @returns {boolean} True if question has placement keywords
 * @private
 */
function hasPlacementKeywords(query) {
  const lowerQuery = query.toLowerCase();
  return allPlacementKeywords.some(keyword => lowerQuery.includes(keyword));
}

/**
 * Main validation function for placement questions
 * Returns detailed validation result
 * 
 * @param {string} question - The question to validate
 * @returns {Object} Validation result with passedGuardrails flag
 * 
 * @example
 * isPlacementQuestion("Explain binary search")
 * // { passedGuardrails: true, domain: 'DSA' }
 * 
 * isPlacementQuestion("Tell me a joke")
 * // { passedGuardrails: false, reason: 'Off-topic question. ...' }
 */
function isPlacementQuestion(question) {
  // Input validation
  if (!question || typeof question !== 'string') {
    return {
      passedGuardrails: false,
      reason: 'Invalid input. Please provide a valid question.'
    };
  }

  const trimmedQuestion = question.trim();

  // Length validation
  if (trimmedQuestion.length < 3) {
    return {
      passedGuardrails: false,
      reason: 'Question is too short. Please provide more context.'
    };
  }

  if (trimmedQuestion.length > 5000) {
    return {
      passedGuardrails: false,
      reason: 'Question is too long. Please keep it under 5000 characters.'
    };
  }

  // Check if explicitly non-placement
  if (isExplicitlyNonPlacement(trimmedQuestion)) {
    return {
      passedGuardrails: false,
      reason: 'This question is not placement-related. AI Tutor is designed for placement preparation topics only.'
    };
  }

  // Check if has placement keywords
  if (!hasPlacementKeywords(trimmedQuestion)) {
    return {
      passedGuardrails: false,
      reason: 'This question is not placement-related. Please ask about DSA, System Design, DBMS, OS, OOP, MERN Stack, or Interview Preparation.'
    };
  }

  // Passed all checks
  return {
    passedGuardrails: true,
    question: trimmedQuestion
  };
}

/**
 * Express Middleware
 * Validates incoming requests and ensures placement-related queries only
 * 
 * @param {Object} req - Express request
 * @param {Object} res - Express response
 * @param {Function} next - Express next middleware
 */
function guardrailMiddleware(req, res, next) {
  const { question } = req.body;
  
  // Validate the question
  const validation = isPlacementQuestion(question);
  
  if (!validation.passedGuardrails) {
    // Return 200 with structured message for non-placement questions
    return res.status(200).json({
      explanation: null,
      code: null,
      message: validation.reason,
      topics: [],
      passedGuardrails: false,
      steps: [],
      diagram: null,
      level: null,
      timeComplexity: null,
      spaceComplexity: null,
      followUpQuestions: []
    });
  }
  
  // Attach question to request for next handlers
  req.question = validation.question;
  
  // Continue to next middleware
  next();
}

/**
 * Exports
 * Make all validation functions available for direct use and testing
 */
module.exports = {
  // Middleware
  guardrailMiddleware,
  
  // Core validation functions
  isPlacementQuestion,
  
  // Keywords (for reference and extension)
  placementKeywords,
  nonPlacementKeywords,
  allPlacementKeywords,
  allNonPlacementKeywords,
  
  // Backwards compatibility
  PLACEMENT_TOPICS: allPlacementKeywords
};
