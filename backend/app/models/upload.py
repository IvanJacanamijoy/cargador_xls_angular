from pydantic import BaseModel
from typing import List, Dict, Optional

class SheetValidationResult(BaseModel):
    name: str
    is_valid: bool
    corrected_headers: Dict[str, str]
    missing_columns: List[str]
    ignored_columns: List[str]
    successful_records: Optional[int] = None
    error_records: Optional[int] = None

class BatchValidationResult(BaseModel):
    batch_id: str
    sheets: List[SheetValidationResult]

class UploadSchema(BaseModel):
    valid_columns: List[str]
    semantic_equivalences: Dict[str, str]