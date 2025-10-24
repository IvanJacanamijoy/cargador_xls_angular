import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import * as XLSX from 'xlsx';
import { SheetData } from '../../models/sheet-data.models';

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

  readonly validColumns = [
    'id', 'nombre completo', 'fecha de nacimiento', 'direccion',
    'localidad y codigo postal', 'telefono', 'correo electronico', 'fecha de alta', 'grupo de clientes'
  ];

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
          const isValid = this.validateSheet(columns);

          return { name, data: sheetData, isValid, columns };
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

  validateSheet(columns: string[]): boolean {
    return this.validColumns.every(col => columns.includes(col));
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
    const removedSheets = this.sheets.filter(sheet => !this.selectedSheets.has(sheet.name));

    const message = `
      Hojas que se mantendrán: ${keptSheets.map(s => s.name).join(', ')}
      Hojas que se eliminarán: ${removedSheets.map(s => s.name).join(', ')}

      ¿Está seguro de continuar?
    `;

    if (confirm(message)) {
      this.sheetsConfirmed.emit(keptSheets);
    }
  }

  normalize(text: string): string {
    console.log('Original text:', text);
    const normalized = text
      .normalize('NFD') // descompone acentos
      .replace(/[\u0300-\u036f]/g, '') // elimina marcas diacríticas
      .trim()
      .toLowerCase();
    console.log('Normalized text:', normalized);
    return normalized;
  }


}
