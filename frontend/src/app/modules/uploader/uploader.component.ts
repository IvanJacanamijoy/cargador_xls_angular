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

/**
 * Componente para manejar la carga y visualización de archivos Excel.
 * Permite seleccionar archivos, cargarlos, mostrar progreso y visualizar datos en lotes.
 */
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
  confirmedSheets: SheetData[] = []; // ← hojas validadas y confirmadas

  constructor(private uploadService: UploadService) { }

  /**
   * Inicializa el componente obteniendo los lotes disponibles.
   */
  ngOnInit(): void {
    this.fetchBatches();
  }

  /**
   * Obtiene los datos paginados para mostrar en la tabla.
   * returns Array de filas para la página actual.
   */
  get paginatedData(): UploadedRow[] {
    const start = this.currentPage * this.rowsPerPage;
    return this.uploadedData.slice(start, start + this.rowsPerPage);
  }

  /**
   * Calcula el número total de páginas basado en los datos cargados.
   * returns Número total de páginas.
   */
  get totalPages(): number {
    return Math.ceil(this.uploadedData.length / this.rowsPerPage);
  }

  /**
   * Obtiene la lista de lotes disponibles del servicio.
   */
  fetchBatches(): void {
    this.uploadService.getBatches().subscribe({
      next: res => this.availableBatches = res.map((b: any) => b.batch_id),
      error: err => console.error('Error al obtener lotes:', err)
    });
  }

  /**
   * Maneja el cambio de archivo seleccionado por el usuario.
   * param event Evento de cambio de archivo.
   */
  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.file = input.files?.[0] ?? null;
  }

  /**
   * Actualiza las hojas confirmadas después de la validación del usuario.
   * param sheets Array de hojas de datos confirmadas.
   */
  onSheetsConfirmed(sheets: SheetData[]): void {
    this.confirmedSheets = sheets;
    console.log(this.confirmedSheets);
  }

  /**
   * Maneja el proceso de carga del archivo y procesamiento de lotes.
   * Inicia la carga, configura WebSocket para seguimiento de progreso,
   * y procesa las hojas confirmadas.
   */
  handleUpload(): void {
    if (!this.file || this.confirmedSheets.length === 0) return;

    this.uploadService.initUpload(this.file).subscribe({
      next: res => {
        this.batchId = res.batch_id;
        this.progress = 0;
        this.uploadedData = [];
        this.currentPage = 0;

        const socket = new WebSocket(`ws://localhost:8000/ws/progress/${this.batchId}`);
        socket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          this.progress = data.percentage;
          this.status = data;

          if (data.status === 'completed') {
            socket.close();
            this.uploadService.getBatchData(this.batchId!).subscribe({
              next: data => this.uploadedData = data || [],
              error: err => console.error('Error al obtener datos:', err)
            });
          }
        };

        socket.onerror = err => console.error('❌ Error en WebSocket:', err);
        socket.onclose = () => console.log('🔴 WebSocket cerrado');

        // Enviar solo hojas confirmadas
        const payload = {
          batchId: this.batchId,
          sheets: this.confirmedSheets.map(s => ({
            name: s.name,
            data: s.data
          }))
        };

        this.uploadService.processBatch(payload).subscribe();

        this.fetchBatches();
      },
      error: err => console.error('Error en la carga:', err)
    });
  }

  /**
   * Maneja la selección de un lote existente para visualización.
   * @param batch ID del lote seleccionado.
   */
  handleBatchSelect(batch: string): void {
    this.batchId = batch;
    this.currentPage = 0;
    this.uploadService.getBatchData(batch).subscribe({
      next: data => this.uploadedData = data || [],
      error: err => console.error('Error al cargar lote:', err)
    });
  }
}
