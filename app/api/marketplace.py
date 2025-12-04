from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from services.marketplace_service import MarketplaceService
from schemas.marketplace import (
    MarketplaceListingCreate,
    MarketplaceListingResponse,
    MarketplacePurchaseResponse,
)
from models.user import User
from models.marketplace import ListingType

router = APIRouter(prefix="/marketplace", tags=["marketplace"])


@router.post("/listings", response_model=MarketplaceListingResponse)
async def create_listing(
    listing_data: MarketplaceListingCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Создать объявление на площадке"""
    service = MarketplaceService(db)
    return await service.create_listing(current_user.id, listing_data)


@router.get("/listings", response_model=list[MarketplaceListingResponse])
async def get_listings(
    listing_type: ListingType | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Получить список объявлений"""
    service = MarketplaceService(db)
    return await service.get_listings(listing_type, skip, limit)


@router.get("/listings/{listing_id}", response_model=MarketplaceListingResponse)
async def get_listing(
    listing_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Получить объявление по ID"""
    service = MarketplaceService(db)
    return await service.get_listing(listing_id)


@router.post("/listings/{listing_id}/purchase", response_model=MarketplacePurchaseResponse)
async def purchase_listing(
    listing_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Купить объявление"""
    service = MarketplaceService(db)
    return await service.purchase_listing(listing_id, current_user.id)


@router.get("/my/listings", response_model=list[MarketplaceListingResponse])
async def get_my_listings(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Получить мои объявления"""
    service = MarketplaceService(db)
    return await service.get_user_listings(current_user.id)

