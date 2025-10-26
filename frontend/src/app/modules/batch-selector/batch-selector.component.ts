import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

/**
 * Componente para seleccionar un lote (batch) de una lista de lotes disponibles.
 * Permite la selección de un lote y emite el lote seleccionado.
 */
@Component({
  selector: 'app-batch-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './batch-selector.component.html',
  styleUrls: ['./batch-selector.component.scss']
})
export class BatchSelectorComponent {
  /** Lista de lotes disponibles para selección. */
  @Input() batches: string[] = [];
  
  /** Lote actualmente seleccionado. */
  @Input() selectedBatch: string | null = null;
  
  /** Evento emitido cuando se selecciona un nuevo lote. */
  @Output() batchSelected = new EventEmitter<string>();

  /**
   * Maneja la selección de un lote.
   * param batch El lote seleccionado.
   */
  onSelect(batch: string): void {
    this.batchSelected.emit(batch);
  }

  /**
   * Maneja el evento de selección desde un elemento select del DOM.
   * param event El evento de cambio del elemento select.
   */
  onSelectEvent(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.batchSelected.emit(select.value);
  }
}
