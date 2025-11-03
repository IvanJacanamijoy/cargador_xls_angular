from typing import Any, Optional
from fastapi import HTTPException

def build_response(
    status: int,
    type_: str,
    title: str,
    message: str,
    data: Optional[Any] = None,
    error: Optional[Any] = None
) -> dict:
    response = {
        "status": status,
        "type": type_,
        "title": title,
        "message": message
    }
    if data is not None:
        response["data"] = data
    if error is not None:
        response["error"] = error
    return response

def api_response(status_code: int, type_: str, title: str, message: str, data: Optional[Any] = None):
    response = build_response(status_code, type_, title, message, data)
    if 400 <= status_code < 600:
        raise HTTPException(status_code=status_code, detail=response)
    return response