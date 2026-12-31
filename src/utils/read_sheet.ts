import type ParsedSheet from '../types/parsed_sheet';

/** Excel's plain "CSV" is not UTF-8 on Windows: a sign like ½ would come out broken. */
async function textOf(file: File) {
  const bytes = await file.arrayBuffer();
  const text = new TextDecoder().decode(bytes);
  return text.includes('\uFFFD') ? new TextDecoder('windows-1252').decode(bytes) : text;
}

/**
 * Reads a CSV or Excel file in the browser: the first row's titles and the rows under them. The parsers load only when needed.
 * With `keepBlank`, empty rows stay, so a row's place in the list is its place in the file.
 */
export default async function readSheet(file: File, { keepBlank = false } = {}): Promise<ParsedSheet> {
  let table: unknown[][];
  if (/\.xlsx$/i.test(file.name)) {
    const { default: readXlsxFile } = await import('read-excel-file');
    table = await readXlsxFile(file);
  } else if (/\.(csv|txt)$/i.test(file.name)) {
    const { default: Papa } = await import('papaparse');
    table = Papa.parse<string[]>(await textOf(file), { skipEmptyLines: keepBlank ? false : 'greedy' }).data;
  } else {
    throw new Error('Pick a .csv or .xlsx file. In Excel or Google Sheets, use "Save as" or "Download" to get one.');
  }
  const [headers = [], ...rows] = table;
  if (!rows.some((row) => row.some((cell) => String(cell ?? '').trim()))) throw new Error('This file has no rows under the column titles.');
  return { fileName: file.name, headers: headers.map((cell, index) => String(cell ?? '').trim() || `Column ${index + 1}`), rows };
}
