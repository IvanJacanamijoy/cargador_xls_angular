import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadedRow } from '../../models/uploaded-row';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.css']
})
export class DataTableComponent {
  @Input() data: UploadedRow[] = [];
  @Input() currentPage: number = 0;
  @Input() rowsPerPage: number = 30;
  @Output() pageChange = new EventEmitter<number>();

  get paginatedData(): UploadedRow[] {
    const start = this.currentPage * this.rowsPerPage;
    return this.data.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.rowsPerPage);
  }

  previousPage(): void {
    this.pageChange.emit(Math.max(this.currentPage - 1, 0));
  }

  nextPage(): void {
    this.pageChange.emit(Math.min(this.currentPage + 1, this.totalPages - 1));
  }
}
