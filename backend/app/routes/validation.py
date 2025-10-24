from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict
from app.models.upload import BatchValidationResult, SheetValidationResult, UploadSchema
from app.services.validation_service import ValidationService
from app.database import get_db
from sqlalchemy.orm import Session

router = APIRouter()
validation_service = ValidationService()

@router.post("/validate/{batch_id}", response_model=BatchValidationResult)
async def validate_batch(batch_id: str, db: Session = Depends(get_db)):
    """
    Valida las hojas de un lote específico.
    
    Args:
    - batch_id: ID del lote a validar
    
    Returns:
    - BatchValidationResult: Resultado de la validación del lote
    """
    try:
        return await validation_service.validate_batch(batch_id, db)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/sheets/{batch_id}")
async def select_sheets(batch_id: str, sheets: List[str], db: Session = Depends(get_db)):
    """
    Selecciona las hojas válidas para procesar de un lote.
    
    Args:
    - batch_id: ID del lote
    - sheets: Lista de nombres de hojas seleccionadas
    
    Returns:
    - Dict: Mensaje de confirmación
    """
    try:
        await validation_service.save_selected_sheets(batch_id, sheets, db)
        return {"message": "Hojas seleccionadas guardadas correctamente"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/transform/{batch_id}")
async def transform_batch(batch_id: str, db: Session = Depends(get_db)):
    """
    Aplica transformaciones al lote antes de procesarlo.
    
    Args:
    - batch_id: ID del lote a transformar
    
    Returns:
    - Dict: Mensaje de confirmación
    """
    try:
        await validation_service.transform_batch(batch_id, db)
        return {"message": "Lote transformado correctamente"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/confirm/{batch_id}")
async def confirm_batch(batch_id: str, db: Session = Depends(get_db)):
    """
    Confirma un lote para su procesamiento.
    
    Args:
    - batch_id: ID del lote a confirmar
    
    Returns:
    - Dict: Mensaje de confirmación
    """
    try:
        await validation_service.confirm_batch(batch_id, db)
        return {"message": "Lote confirmado para procesamiento"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/result/{batch_id}", response_model=BatchValidationResult)
async def get_batch_result(batch_id: str, db: Session = Depends(get_db)):
    """
    Obtiene los resultados detallados de un lote procesado.
    
    Args:
    - batch_id: ID del lote
    
    Returns:
    - BatchValidationResult: Resultados detallados del lote
    """
    try:
        return await validation_service.get_batch_result(batch_id, db)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/schema", response_model=UploadSchema)
async def get_upload_schema():
    """
    Obtiene el esquema esperado para la carga de archivos.
    
    Returns:
    - UploadSchema: Esquema de carga con columnas válidas y equivalencias
    """
    return validation_service.get_upload_schema()