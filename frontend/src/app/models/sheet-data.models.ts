export interface SheetData {
  name: string;
  data: any[][];
  isValid: boolean;
  columns: string[];
  missing_columns: string[];
  corrected_headers?: { [key: string]: string };
  ignored_columns?: string[];
}
