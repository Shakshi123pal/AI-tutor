/**
 * Researcher Agent
 * Generates context-aware explanations based on question characteristics
 */

class ResearcherAgent {
  /**
   * Generate content for the query
   * Detects complexity level from question and responds appropriately
   * @param {string} question - User question
   * @returns {Promise<string>} Generated explanation
   */
  async generateContent(question) {
    // Simulate API delay (in production: call to LLM or knowledge base)
    await new Promise(resolve => setTimeout(resolve, 500));

    // Detect complexity from question characteristics
    const complexity = this._detectComplexity(question);
    const content = this._generateWalkthrough(question, complexity);

    return content;
  }

  /**
   * Auto-detect complexity from question
   * @private
   */
  _detectComplexity(question) {
    const lower = question.toLowerCase();
    
    if (lower.includes('advanced') || lower.includes('optimize') || lower.includes('scale')) {
      return 'advanced';
    } else if (lower.includes('basics') || lower.includes('what is') || lower.includes('explain')) {
      return 'beginner';
    }
    return 'medium';
  }

  /**
   * Generate step-by-step walkthrough
   * @private
   */
  _generateWalkthrough(question, complexity) {
    const baseTemplate = `
# Understanding: ${question}

## Overview
This topic is crucial for placement preparation. Let's break it down systematically.

## Key Concepts
1. **Foundation**: Start with the basic principles and building blocks needed to understand this concept.
2. **Core Implementation**: Dive into how this works in practice with real examples.
3. **Best Practices**: Learn industry-standard approaches and common pitfalls to avoid.

## Step-by-Step Guide
${this._generateSteps(complexity)}

## Interview Tips
- Focus on explaining your approach clearly
- Be prepared to discuss trade-offs
- Have concrete examples ready
- Show your problem-solving process

## Practice Resources
- Start with basic examples and gradually increase complexity
- Review similar problems to identify patterns
- Time yourself to simulate interview conditions

## Summary
Master the fundamentals first, then expand to advanced scenarios. Practice consistently for best results.
    `;

    return baseTemplate;
  }

  /**
   * Generate complexity-appropriate steps
   * @private
   */
  _generateSteps(complexity) {
    const steps = {
      beginner: `
1. **Understand the Basics**: Grasp fundamental concepts with simple examples.
2. **Implement Simple Version**: Code a basic working solution.
3. **Test Common Cases**: Verify your solution handles typical scenarios.
      `,
      medium: `
1. **Understand Requirements**: Identify constraints and edge cases.
2. **Design Approach**: Plan your solution before coding.
3. **Implement Core Logic**: Build the main functionality.
4. **Handle Edge Cases**: Add validation and error handling.
5. **Optimize**: Review for performance improvements.
      `,
      advanced: `
1. **Analyze Problem Deeply**: Consider all constraints, trade-offs, and scalability.
2. **Design Architecture**: Plan system design with proper abstraction layers.
3. **Implement with Best Practices**: Follow SOLID principles and design patterns.
4. **Extensive Testing**: Unit, integration, and stress testing.
5. **Performance Analysis**: Profile and optimize critical paths.
6. **Production Readiness**: Add monitoring, logging, and recovery mechanisms.
      `
    };

    return steps[complexity] || steps['medium'];
  }
}

module.exports = {
  ResearcherAgent
};
