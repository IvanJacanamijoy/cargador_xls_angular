import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataTableComponent } from '../../components/data-table/data-table.component';
import { ProgressBarComponent } from '../../components/progress-bar/progress-bar.component';
import { BatchSelectorComponent } from '../../components/batch-selector/batch-selector.component';
import { OnInit } from '@angular/core';
import { UploadedRow } from '../../models/uploaded-row';
import { UploadService } from '../../services/upload.service';


@Component({
  selector: 'app-uploader',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DataTableComponent,
    ProgressBarComponent,
    BatchSelectorComponent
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
      next: res => this.availableBatches = res.map((b: any) => b.batch_id),
      error: err => console.error('Error al obtener lotes:', err)
    });
  }

  handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.file = input.files[0];
    }
  }

  handleUpload(): void {
    if (!this.file) return;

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

        this.uploadService.processBatch(this.batchId!).subscribe();
        this.fetchBatches();
      },
      error: err => console.error('Error en la carga:', err)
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
