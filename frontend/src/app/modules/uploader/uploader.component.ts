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
  styleUrls: ['./uploader.component.css']
})
export class UploaderComponent implements OnInit {
  file: File | null = null;
  progress = 0;
  status: any = null;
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
      error: err => console.error('Error al obtener lotes:', err)
    });
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
  }

  onSheetsConfirmed(sheets: SheetData[]): void {
    this.confirmedSheets = sheets;
  }

  handleUpload(): void {
    if (!this.file || this.confirmedSheets.length === 0) return;

    this.uploadService.initUpload(this.file).subscribe({
      next: res => {
        this.batchId = res.batch_id;
        this.validateAndProcessBatch();
      },
      error: err => console.error('Error en la carga:', err)
    });
  }

  validateAndProcessBatch(): void {
    this.uploadService.validateBatch(this.batchId!).subscribe({
      next: validationResult => {
        this.handleSheetSelection(validationResult.sheets);
      },
      error: err => console.error('Error en la validación:', err)
    });
  }

  handleSheetSelection(sheets: any[]): void {
    // Aquí iría la lógica para que el usuario seleccione las hojas válidas
    // Por ahora, seleccionaremos todas las hojas válidas automáticamente
    const validSheets = sheets.filter(sheet => sheet.is_valid).map(sheet => sheet.name);

    this.uploadService.selectSheets(this.batchId!, validSheets).subscribe({
      next: () => this.transformBatch(),
      error: err => console.error('Error al seleccionar hojas:', err)
    });
  }

  transformBatch(): void {
    this.uploadService.transformBatch(this.batchId!).subscribe({
      next: () => this.confirmBatch(),
      error: err => console.error('Error al transformar el lote:', err)
    });
  }

  confirmBatch(): void {
    this.uploadService.confirmBatch(this.batchId!).subscribe({
      next: () => this.getBatchResult(),
      error: err => console.error('Error al confirmar el lote:', err)
    });
  }

  getBatchResult(): void {
    this.uploadService.getBatchResult(this.batchId!).subscribe({
      next: result => {
        this.uploadedData = result.sheets.flatMap((sheet: any) => sheet.data);
        this.fetchBatches();
      },
      error: err => console.error('Error al obtener resultados del lote:', err)
    });
  }
  handleBatchSelect(batch: string): void {
    this.batchId = batch;
    this.currentPage = 0;
    this.uploadService.getBatchData(batch).subscribe({
      next: data => this.uploadedData = data || [],
      error: err => console.error('Error al cargar lote:', err)
    });
  }
}

