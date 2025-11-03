from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.database import get_db
from app.models.data import BulkData
from typing import List, Dict

router = APIRouter()

@router.get("/statistics")
async def get_statistics(db: Session = Depends(get_db)):
    try:
        # Total de registros
        total_records = db.query(func.count(BulkData.id)).scalar()

        # Estadísticas por grupo de clientes
        group_stats = db.query(
            BulkData.grupo_clientes,
            func.count(BulkData.id).label('count')
        ).group_by(BulkData.grupo_clientes).all()

        # Estadísticas por año de alta
        year_joined_stats = db.query(
            case(
                (func.extract('year', BulkData.fecha_alta) != None, func.extract('year', BulkData.fecha_alta)),
                else_='Desconocido'
            ).label('year'),
            func.count(BulkData.id).label('count')
        ).group_by('year').all()

        # Estadísticas por año de nacimiento
        birth_year_stats = db.query(
            case(
                (func.extract('year', BulkData.fecha_nacimiento) != None, func.extract('year', BulkData.fecha_nacimiento)),
                else_='Desconocido'
            ).label('year'),
            func.count(BulkData.id).label('count')
        ).group_by('year').all()

        return {
            "totalRecords": total_records,
            "groupStatistics": [{"group": g if g is not None else "Desconocido", "count": c} for g, c in group_stats],
            "yearJoinedStatistics": [{"year": y if y != 'Desconocido' else y, "count": c} for y, c in year_joined_stats],
            "birthYearStatistics": [{"year": y if y != 'Desconocido' else y, "count": c} for y, c in birth_year_stats]
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))