from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    type: str
    payload: Optional[Dict[str, Any]] = None
    is_read: bool

    class Config:
        from_attributes = True

