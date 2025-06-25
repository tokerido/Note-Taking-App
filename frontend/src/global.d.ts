declare module '*.css';

// Global window extensions for XSS testing
declare global {
  interface Window {
    xssTestExecuted?: boolean;
    eventXssExecuted?: boolean;
    blockedXssTest?: boolean;
    clickXssTest?: boolean;
    errorXssTest?: boolean;
    editXssTest?: boolean;
    keyloggerActive?: boolean;
    keyloggerHandler?: (e: KeyboardEvent) => void;
    keyloggerInstalled?: boolean;
  }
}