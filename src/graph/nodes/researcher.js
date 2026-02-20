/**
 * Researcher Node - Production Quality
 * Generates structured explanation, code, steps, and interview questions via Groq API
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
    return 'Advanced';
  } else if (lower.includes('basics') || lower.includes('beginner') || lower.includes('what is') || lower.includes('explain')) {
    return 'Beginner';
  }
  return 'Intermediate';
}

/**
 * Detect topic from question
 * @private
 */
function detectTopic(question) {
  const lower = question.toLowerCase();
  if (lower.includes('mern') || lower.includes('react')) return 'MERN Stack';
  if (lower.includes('system') && lower.includes('design')) return 'System Design';
  if (lower.includes('binary search') || lower.includes('linear search')) return 'Searching';
  if (lower.includes('sort')) return 'Sorting';
  if (lower.includes('tree') || lower.includes('graph')) return 'Trees & Graphs';
  if (lower.includes('dsa') || lower.includes('algorithm')) return 'DSA';
  if (lower.includes('interview')) return 'Interview Prep';
  if (lower.includes('os') || lower.includes('operating')) return 'Operating Systems';
  if (lower.includes('database') || lower.includes('dbms')) return 'DBMS';
  if (lower.includes('network') || lower.includes('cn')) return 'Computer Networks';
  return 'General';
}

/**
 * Generate line-by-line code explanation
 * @private
 */
async function generateCodeExplanation(code, question, topic, complexity) {
  try {
    const msg = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 1200,
      messages: [
        { 
          role: 'system', 
          content: 'You are an expert code tutor who explains code line-by-line clearly. Break down what each line does, explain the logic, and help learners understand.' 
        },
        { 
          role: 'user', 
          content: `Please explain this code like a teacher would. Break it down line by line and explain what each part does and why:

Question: ${question}
Difficulty: ${complexity}

\`\`\`javascript
${code}
\`\`\`

Format your explanation with these sections (use plain text headings, NO markdown symbols):

How It Works:
(2-3 sentences overall explanation)

Step-by-Step Walkthrough:
1. [Line 1-2: What it does and why]
2. [Line 3-5: What it does and why]
3. [Continue for each logical block]

Key Concepts:
- [Important concept 1 used in this code]
- [Important concept 2 used in this code]

Complexity Analysis:
Time: O(...) - [brief explanation of why]
Space: O(...) - [brief explanation of why]

Common Mistakes:
1. [Mistake 1 people make]
2. [Mistake 2 people make]

Interview Tips:
1. Be ready to explain the algorithm choice
2. Discuss time/space trade-offs
3. Mention edge cases`
        }
      ],
      temperature: 0.7
    });

    return msg.choices[0].message.content || 'Explanation not generated';
  } catch (error) {
    console.error('Code explanation error:', error.message);
    return `How It Works:\nThis code implements the solution to: ${question}\n\nStep-by-Step Walkthrough:\n1. Initialize variables and prepare input\n2. Process the main algorithm logic\n3. Return the result\n\nComplexity Analysis:\nTime: O(n)\nSpace: O(1)`;
  }
}

/**
 * Generate structured explanation with steps via Groq
 * @private
 */
