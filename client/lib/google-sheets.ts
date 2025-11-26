const API_BASE = '/api/sheets';

export interface SheetData {
  sheetName: string;
  rows: Record<string, string>[];
  headers: string[];
}

export async function getSheetMetadata() {
  try {
    const response = await fetch(`${API_BASE}/metadata`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch sheet metadata');
    }
    return data;
  } catch (error) {
    console.error('Error fetching sheet metadata:', error);
    throw error;
  }
}

export async function getSheetData(sheetName: string): Promise<SheetData> {
  try {
    const response = await fetch(`${API_BASE}/data?sheetName=${encodeURIComponent(sheetName)}`);

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch sheet data');
    }
    const values = data.values || [];

    if (values.length === 0) {
      return {
        sheetName,
        rows: [],
        headers: [],
      };
    }

    const headers = values[0];
    const rows = values.slice(1).map(row => {
      const obj: Record<string, string> = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });

    return {
      sheetName,
      headers,
      rows,
    };
  } catch (error) {
    console.error('Error fetching sheet data:', error);
    throw error;
  }
}

export async function getAllSheets() {
  try {
    const metadata = await getSheetMetadata();
    return metadata.sheets.map((sheet: any) => sheet.properties.title);
  } catch (error) {
    console.error('Error getting sheet names:', error);
    throw error;
  }
}
