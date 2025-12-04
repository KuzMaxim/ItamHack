from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from models.marketplace import (
    MarketplaceListing,
    MarketplacePurchase,
    ListingType,
    ListingStatus,
)


class MarketplaceRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_listing(self, listing: MarketplaceListing) -> MarketplaceListing:
        self.session.add(listing)
        await self.session.commit()
        await self.session.refresh(listing)
        return listing

    async def get_listing(self, listing_id: int) -> Optional[MarketplaceListing]:
        result = await self.session.execute(
            select(MarketplaceListing).where(MarketplaceListing.id == listing_id)
        )
        return result.scalar_one_or_none()

    async def get_active_listings(
        self, listing_type: Optional[ListingType] = None, skip: int = 0, limit: int = 100
    ) -> List[MarketplaceListing]:
        query = select(MarketplaceListing).where(
            MarketplaceListing.status == ListingStatus.ACTIVE
        )
        if listing_type:
            query = query.where(MarketplaceListing.listing_type == listing_type)
        query = query.order_by(MarketplaceListing.created_at.desc()).offset(skip).limit(limit)
        result = await self.session.execute(query)
        return result.scalars().all()

    async def get_user_listings(self, user_id: int) -> List[MarketplaceListing]:
        result = await self.session.execute(
            select(MarketplaceListing)
            .where(MarketplaceListing.seller_id == user_id)
            .order_by(MarketplaceListing.created_at.desc())
        )
        return result.scalars().all()

    async def create_purchase(self, purchase: MarketplacePurchase) -> MarketplacePurchase:
        self.session.add(purchase)
        await self.session.commit()
        await self.session.refresh(purchase)
        return purchase

