import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import * as XLSX from 'xlsx';
import { SheetData } from '../../models/sheet-data.models';
import { UploadService } from '../../services/upload.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-excel-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './excel-preview.component.html',
  styleUrls: ['./excel-preview.component.css'],
})
export class ExcelPreviewComponent {
  @Input() file: File | null = null;
  @Output() validationComplete = new EventEmitter<boolean>();
  @Output() sheetsConfirmed = new EventEmitter<SheetData[]>();

  sheets: SheetData[] = [];
  selectedSheets: Set<string> = new Set();
  validColumns: string[] = [];

  constructor(private uploadService: UploadService) {}

  ngOnInit() {
    this.getValidColumns();
  }

  getValidColumns() {
    this.uploadService.getUploadSchema().subscribe({
      next: (schema) => {
        this.validColumns = schema.valid_columns;
      },
      error: (err) => console.error('Error al obtener el esquema de carga:', err)
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file']?.currentValue) {
      this.readExcelFile();
    }
  }

  readExcelFile(): void {
    if (!this.file) return;

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        this.sheets = workbook.SheetNames.map(name => {
          const sheet = workbook.Sheets[name];
          const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

          const rawColumns = Array.isArray(sheetData[0]) ? sheetData[0] : [];
          const columns = rawColumns.map(col => this.normalize(col));
          const { isValid, missingColumns } = this.validateSheet(columns);

          return { 
            name, 
            data: sheetData, 
            isValid, 
            columns,
            missing_columns: missingColumns
          };
        });

        this.validateFile();
      } catch (error) {
        console.error('Error al leer el archivo Excel:', error);
        this.sheets = [];
        this.validationComplete.emit(false);
      }
    };

    reader.readAsArrayBuffer(this.file);
  }

  validateSheet(columns: string[]): { isValid: boolean, missingColumns: string[] } {
    const missingColumns = this.validColumns.filter(col => !columns.includes(this.normalize(col)));
    return {
      isValid: missingColumns.length === 0,
      missingColumns
    };
  }

  validateFile(): void {
    const isValid = this.sheets.some(sheet => sheet.isValid);
    this.validationComplete.emit(isValid);
  }

  toggleSheetSelection(sheetName: string): void {
    const sheet = this.sheets.find(s => s.name === sheetName);
    if (!sheet?.isValid) return;

    this.selectedSheets.has(sheetName)
      ? this.selectedSheets.delete(sheetName)
      : this.selectedSheets.add(sheetName);
  }

  confirmSelection(): void {
    const keptSheets = this.sheets.filter(sheet => this.selectedSheets.has(sheet.name));
    this.sheetsConfirmed.emit(keptSheets);
  }

  normalize(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  }
}
