import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-batch-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './batch-selector.component.html',
  styleUrls: ['./batch-selector.component.scss']
})
export class BatchSelectorComponent {
  @Input() batches: string[] = [];
  @Input() selectedBatch: string | null = null;
  @Output() batchSelected = new EventEmitter<string>();

  onSelect(batch: string): void {
    this.batchSelected.emit(batch);
  }
  onSelectEvent(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.batchSelected.emit(select.value);
  }

}
