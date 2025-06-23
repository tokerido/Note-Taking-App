export const sanitizeHTML = (html: string): string => {
  // Remove script tags completely
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove dangerous event handlers
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
  
  // Remove javascript: URLs
  sanitized = sanitized.replace(/javascript:/gi, '');
  
  // Remove dangerous tags
  sanitized = sanitized.replace(/<(iframe|object|embed|form|input|img)[^>]*>/gi, '');
  
  return sanitized;
};