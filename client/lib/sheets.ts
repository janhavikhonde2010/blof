import { LeadData, SearchFilters } from '@shared/types';
import { parseDate } from '@/lib/date-utils';

const normalizeText = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/gi, '');
const normalizeDigits = (s: string) => s.replace(/\D/g, '');

const SPREADSHEET_ID = '1CaBWlv1q8cVTfW8G5s40Gw-ZnCLqglE6Xu96vqKC0z0';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=Sheet1`;

// Source: https://docs.google.com/spreadsheets/d/1CaBWlv1q8cVTfW8G5s40Gw-ZnCLqglE6Xu96vqKC0z0/edit?usp=sharing

// Helper function to parse CSV with quoted fields
function parseCSVLine(line: string): string[] {
  const result = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        current += '"';
        i++; // Skip next quote
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result.map(v => v.replace(/^"|"$/g, '').trim());
}

export async function fetchLeadData(filters: SearchFilters): Promise<LeadData[]> {
  try {
    const response = await fetch(SHEET_URL);
    const csvText = await response.text();

    // Parse CSV data
    const lines = csvText.split('\n');
    const headers = parseCSVLine(lines[0]);

    const data: LeadData[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) continue;

      const values = parseCSVLine(line);
      
      // Map CSV columns to our data structure
      // Columns: Account Name, Account ID, Date, User Name, User Phone no, Lead Quality, Lead Score, Highlight, Suggestion
      const leadData: LeadData = {
        accountName: values[0] || '',
        accountId: values[1] || '',
        date: values[2] || '',
        userName: values[3] || '',
        leadQuality: values[5] || '',
        leadScore: parseInt(values[6]) || 0,
        highlight: values[7] || '',
        suggestions: values[8] || '',
      };
      
      // Apply filters
      const matchesAccountId = !filters.accountId ||
        leadData.accountId === filters.accountId;

      // Inclusive date range filtering
      let matchesDate = true;
      if (filters.startDate && filters.endDate) {
        const lead = parseDate(leadData.date);
        const start = parseDate(filters.startDate);
        const end = parseDate(filters.endDate);
        if (!lead || !start || !end) {
          matchesDate = false;
        } else {
          const leadTime = new Date(lead.getFullYear(), lead.getMonth(), lead.getDate()).getTime();
          const startTime = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
          const endTime = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
          matchesDate = leadTime >= startTime && leadTime <= endTime;
        }
      }

      if (matchesAccountId && matchesDate) {
        data.push(leadData);
      }
    }
    
    // Sort by date desc (newest first)
    data.sort((a, b) => {
      const da = parseDate(a.date);
      const db = parseDate(b.date);
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return db.getTime() - da.getTime();
    });

    return data;
  } catch (error) {
    console.error('Error fetching lead data:', error);
    throw new Error('Failed to fetch data from Google Sheets');
  }
}
