import json
import logging
from typing import List, Dict
from app.models.upload import BatchValidationResult, SheetValidationResult, UploadSchema
from app.models.data import BulkData
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
import unicodedata
import re
from datetime import datetime
import openpyxl
from openpyxl.utils.exceptions import InvalidFileException
import os

logger = logging.getLogger(__name__)

class ValidationService:
    def __init__(self):
        self.valid_columns = [
            'id', 'nombre completo', 'fecha de nacimiento', 'direccion',
            'localidad y codigo postal', 'telefono', 'correo electronico',
            'fecha de alta', 'grupo de clientes'
        ]
        self.semantic_equivalences = {
            'nombrecompleto': 'nombre_completo',
            'fechadenacimiento': 'fecha_nacimiento',
            'direccion': 'direccion',
            'localidadycodigopostal': 'localidad_cp',
            'telefono': 'telefono',
            'correoelectronico': 'email',
            'fechadealta': 'fecha_alta',
            'grupodeclientes': 'grupo_clientes',
            'id': 'codigo_cliente'
        }

    def normalize_header(self, header: str) -> str:
        header = unicodedata.normalize('NFKD', header).encode('ASCII', 'ignore').decode('ASCII')
        header = header.lower()
        header = re.sub(r'\s+', '', header)
        logger.debug(f"Encabezado normalizado: {header}")
        return header

    def map_semantic(self, normalized_header: str) -> str:
        return self.semantic_equivalences.get(normalized_header, normalized_header)

    async def validate_batch(self, batch_id: str, file_path: str, db: Session) -> BatchValidationResult:
        logger.info(f"Validando lote: {batch_id}")
        try:
            workbook = openpyxl.load_workbook(file_path, read_only=True, data_only=True)
            sheets = []
            for sheet_name in workbook.sheetnames:
                sheet = workbook[sheet_name]
                headers = [cell.value for cell in sheet[1] if cell.value]
                normalized_headers = [self.normalize_header(header) for header in headers]
                mapped_headers = [self.map_semantic(header) for header in normalized_headers]

                missing_columns = [col for col in self.valid_columns if self.normalize_header(col) not in normalized_headers]
                ignored_columns = [col for col in mapped_headers if col not in self.semantic_equivalences.values()]

                is_valid = len(missing_columns) == 0

                sheets.append(SheetValidationResult(
                    name=sheet_name,
                    is_valid=is_valid,
                    corrected_headers={orig: mapped for orig, mapped in zip(headers, mapped_headers) if orig != mapped},
                    missing_columns=missing_columns,
                    ignored_columns=ignored_columns
                ))

            logger.info(f"Validación completada para el lote: {batch_id}")
            return BatchValidationResult(batch_id=batch_id, sheets=sheets)
        except InvalidFileException as e:
            logger.error(f"Archivo inválido para el lote: {batch_id}. Error: {str(e)}")
            raise ValueError(f"El archivo proporcionado no es un archivo Excel válido. Detalles: {str(e)}")
        except Exception as e:
            logger.error(f"Error inesperado durante la validación del lote {batch_id}: {str(e)}")
            raise

    async def save_selected_sheets(self, batch_id: str, file_path: str, selected_sheets: List[str], db: Session):
        logger.info(f"Guardando hojas seleccionadas para el lote {batch_id}: {selected_sheets}")
        try:
            if not os.path.exists(file_path):
                logger.error(f"Archivo no encontrado: {file_path}")
                raise FileNotFoundError(f"El archivo para el lote {batch_id} no está disponible")

            workbook = openpyxl.load_workbook(file_path, read_only=True, data_only=True)
            for sheet_name in selected_sheets:
                if sheet_name not in workbook.sheetnames:
                    logger.warning(f"Hoja {sheet_name} no encontrada en el archivo")
                    continue

                sheet = workbook[sheet_name]
                headers = [cell.value for cell in sheet[1] if cell.value]
                normalized_headers = [self.normalize_header(header) for header in headers]
                mapped_headers = [self.map_semantic(header) for header in normalized_headers]

                logger.info(f"Procesando hoja: {sheet_name}")
                logger.info(f"Encabezados mapeados: {mapped_headers}")

                for idx, row in enumerate(sheet.iter_rows(min_row=2, values_only=True), start=2):
                    record = BulkData(batch_id=batch_id)
                    for header, value in zip(mapped_headers, row):
                        if hasattr(record, header):
                            setattr(record, header, value)
                        else:
                            logger.warning(f"Atributo no encontrado en BulkData: {header}")
                    
                    # Valor por defecto para campos críticos
                    if getattr(record, 'email', None) is None:
                        record.email = "no-email@example.com"
                    
                    db.add(record)
                    if idx % 100 == 0:
                        logger.info(f"Procesadas {idx} filas de la hoja {sheet_name}")

            db.commit()
            logger.info(f"Hojas guardadas para el lote: {batch_id}")
        except SQLAlchemyError as e:
            db.rollback()
            logger.error(f"Error de SQLAlchemy al guardar hojas para el lote {batch_id}: {str(e)}")
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error inesperado al procesar el lote {batch_id}: {str(e)}")
            raise

    async def transform_batch(self, batch_id: str, db: Session):
        try:
            records = db.query(BulkData).filter(BulkData.batch_id == batch_id).all()
            for record in records:
                for attr in ['nombre_completo', 'direccion', 'email']:
                    if hasattr(record, attr):
                        value = getattr(record, attr)
                        setattr(record, attr, (value or '').strip().upper())
            db.commit()
            logger.info(f"Transformación completada para el lote: {batch_id}")
        except SQLAlchemyError as e:
            db.rollback()
            logger.error(f"Error al transformar el lote {batch_id}: {str(e)}")
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error inesperado durante la transformación del lote {batch_id}: {str(e)}")
            raise

    async def confirm_batch(self, batch_id: str, db: Session):
        try:
            records = db.query(BulkData).filter(BulkData.batch_id == batch_id).all()
            for record in records:
                record.descripcion = "Lote confirmado"
            db.commit()
            logger.info(f"Lote confirmado: {batch_id}")
        except SQLAlchemyError as e:
            db.rollback()
            logger.error(f"Error al confirmar el lote {batch_id}: {str(e)}")
            raise

    async def get_batch_result(self, batch_id: str, db: Session) -> BatchValidationResult:
        try:
            records = db.query(BulkData).filter(BulkData.batch_id == batch_id).all()
            sheet_result = SheetValidationResult(
                name="Resumen",
                is_valid=True,
                corrected_headers={},
                missing_columns=[],
                ignored_columns=[],
                successful_records=len(records),
                error_records=0
            )
            result = BatchValidationResult(
                batch_id=batch_id,
                sheets=[sheet_result]
            )
            logger.info(f"Resultados obtenidos para el lote: {batch_id}")
            return result
        except SQLAlchemyError as e:
            logger.error(f"Error al obtener resultados del lote {batch_id}: {str(e)}")
            raise

    def get_upload_schema(self) -> UploadSchema:
        return UploadSchema(
            valid_columns=self.valid_columns,
            semantic_equivalences=self.semantic_equivalences
        )
