/**
 * Formats suggestion text that may be in paragraph form
 * Handles line breaks, bullet points, and proper spacing
 */
export function formatSuggestions(text: string): string {
  if (!text || text.trim() === '') return '';
  
  // Clean up the text
  let formatted = text.trim();
  
  // Replace multiple spaces with single space
  formatted = formatted.replace(/\s+/g, ' ');
  
  // Handle common paragraph separators
  formatted = formatted.replace(/\.\s+/g, '.\n');
  
  // Handle bullet points or numbered lists
  formatted = formatted.replace(/(\d+\.|[-•*])\s*/g, '\n$1 ');
  
  // Remove multiple newlines
  formatted = formatted.replace(/\n\s*\n/g, '\n');
  
  // Trim final result
  return formatted.trim();
}

/**
 * Converts formatted suggestions to React-friendly JSX structure
 */
export function parseSuggestionsToJSX(text: string): string[] {
  const formatted = formatSuggestions(text);
  return formatted.split('\n').filter(line => line.trim() !== '');
}

/**
 * Gets a short preview of suggestions for table display
 */
export function getSuggestionPreview(text: string, maxLength: number = 50): string {
  const formatted = formatSuggestions(text);
  const firstLine = formatted.split('\n')[0] || '';
  
  if (firstLine.length <= maxLength) {
    return firstLine;
  }
  
  return firstLine.substring(0, maxLength - 3) + '...';
}