async function generateExplanation(question, complexity, mode = 'learn', contentType = 'both') {
  const lowerQ = (question || '').toLowerCase();
  
  // Handle follow-up questions separately
  if (lowerQ.includes('follow-up') || lowerQ.includes('follow up')) {
    try {
      const msg = await groq.chat.completions.create({
        model: 'llama-3.1-8b-instant',
        max_tokens: 400,
        messages: [
          { role: 'system', content: 'You are an interview question generator. Return exactly 3 challenging follow-up questions as a numbered list.' },
          { role: 'user', content: `Generate 3 follow-up interview questions for: ${question}` }
        ],
        temperature: 0.6
      });
      return msg.choices[0].message.content || '1. Question 1\n2. Question 2\n3. Question 3';
    } catch (err) {
      console.error('Groq follow-up error:', err.message);
      return '1. Optimize your approach further.\n2. Discuss trade-offs.\n3. Explain edge cases.';
    }
  }

  let systemPrompt = `You are an expert placement interview tutor. Provide structured, clear explanations.`;

  if (mode === 'learn') {
    systemPrompt += ` Be beginner-friendly with examples.`;
  } else if (mode === 'interview') {
    systemPrompt += ` Be concise, interview-focused. Assume the candidate is at intermediate level.`;
  }

  const userPrompt = `Question: "${question}"\nDifficulty: ${complexity}\n\nProvide a structured response with these sections using plain text headings (NO markdown symbols like ##):\n\nOverview:\n(2-3 sentences defining the concept)\n\nKey Concepts:\n(5-7 bullet points with core concepts, use - for bullets)\n\nStep-by-Step Approach:\n(4-6 numbered steps for solving/understanding)\n\nComplexity Analysis:\nTime: O(...) - [brief explanation]\nSpace: O(...) - [brief explanation]\n\nBest Practices:\n(3-4 practical tips for using this concept)\n\nInterview Tips:\n(3 key points to mention in interviews)\n\nFollow-Up Questions to Expect:\n1. [Question 1]\n2. [Question 2]\n3. [Question 3]`;

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 1500
    });

    return response.choices[0].message.content || 'No explanation generated.';
  } catch (error) {
    console.error('Groq API error:', error.message);
    return `Overview:\nThis is a fundamental concept in placement preparation.\n\nKey Concepts:\n- Core concept 1\n- Core concept 2\n- Core concept 3\n\nStep-by-Step Approach:\n1. Understand the basics\n2. Practice implementation\n3. Optimize the solution`;
  }
}

/**
 * Generate working code for algorithm topics via Groq
 * @private
 */
async function generateAlgorithmCode(question, topic, complexity) {
  const lower = question.toLowerCase();
  const isBinarySearch = lower.includes('binary search');
  const isLinearSearch = lower.includes('linear search') || lower.includes('sequential search');
  const isSort = lower.includes('sort');

  // Return optimized hardcoded implementations for common DSA topics
  if (isBinarySearch) {
    return `// Binary Search (Iterative)
function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (arr[mid] === target) return mid;
    else if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  
  return -1; // Not found
}

// Example Usage
const arr = [2, 4, 6, 8, 10, 12, 14];
console.log(binarySearch(arr, 8));  // Output: 3
console.log(binarySearch(arr, 5));  // Output: -1

// Time Complexity: O(log n)
// Space Complexity: O(1)`;
  }

  if (isLinearSearch) {
    return `// Linear Search (Sequential Search)
function linearSearch(arr, target) {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1; // Not found
}

// Example Usage
const arr = [10, 20, 30, 40, 50];
console.log(linearSearch(arr, 30));  // Output: 2
console.log(linearSearch(arr, 99));  // Output: -1

// Time Complexity: O(n)
// Space Complexity: O(1)`;
  }

  if (isSort) {
    return `// Quick Sort
function quickSort(arr) {
  if (arr.length <= 1) return arr;
  
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter(x => x < pivot);
  const middle = arr.filter(x => x === pivot);
  const right = arr.filter(x => x > pivot);
  
  return [...quickSort(left), ...middle, ...quickSort(right)];
}

// Example Usage
const arr = [64, 34, 25, 12, 22, 11, 90];
console.log(quickSort(arr));  // Output: [11, 12, 22, 25, 34, 64, 90]

// Time Complexity: O(n log n) average, O(n²) worst
// Space Complexity: O(log n)`;
  }

  // For other algorithm topics, use Groq
  try {
    const msg = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 800,
      messages: [
        { role: 'system', content: 'You are an expert JavaScript code generator. Write clean, production-ready code with comments.' },
        { role: 'user', content: `Write a complete, working JavaScript implementation for: "${question}"\n\nInclude:\n- Function definition with comments\n- Example usage\n- Time and space complexity comments\n\nCode should be 20-40 lines, clear, and educational.` }
      ],
      temperature: 0.5
    });

    return msg.choices[0].message.content || 'Code generation failed';
  } catch (err) {
    console.error('Code generation error:', err.message);
    return `// Implementation for: ${question}\n\nfunction solve() {\n  // Your implementation here\n}\n\n// Time: O(n)\n// Space: O(1)`;
  }
}

