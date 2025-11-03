from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Request
from typing import List, Dict
from app.models.upload import BatchValidationResult, SheetValidationResult, UploadSchema
from app.services.validation_service import ValidationService
from app.database import get_db
from sqlalchemy.orm import Session
import os
import uuid
import logging
import shutil

logger = logging.getLogger(__name__)

router = APIRouter()
validation_service = ValidationService()

@router.post("/init")
async def init_upload(file: UploadFile = File(...)):
    logger.info(f"Iniciando carga de archivo: {file.filename}")
    try:
        # Aquí iría la lógica para iniciar la carga
        batch_id = str(uuid.uuid4())
        logger.info(f"Carga iniciada. Batch ID: {batch_id}")
        return {"batch_id": batch_id}
    except Exception as e:
        logger.error(f"Error al iniciar la carga: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/validate/{batch_id}", response_model=BatchValidationResult)
async def validate_batch(batch_id: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    logger.info(f"Iniciando validación del lote: {batch_id}")
    logger.info(f"Archivo recibido: {file.filename}")
    try:
        temp_file_path = f"/tmp/{batch_id}_{file.filename}"
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            logger.info(f"Archivo guardado temporalmente: {temp_file_path}")
        logger.info(f"Tamaño del archivo: {os.path.getsize(temp_file_path)} bytes")

        result = await validation_service.validate_batch(batch_id, temp_file_path, db)

        logger.info(f"Validación completada para el lote: {batch_id}")
        return result
    except Exception as e:
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
        logger.error(f"Error durante la validación del lote {batch_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/sheets/{batch_id}")
async def select_sheets(batch_id: str, sheets: List[str], db: Session = Depends(get_db)):
    logger.info(f"Seleccionando hojas para el lote: {batch_id}")
    try:
        if not sheets:
            raise ValueError("No se han seleccionado hojas")

        # Buscar el archivo temporal usando un patrón
        temp_file_pattern = f"/tmp/{batch_id}_*.xlsx"
        matching_files = [f for f in os.listdir("/tmp") if f.startswith(f"{batch_id}_") and f.endswith(".xlsx")]

        if not matching_files:
            raise FileNotFoundError(f"No se encontró el archivo temporal para el lote {batch_id}")

        temp_file_path = os.path.join("/tmp", matching_files[0])

        if not os.path.exists(temp_file_path):
            raise FileNotFoundError(f"El archivo temporal para el lote {batch_id} no está disponible")

        await validation_service.save_selected_sheets(batch_id, temp_file_path, sheets, db)

        os.remove(temp_file_path)
        logger.info(f"Archivo temporal eliminado: {temp_file_path}")

        logger.info(f"Hojas seleccionadas guardadas para el lote: {batch_id}")
        return {"message": "Hojas seleccionadas guardadas correctamente"}
    except Exception as e:
        logger.error(f"Error al guardar hojas seleccionadas para el lote {batch_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/transform/{batch_id}")
async def transform_batch(batch_id: str, db: Session = Depends(get_db)):
    logger.info(f"Iniciando transformación del lote: {batch_id}")
    try:
        await validation_service.transform_batch(batch_id, db)
        logger.info(f"Transformación completada para el lote: {batch_id}")
        return {"message": "Lote transformado correctamente"}
    except Exception as e:
        logger.error(f"Error durante la transformación del lote {batch_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/confirm/{batch_id}")
async def confirm_batch(batch_id: str, db: Session = Depends(get_db)):
    logger.info(f"Confirmando lote: {batch_id}")
    try:
        await validation_service.confirm_batch(batch_id, db)
        logger.info(f"Lote confirmado: {batch_id}")
        return {"message": "Lote confirmado para procesamiento"}
    except Exception as e:
        logger.error(f"Error al confirmar el lote {batch_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/result/{batch_id}", response_model=BatchValidationResult)
async def get_batch_result(batch_id: str, db: Session = Depends(get_db)):
    logger.info(f"Obteniendo resultados del lote: {batch_id}")
    try:
        result = await validation_service.get_batch_result(batch_id, db)
        logger.info(f"Resultados obtenidos para el lote: {batch_id}")
        return result
    except Exception as e:
        logger.error(f"Error al obtener resultados del lote {batch_id}: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/schema", response_model=UploadSchema)
async def get_upload_schema():
    logger.info("Obteniendo esquema de carga")
    return validation_service.get_upload_schema()