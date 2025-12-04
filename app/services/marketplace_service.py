from sqlalchemy.ext.asyncio import AsyncSession
from repositories.marketplace_repository import MarketplaceRepository
from repositories.user_repository import UserRepository
from schemas.marketplace import (
    MarketplaceListingCreate,
    MarketplaceListingResponse,
    MarketplacePurchaseResponse,
)
from models.marketplace import MarketplaceListing, MarketplacePurchase, ListingStatus
from fastapi import HTTPException, status
import logging

logger = logging.getLogger(__name__)


class MarketplaceService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.marketplace_repo = MarketplaceRepository(db)
        self.user_repo = UserRepository(db)

    async def create_listing(
        self, seller_id: int, listing_data: MarketplaceListingCreate
    ) -> MarketplaceListingResponse:
        """Создать объявление"""
        listing = MarketplaceListing(
            seller_id=seller_id,
            **listing_data.dict(),
        )
        created = await self.marketplace_repo.create_listing(listing)
        return MarketplaceListingResponse.model_validate(created)

    async def get_listings(
        self, listing_type=None, skip: int = 0, limit: int = 100
    ) -> list[MarketplaceListingResponse]:
        """Получить список объявлений"""
        listings = await self.marketplace_repo.get_active_listings(
            listing_type, skip, limit
        )
        return [MarketplaceListingResponse.model_validate(l) for l in listings]

    async def get_listing(self, listing_id: int) -> MarketplaceListingResponse:
        """Получить объявление по ID"""
        listing = await self.marketplace_repo.get_listing(listing_id)
        if not listing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Listing not found",
            )
        return MarketplaceListingResponse.model_validate(listing)

    async def purchase_listing(
        self, listing_id: int, buyer_id: int
    ) -> MarketplacePurchaseResponse:
        """Купить объявление"""
        listing = await self.marketplace_repo.get_listing(listing_id)
        if not listing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Listing not found",
            )
        
        if listing.status != ListingStatus.ACTIVE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Listing is not available",
            )
        
        if listing.seller_id == buyer_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot purchase your own listing",
            )
        
        buyer = await self.user_repo.get_by_id(buyer_id)
        if buyer.coins < listing.price:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient coins",
            )
        
        # Переводим монеты
        buyer.coins -= listing.price
        seller = await self.user_repo.get_by_id(listing.seller_id)
        seller.coins += listing.price
        
        # Помечаем объявление как проданное
        listing.status = ListingStatus.SOLD
        
        # Создаем запись о покупке
        purchase = MarketplacePurchase(
            listing_id=listing_id,
            buyer_id=buyer_id,
            amount_paid=listing.price,
        )
        created_purchase = await self.marketplace_repo.create_purchase(purchase)
        
        await self.db.commit()
        
        return MarketplacePurchaseResponse.model_validate(created_purchase)

    async def get_user_listings(self, user_id: int) -> list[MarketplaceListingResponse]:
        """Получить объявления пользователя"""
        listings = await self.marketplace_repo.get_user_listings(user_id)
        return [MarketplaceListingResponse.model_validate(l) for l in listings]

