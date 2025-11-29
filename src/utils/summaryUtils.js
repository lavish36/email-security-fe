/**
 * Utility functions for handling scan result summaries
 */

/**
 * Gets the summary text with priority: ai_summary > summary_text > quick_summary
 * @param {Object} data - The scan result data object
 * @returns {Object} - Object with summary text and whether it's AI-generated
 */
export const getSummaryText = (data) => {
  if (!data) {
    return { text: null, isAI: false };
  }

  // Priority: ai_summary > summary_text > quick_summary
  if (data.ai_summary && typeof data.ai_summary === 'string' && data.ai_summary.trim()) {
    return {
      text: data.ai_summary.trim(),
      isAI: true,
    };
  }

  if (data.summary_text && typeof data.summary_text === 'string' && data.summary_text.trim()) {
    return {
      text: data.summary_text.trim(),
      isAI: false,
    };
  }

  if (data.quick_summary && typeof data.quick_summary === 'string' && data.quick_summary.trim()) {
    return {
      text: data.quick_summary.trim(),
      isAI: false,
    };
  }

  return { text: null, isAI: false };
};

/**
 * Formats summary text with proper line breaks
 * Replaces \n\n with paragraph breaks and \n with line breaks
 * @param {string} text - The summary text to format
 * @returns {Array} - Array of paragraphs, each containing lines
 */
export const formatSummaryText = (text) => {
  if (!text) return [];

  // Split by double newlines to get paragraphs
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
  
  // Split each paragraph by single newlines to get lines
  return paragraphs.map(paragraph => 
    paragraph.split('\n').filter(line => line.trim())
  );
};

