import { Component, OnInit } from '@angular/core';
import { UploadService } from '../../services/upload.service';

@Component({
  selector: 'app-upload-schema',
  templateUrl: './upload-schema.component.html',
  styleUrls: ['./upload-schema.component.css']
})
export class UploadSchemaComponent implements OnInit {
  validColumns: string[] = [];
  semanticEquivalences: { [key: string]: string } = {};

  constructor(private uploadService: UploadService) {}

  ngOnInit() {
    this.loadSchema();
  }

  loadSchema() {
    this.uploadService.getUploadSchema().subscribe({
      next: (schema) => {
        this.validColumns = schema.valid_columns;
        this.semanticEquivalences = schema.semantic_equivalences;
      },
      error: (err) => console.error('Error al cargar el esquema:', err)
    });
  }
}