/**
 * HTML Sanitizer Utility
 * Removes potentially dangerous HTML but keeps safe formatting tags
 */

// List of allowed HTML tags
const ALLOWED_TAGS = ['b', 'i', 'u', 'p', 'br', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'img', 'span', 'div', 'em', 'strong'];
// List of allowed attributes
const ALLOWED_ATTRS = ['href', 'src', 'alt', 'style', 'class', 'target'];
// Dangerous attributes that could execute JavaScript
const DANGEROUS_ATTRS = ['onclick', 'onload', 'onerror', 'onmouseover', 'onmouseout', 'onkeydown', 'onkeypress'];

/**
 * Sanitizes HTML content to prevent XSS attacks
 * @param html The HTML string to sanitize
 * @returns Sanitized HTML string
 */
export const sanitizeHtml = (html: string): string => {
  if (!html) return '';

  try {
    // Create a DOM parser
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Process all elements recursively
    function processNode(node: Element) {
      // Check if current tag is allowed
      if (!ALLOWED_TAGS.includes(node.tagName.toLowerCase())) {
        // Replace with text content if tag is not allowed
        const textContent = node.textContent || '';
        node.replaceWith(textContent);
        return;
      }
      
      // Remove dangerous attributes
      Array.from(node.attributes).forEach(attr => {
        const attrName = attr.name.toLowerCase();
        if (
          DANGEROUS_ATTRS.includes(attrName) || 
          attrName.startsWith('on') || 
          !ALLOWED_ATTRS.includes(attrName)
        ) {
          node.removeAttribute(attr.name);
        }
      });
      
      // Process all child nodes
      Array.from(node.children).forEach(child => {
        processNode(child);
      });
    }
    
    // Process the body
    Array.from(doc.body.children).forEach(node => {
      processNode(node);
    });
    
    return doc.body.innerHTML;
  } catch (error) {
    console.error('Sanitization error:', error);
    // If any error occurs during sanitization, return empty string as failsafe
    return '';
  }
};

// A simpler Node.js server-side version without the DOM API
export const sanitizeHtmlServer = (html: string): string => {
  if (!html) return '';

  // This is a simplified version - in production you would use a more robust library
  // like DOMPurify, but for this assignment we're creating our own implementation
  
  // Replace script tags and their content
  html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Replace event handlers (on*)
  html = html.replace(/\son\w+=['"][^'"]*['"]/gi, '');
  
  // Replace javascript: URLs
  html = html.replace(/javascript:/gi, 'blocked:');
  
  // Replace data: URLs (can be used for XSS)
  html = html.replace(/data:/gi, 'blocked:');
  
  return html;
};