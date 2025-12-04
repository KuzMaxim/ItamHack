from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from models.marketplace import ListingType, ListingStatus


class MarketplaceListingCreate(BaseModel):
    listing_type: ListingType
    title: str
    description: Optional[str] = None
    price: int
    # Для LLM_TOKEN
    token_amount: Optional[int] = None
    llm_provider: Optional[str] = None
    # Для SERVER_RENTAL
    server_specs: Optional[str] = None  # JSON string
    rental_hours: Optional[int] = None
    # Для HACKATHON_INVITATION
    hackathon_id: Optional[int] = None
    required_grade: Optional[str] = None
    required_role: Optional[str] = None


class MarketplaceListingResponse(BaseModel):
    id: int
    seller_id: int
    listing_type: ListingType
    title: str
    description: Optional[str]
    price: int
    token_amount: Optional[int]
    llm_provider: Optional[str]
    server_specs: Optional[str]
    rental_hours: Optional[int]
    hackathon_id: Optional[int]
    required_grade: Optional[str]
    required_role: Optional[str]
    status: ListingStatus
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MarketplacePurchaseResponse(BaseModel):
    id: int
    listing_id: int
    buyer_id: int
    amount_paid: int
    created_at: datetime

    class Config:
        from_attributes = True


class CoinTransactionCreate(BaseModel):
    amount: int
    payment_method: str  # "crypto" or "telegram_stars"


class CoinTransactionResponse(BaseModel):
    id: int
    user_id: int
    amount: int
    payment_method: str
    payment_id: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

