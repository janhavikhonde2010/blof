import { format, parse, isValid } from 'date-fns';

/**
 * Formats a date to match the Google Sheets format: DD-M-YYYY
 */
export function formatDateForAPI(date: Date): string {
  return format(date, 'd-M-yyyy');
}

/**
 * Formats a date for display in the UI
 */
export function formatDateForDisplay(date: Date): string {
  return format(date, 'PPP');
}

/**
 * Parses various date string formats and returns a Date object
 */
export function parseDate(dateString: string): Date | null {
  const formats = [
    'd-M-yyyy',     // Primary format used in sheets: 28-8-2025
    'dd-M-yyyy',    // Variation: 28-8-2025
    'd-MM-yyyy',    // Variation: 28-08-2025
    'dd-MM-yyyy',   // Full format: 28-08-2025
    'yyyy-MM-dd',   // ISO format
    'MM/dd/yyyy',
    'dd/MM/yyyy',
    'MM-dd-yyyy',
    'yyyy/MM/dd',
  ];

  for (const dateFormat of formats) {
    try {
      const parsed = parse(dateString, dateFormat, new Date());
      if (isValid(parsed)) {
        return parsed;
      }
    } catch {
      continue;
    }
  }

  return null;
}

/**
 * Validates if a date string is in a recognizable format
 */
export function isValidDateString(dateString: string): boolean {
  return parseDate(dateString) !== null;
}
