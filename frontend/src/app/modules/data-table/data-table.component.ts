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

  readonly Math = Math;

  get paginatedData(): UploadedRow[] {
    const start = this.currentPage * this.rowsPerPage;
    return this.data.slice(start, start + this.rowsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.data.length / this.rowsPerPage);
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.pageChange.emit(this.currentPage - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.pageChange.emit(this.currentPage + 1);
    }
  }

  getHeaders(): string[] {
    return ['Código', 'Nombre', 'Nacimiento', 'Dirección', 'Localidad', 'Teléfono', 'Email', 'Alta', 'Grupo'];
  }

  getKeys(): (keyof UploadedRow)[] {
    return ['codigo_cliente', 'nombre_completo', 'fecha_nacimiento', 'direccion', 'localidad_cp', 'telefono', 'email', 'fecha_alta', 'grupo_clientes'];
  }

  getValue(row: UploadedRow, key: keyof UploadedRow): string {
    return row[key] || '-';
  }
}
