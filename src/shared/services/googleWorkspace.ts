import { getAccessToken } from '@/shared/services/googleAuth';

export interface GoogleDriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
  iconLink?: string;
}

export interface SheetMetadata {
  spreadsheetId: string;
  title: string;
  sheets: {
    sheetId: number;
    title: string;
    index: number;
    rowCount?: number;
    columnCount?: number;
  }[];
}

export interface DocParagraph {
  text: string;
  style?: 'HEADING_1' | 'HEADING_2' | 'HEADING_3' | 'NORMAL_TEXT';
}

/**
 * Helper to ensure access token is available
 */
async function requireAccessToken(): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Google hesabı ile oturum açılmadı veya erişim belirteci süresi doldu. Lütfen tekrar giriş yapın.');
  }
  return token;
}

// ==========================================
// GOOGLE DRIVE SERVICES
// ==========================================

/**
 * List files from Google Drive (Google Docs or Google Sheets)
 */
export async function listDriveFiles(filterType?: 'docs' | 'sheets' | 'all'): Promise<GoogleDriveFile[]> {
  const token = await requireAccessToken();
  let q = "trashed = false";
  if (filterType === 'docs') {
    q += " and mimeType = 'application/vnd.google-apps.document'";
  } else if (filterType === 'sheets') {
    q += " and mimeType = 'application/vnd.google-apps.spreadsheet'";
  } else {
    q += " and (mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/vnd.google-apps.spreadsheet')";
  }

  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    q
  )}&fields=files(id,name,mimeType,modifiedTime,webViewLink,iconLink)&orderBy=modifiedTime desc&pageSize=20`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Google Drive listeleme başarısız: ${response.status}`);
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Delete a file from Google Drive (User Confirmation MUST precede this!)
 */
export async function deleteDriveFile(fileId: string): Promise<void> {
  const token = await requireAccessToken();
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Dosya silinemedi: ${response.status}`);
  }
}

// ==========================================
// GOOGLE DOCS SERVICES
// ==========================================

/**
 * Create a new Google Document with formatted headings and content sections
 */
export async function createGoogleDoc(
  title: string,
  sections: { title?: string; body: string }[]
): Promise<{ documentId: string; webViewLink: string; title: string }> {
  const token = await requireAccessToken();

  // 1. Create the blank document with title
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title }),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.error?.message || `Doküman oluşturulamadı: ${createRes.status}`);
  }

  const docData = await createRes.json();
  const documentId = docData.documentId;

  // 2. Prepare text content to insert
  let fullText = `${title}\n\n`;
  fullText += `Oluşturulma Tarihi: ${new Date().toLocaleString('tr-TR')}\n`;
  fullText += `Sistem: Sustina by Crossfield Society - Operasyonel Veri Platformu\n`;
  fullText += `------------------------------------------------------------\n\n`;

  for (const sec of sections) {
    if (sec.title) {
      fullText += `■ ${sec.title.toUpperCase()}\n`;
    }
    fullText += `${sec.body}\n\n`;
  }

  // 3. Insert text into document at index 1
  const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: fullText,
          },
        },
      ],
    }),
  });

  if (!updateRes.ok) {
    console.warn('Doc content insertion notice:', await updateRes.text().catch(() => ''));
  }

  const webViewLink = `https://docs.google.com/document/d/${documentId}/edit`;

  return {
    documentId,
    webViewLink,
    title,
  };
}

/**
 * Read Google Document metadata and content
 */
export async function getGoogleDoc(documentId: string): Promise<any> {
  const token = await requireAccessToken();
  const response = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Doküman okunamadı: ${response.status}`);
  }

  return response.json();
}

/**
 * Append text note to an existing Google Doc
 */
export async function appendTextToDoc(documentId: string, noteText: string): Promise<void> {
  const token = await requireAccessToken();
  const doc = await getGoogleDoc(documentId);
  // Get document end index
  const bodyContent = doc.body?.content || [];
  const lastElement = bodyContent[bodyContent.length - 1];
  const endIndex = lastElement ? lastElement.endIndex - 1 : 1;

  const formattedNote = `\n\n[Sustina Notu - ${new Date().toLocaleString('tr-TR')}]\n${noteText}\n`;

  const response = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: Math.max(1, endIndex) },
            text: formattedNote,
          },
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Dokümana not eklenemedi: ${response.status}`);
  }
}

// ==========================================
// GOOGLE SHEETS SERVICES
// ==========================================

export interface SheetCreationTab {
  title: string;
  headers: string[];
  rows: (string | number)[][];
}

/**
 * Create a new Google Spreadsheet with tabs, styled headers, and row data
 */
export async function createGoogleSpreadsheet(
  title: string,
  tabs: SheetCreationTab[]
): Promise<{ spreadsheetId: string; webViewLink: string; title: string }> {
  const token = await requireAccessToken();

  // 1. Create spreadsheet with specified sheets
  const sheetsPayload = tabs.map((t) => ({
    properties: {
      title: t.title,
    },
  }));

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title,
      },
      sheets: sheetsPayload,
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.error?.message || `E-Tablo oluşturulamadı: ${createRes.status}`);
  }

  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;

  // 2. Batch update values for each tab
  const dataValueRanges = tabs.map((t) => {
    const allRows = [t.headers, ...t.rows];
    return {
      range: `'${t.title}'!A1`,
      values: allRows,
    };
  });

  const valueRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: dataValueRanges,
      }),
    }
  );

  if (!valueRes.ok) {
    console.warn('Sheet values insertion notice:', await valueRes.text().catch(() => ''));
  }

  const webViewLink = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  return {
    spreadsheetId,
    webViewLink,
    title,
  };
}

/**
 * Get spreadsheet metadata (avoiding hardcoded sheet names)
 */
export async function getSpreadsheetMetadata(spreadsheetId: string): Promise<SheetMetadata> {
  const token = await requireAccessToken();
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=spreadsheetId,properties.title,sheets(properties(sheetId,title,index,gridProperties))`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `E-Tablo bilgileri alınamadı: ${res.status}`);
  }

  const data = await res.json();
  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'İsimsiz E-Tablo',
    sheets: (data.sheets || []).map((s: any) => ({
      sheetId: s.properties?.sheetId,
      title: s.properties?.title,
      index: s.properties?.index,
      rowCount: s.properties?.gridProperties?.rowCount,
      columnCount: s.properties?.gridProperties?.columnCount,
    })),
  };
}

/**
 * Read values from a specific sheet range
 */
export async function getSpreadsheetValues(spreadsheetId: string, range: string): Promise<any[][]> {
  const token = await requireAccessToken();
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Hücre verileri okunamadı: ${res.status}`);
  }

  const data = await res.json();
  return data.values || [];
}

/**
 * Append row data to a spreadsheet range
 */
export async function appendSpreadsheetRows(
  spreadsheetId: string,
  range: string,
  rows: (string | number)[][]
): Promise<void> {
  const token = await requireAccessToken();
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(
      range
    )}:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Satır eklenemedi: ${res.status}`);
  }
}