/**
 * Score explanation for interview quality
 * @private
 */
function scoreExplanation(explanation) {
  if (!explanation || typeof explanation !== 'string') {
    return {
      clarity: 0,
      technicalDepth: 0,
      coverage: 0,
      overallScore: 0
    };
  }

  const lowerExpl = explanation.toLowerCase();
  let score = 0;
  const maxScore = 10;

  // Technical Depth Scoring (0-10)
  // Check for complexity analysis keywords
  let technicalDepth = 0;
  const complexityKeywords = ['time complexity', 'space complexity', 'o(n)', 'o(log n)', 'o(1)'];
  const complexityMatches = complexityKeywords.filter(kw => lowerExpl.includes(kw)).length;
  technicalDepth += Math.min(3, complexityMatches);

  // Check for algorithmic keywords
  const algoKeywords = ['trade-off', 'optimize', 'optimization', 'brute force', 'greedy', 'dynamic programming', 'divide and conquer'];
  const algoMatches = algoKeywords.filter(kw => lowerExpl.includes(kw)).length;
  technicalDepth += Math.min(3, algoMatches);

  // Check for data structure knowledge
  const dsKeywords = ['array', 'hash', 'tree', 'graph', 'queue', 'stack', 'linked list', 'heap'];
  const dsMatches = dsKeywords.filter(kw => lowerExpl.includes(kw)).length;
  technicalDepth += Math.min(4, dsMatches);

  technicalDepth = Math.min(maxScore, technicalDepth);

  // Coverage Scoring (0-10)
  // Checks for comprehensive explanation
  let coverage = 0;
  if (lowerExpl.includes('overview') || lowerExpl.includes('how it works')) coverage += 2;
  if (lowerExpl.includes('step') || lowerExpl.includes('walkthrough')) coverage += 2;
  if (lowerExpl.includes('example') || lowerExpl.includes('usage')) coverage += 2;
  if (lowerExpl.includes('edge case') || lowerExpl.includes('edge cases')) coverage += 2;
  if (lowerExpl.includes('best practice') || lowerExpl.includes('interview')) coverage += 2;

  coverage = Math.min(maxScore, coverage);

  // Clarity Scoring (0-10)
  // Based on structure and explanation quality
  let clarity = 0;
  const explanationLength = explanation.split(' ').length;
  if (explanationLength > 100) clarity += 2;
  if (explanationLength > 200) clarity += 2;

  // Check for clear structure with sections
  const sectionKeywords = ['overview', 'key concept', 'step', 'complexity', 'interview', 'practice'];
  const sectionMatches = sectionKeywords.filter(kw => lowerExpl.includes(kw)).length;
  clarity += Math.min(6, sectionMatches);

  clarity = Math.min(maxScore, clarity);

  // Overall Score (0-100)
  const overallScore = Math.round(((technicalDepth + coverage + clarity) / (maxScore * 3)) * 100);

  return {
    clarity: Math.min(maxScore, clarity),
    technicalDepth: Math.min(maxScore, technicalDepth),
    coverage: Math.min(maxScore, coverage),
    overallScore: Math.min(100, overallScore)
  };
}

/**
 * Parse complexity and time/space from explanation
 * @private
 */
function extractComplexity(explanation) {
  const timeMatch = explanation.match(/Time.*?O\([^)]+\)/i);
  const spaceMatch = explanation.match(/Space.*?O\([^)]+\)/i);

  const timeComplexity = timeMatch ? timeMatch[0].match(/O\([^)]+\)/)[0] : 'O(n)';
  const spaceComplexity = spaceMatch ? spaceMatch[0].match(/O\([^)]+\)/)[0] : 'O(1)';

  return { timeComplexity, spaceComplexity };
}

/**
 * Extract steps from explanation
 * @private
 */
function extractSteps(explanation) {
  // Look for "Step-by-Step Approach:" section (plain text)
  const stepsMatch = explanation.match(/Step-by-Step Approach:[\s\n]+(([\s\S]*?)(?=\n[A-Z][^:]*:|$))/i);
  if (!stepsMatch) return [];

  const stepsText = stepsMatch[1];
  return stepsText
    .split('\n')
    .filter(line => line.match(/^\d+\.(\s|$)/))
    .map(line => line.replace(/^\d+\.\s*/, '').trim())
    .filter(step => step.length > 0);
}

