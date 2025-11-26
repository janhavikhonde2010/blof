import { Request, Response } from 'express';

const API_KEY = process.env.GOOGLE_SHEETS_API_KEY;
const SPREADSHEET_ID = '11XBsWylJNhfU1Gd-y81I47fN5Vui78XC8tPTiQk5Yfc';
const BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets';

export async function getSheetMetadata(req: Request, res: Response) {
  try {
    if (!API_KEY) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const response = await fetch(
      `${BASE_URL}/${SPREADSHEET_ID}?key=${API_KEY}`
    );

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Google Sheets API returned ${response.status}` 
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error fetching sheet metadata:', error);
    res.status(500).json({ error: 'Failed to fetch sheet metadata' });
  }
}

export async function getSheetData(req: Request, res: Response) {
  try {
    if (!API_KEY) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const { sheetName } = req.query;
    
    if (!sheetName || typeof sheetName !== 'string') {
      return res.status(400).json({ error: 'Sheet name is required' });
    }

    const range = `'${sheetName}'!A:Z`;
    const response = await fetch(
      `${BASE_URL}/${SPREADSHEET_ID}/values/${encodeURIComponent(range)}?key=${API_KEY}`
    );

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Google Sheets API returned ${response.status}` 
      });
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error fetching sheet data:', error);
    res.status(500).json({ error: 'Failed to fetch sheet data' });
  }
}
