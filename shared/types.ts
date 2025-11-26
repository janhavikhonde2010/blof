export interface LeadData {
  accountId: string;
  accountName: string;
  date: string;
  userName: string;
  leadQuality: string;
  leadScore: number;
  highlight: string;
  suggestions?: string;
}

export interface SearchFilters {
  accountId: string;
  startDate: string; // DD-M-YYYY
  endDate: string;   // DD-M-YYYY
}