/**
 * Extract follow-up questions from explanation
 * @private
 */
function extractFollowUpQuestions(explanation) {
  // Try to match "Follow-Up Questions to Expect:" section (plain text)
  let followUpSection = explanation.match(/Follow-Up Questions to Expect:[\s\n]+(([\s\S]*?)(?=\n[A-Z][^:]*:|$))/i);
  
  if (!followUpSection) {
    // Try simpler pattern
    followUpSection = explanation.match(/Follow-Up Questions:[\s\n]+(([\s\S]*?)(?=\n[A-Z][^:]*:|$))/i);
  }
  
  if (!followUpSection) {
    return [];
  }

  // Extract numbered questions
  return followUpSection[1]
    .split('\n')
    .filter(line => line.trim().match(/^\d+\.\s*\S/))
    .map(line => line.replace(/^\d+\.\s*/, '').trim())
    .filter(q => q.length > 0);
}

/**
 * Researcher node - generates structured response
 * @param {Object} state - Current graph state
 * @returns {Promise<Object>} Updated state with structured response
 */
async function researcherNode(state) {
  const { question, passedGuardrails, mode = 'learn', contentType = 'both' } = state;

  // Skip if guardrails failed
  if (!passedGuardrails) {
    return state;
  }

  try {
    const complexity = detectComplexity(question);
    const topic = detectTopic(question);

    // Generate code first if needed
    let code = '';
    if (contentType === 'code' || contentType === 'both') {
      code = await generateAlgorithmCode(question, topic, complexity);
    }

    // Generate appropriate explanation
    let explanation = '';
    if (contentType === 'explain' || contentType === 'both') {
      // Generate conceptual explanation
      explanation = await generateExplanation(question, complexity, mode, contentType);
    } else if (contentType === 'code' && code) {
      // Generate code explanation when code-only mode
      explanation = await generateCodeExplanation(code, question, topic, complexity);
    }

    // Extract structured data
    const { timeComplexity, spaceComplexity } = extractComplexity(explanation);
    const steps = extractSteps(explanation);
    const followUpQuestions = extractFollowUpQuestions(explanation);

    // Build topics array
    const topics = [topic];
    if (explanation.includes('edge cases')) topics.push('Edge Cases');
    if (explanation.includes('optimization')) topics.push('Optimization');

    // Construct structured response
    // Generate interview feedback scores
    const interviewFeedback = scoreExplanation(explanation);

    const structuredResponse = {
      explanation: explanation || null,
      code: code || null,
      steps: steps.length > 0 ? steps : null,
      diagram: null, // Will be set by media node
      topics: topics,
      level: complexity,
      timeComplexity,
      spaceComplexity,
      followUpQuestions: followUpQuestions.slice(0, 3),
      interviewFeedback: interviewFeedback
    };

    console.log("AI structured response:", structuredResponse);

    return {
      ...state,
      explanation: structuredResponse.explanation,
      code: structuredResponse.code,
      steps: structuredResponse.steps,
      topics: structuredResponse.topics,
      complexity: complexity,
      topic: topic,
      timeComplexity,
      spaceComplexity,
      followUpQuestions: structuredResponse.followUpQuestions,
      interviewFeedback: interviewFeedback,
      structuredResponse
    };
  } catch (error) {
    console.error('Researcher node error:', error);
    return {
      ...state,
      explanation: `Error generating explanation: ${error.message}`,
      complexity: 'Intermediate',
      topic: 'General',
      interviewFeedback: {
        clarity: 0,
        technicalDepth: 0,
        coverage: 0,
        overallScore: 0
      },
      structuredResponse: {
        explanation: null,
        code: null,
        steps: [],
        topics: ['General'],
        level: 'Intermediate',
        timeComplexity: 'O(n)',
        spaceComplexity: 'O(1)',
        followUpQuestions: [],
        interviewFeedback: {
          clarity: 0,
          technicalDepth: 0,
          coverage: 0,
          overallScore: 0
        }
      }
    };
  }
}

module.exports = {
  researcherNode
};
