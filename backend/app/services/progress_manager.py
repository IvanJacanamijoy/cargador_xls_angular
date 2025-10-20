import time
from app.store.progress_store import progress_store

async def init_batch(batch_id: str, total: int):
    progress_store[batch_id] = {
        "batch_id": batch_id,
        "total": total,
        "processed": 0,
        "successful": 0,
        "failed": 0,
        "percentage": 0.0,
        "current_record": None,
        "errors": [],
        "start_time": time.time(),
        "speed": 0.0,
        "estimated_time_remaining": None,
        "status": "processing"
    }

def get_progress(batch_id: str):
    return progress_store.get(batch_id)

async def update_progress(batch_id: str, successful=0, failed=0, current_record=None, error=None):
    batch = progress_store[batch_id]
    batch["successful"] += successful
    batch["failed"] += failed
    batch["processed"] += successful + failed
    batch["percentage"] = round((batch["processed"] / batch["total"]) * 100, 2)
    batch["current_record"] = current_record
    if error:
        batch["errors"].append(error)

    elapsed = time.time() - batch["start_time"]
    batch["speed"] = round(batch["processed"] / elapsed, 2)
    remaining = batch["total"] - batch["processed"]
    batch["estimated_time_remaining"] = round(remaining / batch["speed"], 2) if batch["speed"] > 0 else None

def complete_batch(batch_id: str, status: str):
    batch = progress_store[batch_id]
    batch["status"] = status
