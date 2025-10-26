import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataTableComponent } from '../data-table/data-table.component';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { BatchSelectorComponent } from '../batch-selector/batch-selector.component';
import { OnInit } from '@angular/core';
import { UploadedRow } from '../../models/uploaded-row';
import { UploadService } from '../../services/upload.service';
import { ExcelPreviewComponent } from '../excel-preview/excel-preview.component';
import { SheetData } from '../../models/sheet-data.models';

@Component({
  selector: 'app-uploader',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DataTableComponent,
    ProgressBarComponent,
    BatchSelectorComponent,
    ExcelPreviewComponent
  ],
  templateUrl: './uploader.component.html',
  styleUrls: ['./uploader.component.scss']
})
export class UploaderComponent implements OnInit {
  file: File | null = null;
  progress = 0;
  status: { message: string, type: 'info' | 'success' | 'error' } | null = null;
  uploadedData: UploadedRow[] = [];
  batchId: string | null = null;
  availableBatches: string[] = [];
  currentPage = 0;
  rowsPerPage = 30;
  Math: any;
  confirmedSheets: SheetData[] = [];

  constructor(private uploadService: UploadService) { }

  ngOnInit(): void {
    this.fetchBatches();
  }

  get paginatedData(): UploadedRow[] {
    const start = this.currentPage * this.rowsPerPage;
    return this.uploadedData.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.uploadedData.length / this.rowsPerPage);
  }

  fetchBatches(): void {
    this.uploadService.getBatches().subscribe({
      next: res => this.availableBatches = res,
      error: err => this.showError('Error al obtener lotes', err)
    });
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
    this.status = null;
    this.progress = 0;
  }

  onValidationComplete(isValid: boolean): void {
    if (isValid) {
      this.showInfo('Archivo validado correctamente');
    } else {
      this.showError('El archivo no es válido');
    }
  }

  onSheetsConfirmed(sheets: SheetData[]): void {
    this.confirmedSheets = sheets;
    this.showInfo(`${sheets.length} hojas seleccionadas para carga`);
  }

  handleUpload(): void {
    if (!this.file) return;

    const formData = new FormData();
    formData.append('file', this.file);

    this.progress = 10;
    console.log(formData);
    this.showInfo('Iniciando carga del archivo...');

    this.uploadService.initUpload(formData).subscribe({
      next: res => {
        this.batchId = res.batch_id;
        this.progress = 30;
        this.showInfo('Archivo cargado. Iniciando validación...');
        if (this.batchId) {
        this.validateBatch(this.batchId, formData);
        } else {
          this.showError('No se recibió un ID de lote válido');
  }
      },
      error: err => this.showError('Error en la carga del archivo', err)
    });
  }

  validateBatch(batchId: string, formData: FormData): void {
    console.log(formData);
    this.uploadService.validateBatch(batchId, formData).subscribe({
      next: validationResult => {
        this.progress = 50;
        this.showInfo('Validación completada. Procesando hojas...');
        this.handleSheetSelection(validationResult.sheets);
      },
      error: err => this.showError('Error en la validación del lote', err)
    });
  }

  handleSheetSelection(sheets: any[]): void {
    if (!this.batchId) {
      this.showError('No hay un ID de lote válido');
      return;
    }

    if (this.confirmedSheets.length === 0) {
      this.showError('No se han seleccionado hojas para procesar');
      return;
    }

    const selectedSheetNames = this.confirmedSheets.map(sheet => sheet.name);
    console.log('Hojas seleccionadas:', selectedSheetNames);
    this.uploadService.selectSheets(this.batchId, selectedSheetNames).subscribe({
      next: () => {
        this.progress = 70;
        this.showInfo('Hojas seleccionadas. Transformando datos...');
        this.transformBatch();
      },
      error: err => this.showError('Error al seleccionar hojas', err)
    });
  }

  transformBatch(): void {
    if (!this.batchId) {
      this.showError('No hay un ID de lote válido');
      return;
    }
    this.uploadService.transformBatch(this.batchId).subscribe({
      next: () => {
        this.progress = 80;
        this.showInfo('Datos transformados. Confirmando carga...');
        this.confirmBatch();
      },
      error: err => this.showError('Error al transformar el lote', err)
    });
  }

  confirmBatch(): void {
    if (!this.batchId) {
      this.showError('No hay un ID de lote válido');
      return;
    }
    this.uploadService.confirmBatch(this.batchId).subscribe({
      next: () => {
        this.progress = 90;
        this.showInfo('Carga confirmada. Obteniendo resultados...');
        this.getBatchResult();
      },
      error: err => this.showError('Error al confirmar el lote', err)
    });
  }

  getBatchResult(): void {
    if (!this.batchId) {
      this.showError('No hay un ID de lote válido');
      return;
    }
    this.uploadService.getBatchResult(this.batchId).subscribe({
      next: result => {
        this.uploadedData = result.sheets.flatMap((sheet: any) => sheet.data);
        this.progress = 100;
        this.showSuccess('Proceso de carga completado con éxito');
        this.fetchBatches();
      },
      error: err => this.showError('Error al obtener resultados del lote', err)
    });
  }

  handleBatchSelect(batch: string): void {
    this.batchId = batch;
    this.currentPage = 0;
    this.showInfo('Cargando datos del lote seleccionado...');
    this.uploadService.getBatchData(batch).subscribe({
      next: data => {
        this.uploadedData = data || [];
        this.showSuccess('Datos del lote cargados correctamente');
      },
      error: err => this.showError('Error al cargar lote', err)
    });
  }

  private showInfo(message: string): void {
    this.status = { message, type: 'info' };
  }

  private showSuccess(message: string): void {
    this.status = { message, type: 'success' };
  }

  private showError(message: string, error?: any): void {
    console.error(message, error);
    this.status = { message, type: 'error' };
  }
}

