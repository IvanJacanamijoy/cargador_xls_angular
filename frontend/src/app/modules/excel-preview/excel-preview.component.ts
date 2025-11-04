import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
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
export class ExcelPreviewComponent implements OnInit, OnChanges {
  @Input() file: File | null = null;
  @Output() validationComplete = new EventEmitter<boolean>();
  @Output() sheetsConfirmed = new EventEmitter<SheetData[]>();

  sheets: SheetData[] = [];
  selectedSheets: Set<string> = new Set();
  validColumns: string[] = [];
  editingCell: string | null = null;
  isConfirmed: boolean = false;
  isHidden: boolean = false;

  constructor(private uploadService: UploadService) {}

  ngOnInit() {
    this.getValidColumns();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file'] && changes['file'].currentValue) {
      this.readExcelFile();
    }
  }

  getValidColumns() {
    this.uploadService.getUploadSchema().subscribe({
      next: (schema) => {
        this.validColumns = schema.valid_columns;
      },
      error: (err) => console.error('Error al obtener el esquema de carga:', err)
    });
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
    if (this.selectedSheets.size > 0) {
      const confirmMessage = `¿Está seguro de confirmar la selección de ${this.selectedSheets.size} hoja(s)?`;
      if (confirm(confirmMessage)) {
        const confirmedSheets = this.sheets.filter(sheet => this.selectedSheets.has(sheet.name));
        this.sheetsConfirmed.emit(confirmedSheets);
        this.isConfirmed = true;
        setTimeout(() => {
          this.isHidden = true;
        }, 2000); // Oculta el componente después de 2 segundos
      }
    }
  }

  normalize(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
  }

  startEdit(sheetIndex: number, rowIndex: number, cellIndex: number): void {
    this.editingCell = `${sheetIndex}-${rowIndex}-${cellIndex}`;
  }
  finishEdit(sheet: SheetData, rowIndex: number, cellIndex: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    sheet.data[rowIndex][cellIndex] = input.value;
    this.editingCell = null;
  }

  deleteRow(sheet: SheetData, rowIndex: number): void {
    if (confirm('¿Está seguro de que desea eliminar esta fila?')) {
      sheet.data.splice(rowIndex, 1);
    }
  }
}

