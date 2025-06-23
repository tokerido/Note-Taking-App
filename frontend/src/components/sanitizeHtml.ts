export const sanitizeHTML = (html: string): string => {
  console.log('Original HTML:', html); // Debug log
  
  let sanitized = html;
  
  // Remove script tags (including self-closing and with attributes)
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/<script[^>]*>/gi, ''); // Self-closing script tags
  
  // Remove dangerous tags (including self-closing)
  sanitized = sanitized.replace(/<(iframe|object|embed|form|input|img)[^>]*\/?>/gi, '');
  
  // Remove ALL event handlers (more comprehensive)
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*(?:["'][^"']*["']|[^\s>]+)/gi, '');
  
  // Remove javascript: URLs (case insensitive)
  sanitized = sanitized.replace(/javascript\s*:/gi, '');
  
  // Remove data: URLs that could contain scripts
  sanitized = sanitized.replace(/data\s*:\s*[^,]*script/gi, '');
  
  // Remove style attributes that could contain expressions
  sanitized = sanitized.replace(/\s*style\s*=\s*["'][^"']*["']/gi, '');
  
  console.log('Sanitized HTML:', sanitized); // Debug log
  
  return sanitized;
};