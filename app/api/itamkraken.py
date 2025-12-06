from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from core.database import get_db
from core.dependencies import get_current_user
from repositories.user_repository import UserRepository
from models.user import User
from pydantic import BaseModel

router = APIRouter(prefix="/itamkraken", tags=["itamkraken"])


class PurchaseRequest(BaseModel):
    product_id: str
    quantity: int


@router.post("/purchase")
async def purchase_product(
    purchase_data: PurchaseRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Купить товар в ItamКрякен"""
    # Цены товаров
    products = {
        "powder": {"price": 50, "name": "Порошок"},
        "grass": {"price": 30, "name": "Трава"},
    }
    
    if purchase_data.product_id not in products:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )
    
    product = products[purchase_data.product_id]
    total_price = product["price"] * purchase_data.quantity
    
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(current_user.id)
    
    if user.coins < total_price:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Insufficient coins",
        )
    
    # Списываем монеты
    user.coins -= total_price
    await db.commit()
    await db.refresh(user)
    
    return {
        "message": f"Successfully purchased {purchase_data.quantity} {product['name']}",
        "coins_remaining": user.coins,
    }

