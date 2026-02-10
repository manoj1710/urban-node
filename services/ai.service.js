const axios = require('axios');

const AI_BASE_URL = 'http://localhost:8000';

const AiService = {
  /**
   * Check if AI backend is running
   */
  async checkHealth() {
    try {
      const response = await axios.get(`${AI_BASE_URL}/health`);
      return response.data;
    } catch (error) {
      console.error("AI Service Error: Health check failed.", error.message);
      return { status: "offline", error: error.message };
    }
  },

  /**
   * Get priority score for a batch
   * @param {Object} batchData
   */
  async getPriorityScore(batchData) {
    try {
      // Assuming batchData is formatted correctly for the AI model
      // Or we map it here if necessary.
      // For now passing raw batchData, but in a real scenario we'd conform to AI schema.
      const response = await axios.post(`${AI_BASE_URL}/ai/priority-score`, batchData);
      return response.data;
    } catch (error) {
      console.error("AI Service Error: Failed to get priority score.", error.message);
      // Fallback or rethrow
      return { 
        priority_score: 50, // Default mid-priority
        confidence: 0,
        reasoning: "AI Service Unavailable - Defaulting to Standard Priority"
      };
    }
  },

  /**
   * Analyze routes
   * @param {Object} routeData
   */
  async analyzeRoute(routeData) {
    try {
      const response = await axios.post(`${AI_BASE_URL}/ai/route-analysis`, routeData);
      return response.data;
    } catch (error) {
       console.error("AI Service Error: Failed to analyze route.", error.message);
       return null;
    }
  }
};

module.exports = AiService;
