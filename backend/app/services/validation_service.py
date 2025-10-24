import json
from typing import List, Dict
from app.models.upload import BatchValidationResult, SheetValidationResult, UploadSchema
from sqlalchemy.orm import Session
import unicodedata
import re

class ValidationService:
    def __init__(self):
        self.valid_columns = ['codigo', 'nombre', 'nacimiento', 'direccion', 'localidad', 'telefono', 'email', 'alta', 'grupo']
        self.semantic_equivalences = {
            'nombre completo': 'nombre',
            'fecha de nacimiento': 'nacimiento',
            'direccion': 'direccion',
            'localidad y codigo postal': 'localidad',
            'telefono': 'telefono',
            'correo electronico': 'email',
            'fecha de alta': 'alta',
            'grupo de clientes': 'grupo',
            'id': 'codigo'
        }

    def normalize_header(self, header: str) -> str:
        """
        Normaliza un encabezado eliminando acentos, espacios y convirtiéndolo a minúsculas.
        """
        header = unicodedata.normalize('NFKD', header).encode('ASCII', 'ignore').decode('ASCII')
        header = header.lower().replace(' ', '')
        return header

    def map_semantic(self, normalized_header: str) -> str:
        """
        Mapea un encabezado normalizado a su equivalente semántico si existe.
        """
        return self.semantic_equivalences.get(normalized_header, normalized_header)

    async def validate_batch(self, batch_id: str, db: Session) -> BatchValidationResult:
        """
        Valida las hojas de un lote específico.
        """
        # Aquí iría la lógica para leer el archivo del lote y validar sus hojas
        # Por ahora, simularemos el proceso
        sheets = [
            SheetValidationResult(
                name="Hoja1",
                is_valid=True,
                corrected_headers={"nombre completo": "nombre"},
                missing_columns=[],
                ignored_columns=["columna_extra"]
            ),
            SheetValidationResult(
                name="Hoja2",
                is_valid=False,
                corrected_headers={},
                missing_columns=["codigo"],
                ignored_columns=[]
            )
        ]
        return BatchValidationResult(batch_id=batch_id, sheets=sheets)

    async def save_selected_sheets(self, batch_id: str, sheets: List[str], db: Session):
        """
        Guarda las hojas seleccionadas para un lote específico.
        """
        # Aquí iría la lógica para guardar las hojas seleccionadas en la base de datos
        # Por ahora, simularemos el proceso
        print(f"Guardando hojas seleccionadas para el lote {batch_id}: {sheets}")

    async def transform_batch(self, batch_id: str, db: Session):
        """
        Aplica transformaciones al lote antes de procesarlo.
        """
        # Aquí iría la lógica para transformar los datos del lote
        # Por ahora, simularemos el proceso
        print(f"Transformando lote {batch_id}")

    async def confirm_batch(self, batch_id: str, db: Session):
        """
        Confirma un lote para su procesamiento.
        """
        # Aquí iría la lógica para marcar el lote como confirmado en la base de datos
        # Por ahora, simularemos el proceso
        print(f"Confirmando lote {batch_id} para procesamiento")

    async def get_batch_result(self, batch_id: str, db: Session) -> BatchValidationResult:
        """
        Obtiene los resultados detallados de un lote procesado.
        """
        # Aquí iría la lógica para obtener los resultados del lote de la base de datos
        # Por ahora, simularemos el proceso
        return BatchValidationResult(
            batch_id=batch_id,
            sheets=[
                SheetValidationResult(
                    name="Hoja1",
                    is_valid=True,
                    corrected_headers={"nombre completo": "nombre"},
                    missing_columns=[],
                    ignored_columns=["columna_extra"],
                    successful_records=100,
                    error_records=0
                )
            ]
        )

    def get_upload_schema(self) -> UploadSchema:
        """
        Obtiene el esquema esperado para la carga de archivos.
        """
        return UploadSchema(
            valid_columns=self.valid_columns,
            semantic_equivalences=self.semantic_equivalences
        )