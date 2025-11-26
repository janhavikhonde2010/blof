import { LeadData } from '@shared/types';

const SPREADSHEET_ID = '1QZyxH1tyN-TwGSocFUAqfv7bqEYdOYl8MISYCTqmZes';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Sheet1`;

interface Suggestions {
  accountIds: string[];
  dates: string[];
  names: string[];
}

let cachedSuggestions: Suggestions | null = null;

export async function fetchSuggestions(): Promise<Suggestions> {
  // Return cached suggestions if available
  if (cachedSuggestions) {
    return cachedSuggestions;
  }

  try {
    const response = await fetch(SHEET_URL);
    const csvText = await response.text();
    
    // Parse CSV data
    const lines = csvText.split('\n');
    
    const accountIds = new Set<string>();
    const dates = new Set<string>();
    const names = new Set<string>();
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      
      const values = line.split(',').map(v => v.replace(/"/g, '').trim());
      
      if (values[0]) accountIds.add(values[0]); // Account ID
      if (values[1]) dates.add(values[1]);     // Date
      if (values[2]) names.add(values[2]);     // Name
    }
    
    cachedSuggestions = {
      accountIds: Array.from(accountIds).sort(),
      dates: Array.from(dates).sort((a, b) => {
        // Sort dates in descending order (most recent first)
        const [dayA, monthA, yearA] = a.split('-').map(Number);
        const [dayB, monthB, yearB] = b.split('-').map(Number);
        const dateA = new Date(yearA, monthA - 1, dayA);
        const dateB = new Date(yearB, monthB - 1, dayB);
        return dateB.getTime() - dateA.getTime();
      }),
      names: Array.from(names).sort(),
    };
    
    return cachedSuggestions;
  } catch (error) {
    console.error('Error fetching suggestions:', error);
    return { accountIds: [], dates: [], names: [] };
  }
}

export function clearSuggestionsCache() {
  cachedSuggestions = null;
}
