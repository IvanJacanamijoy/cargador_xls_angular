import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadedRow } from '../../models/uploaded-row';

/**
 * Componente para mostrar una tabla de datos paginada.
 * Permite navegar entre páginas y muestra los datos de las filas cargadas.
 */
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

  /**
   * Obtiene los datos paginados para la página actual.
   * returns Array de UploadedRow para la página actual.
   */
  get paginatedData(): UploadedRow[] {
    const start = this.currentPage * this.rowsPerPage;
    return this.data.slice(start, start + this.rowsPerPage);
  }

  /**
   * Calcula el número total de páginas basado en la cantidad de datos y filas por página.
   * returns Número total de páginas.
   */
  get totalPages(): number {
    return Math.ceil(this.data.length / this.rowsPerPage);
  }

  /**
   * Navega a la página anterior si es posible.
   * Emite un evento con el nuevo número de página.
   */
  previousPage(): void {
    if (this.currentPage > 0) {
      this.pageChange.emit(this.currentPage - 1);
    }
  }

  /**
   * Navega a la página siguiente si es posible.
   * Emite un evento con el nuevo número de página.
   */
  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.pageChange.emit(this.currentPage + 1);
    }
  }

  /**
   * Obtiene los encabezados de la tabla.
   * @returns Array de strings con los nombres de las columnas.
   */
  getHeaders(): string[] {
    return ['Código', 'Nombre', 'Nacimiento', 'Dirección', 'Localidad', 'Teléfono', 'Email', 'Alta', 'Grupo'];
  }

  /**
   * Obtiene las claves correspondientes a cada columna de UploadedRow.
   * returns Array de claves de UploadedRow.
   */
  getKeys(): (keyof UploadedRow)[] {
    return ['codigo_cliente', 'nombre_completo', 'fecha_nacimiento', 'direccion', 'localidad_cp', 'telefono', 'email', 'fecha_alta', 'grupo_clientes'];
  }

  /**
   * Obtiene el valor de una celda específica de la tabla.
   * param row Fila de datos (UploadedRow).
   * param key Clave de la propiedad a obtener.
   * returns Valor de la celda como string, o '-' si es nulo o indefinido.
   */
  getValue(row: UploadedRow, key: keyof UploadedRow): string {
    return row[key] || '-';
  }
}
