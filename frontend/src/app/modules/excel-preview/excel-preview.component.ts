import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import * as XLSX from 'xlsx';
import { SheetData } from '../../models/sheet-data.models';

/**
 * Componente para previsualizar y validar archivos Excel.
 * Permite seleccionar hojas válidas y confirmar la selección.
 */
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

  /**
   * Detecta cambios en las propiedades de entrada y lee el archivo Excel si se ha seleccionado uno nuevo.
   * param changes Cambios detectados en las propiedades de entrada.
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file']?.currentValue) {
      this.readExcelFile();
    }
  }

  /**
   * Lee el archivo Excel seleccionado, procesa sus hojas y valida su contenido.
   */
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

  /**
   * Valida si una hoja contiene todas las columnas requeridas.
   * param columns Array de nombres de columnas en la hoja.
   * returns true si la hoja es válida, false en caso contrario.
   */
  validateSheet(columns: string[]): boolean {
    return this.validColumns.every(col => columns.includes(col));
  }

  /**
   * Valida el archivo completo y emite el resultado de la validación.
   */
  validateFile(): void {
    const isValid = this.sheets.some(sheet => sheet.isValid);
    this.validationComplete.emit(isValid);
  }

  /**
   * Alterna la selección de una hoja específica.
   * param sheetName Nombre de la hoja a seleccionar o deseleccionar.
   */
  toggleSheetSelection(sheetName: string): void {
    const sheet = this.sheets.find(s => s.name === sheetName);
    if (!sheet?.isValid) return;

    this.selectedSheets.has(sheetName)
      ? this.selectedSheets.delete(sheetName)
      : this.selectedSheets.add(sheetName);
  }

  /**
   * Confirma la selección de hojas y emite las hojas seleccionadas.
   * Muestra un mensaje de confirmación antes de emitir.
   */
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

  /**
   * Normaliza un texto eliminando acentos, espacios en blanco y convirtiéndolo a minúsculas.
   * param text Texto a normalizar.
   * returns Texto normalizado.
   */
  normalize(text: string): string {
    const normalized = text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLowerCase();
    return normalized;
  }
}
