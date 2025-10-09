from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from src.database.database import get_db
from src.models.underlying import Underlying

router = APIRouter(prefix="/underlying", tags=["underlying"])

@router.get("/")
def get_underlying(isin: str = None, name: str = None, db: Session = Depends(get_db)):
    if not isin and not name:
        raise HTTPException(status_code=400, detail="Veuillez fournir soit un ISIN soit un nom.")

    query = db.query(Underlying)

    if isin:
        underlying = query.filter(Underlying.isin == isin).first()
    else:
        underlying = query.filter(Underlying.name == name).first()

    if not underlying:
        raise HTTPException(status_code=404, detail="Sous-jacent non trouvé.")

    return {
        "isin": underlying.isin,
        "name": underlying.name,
        "ticker": underlying.ticker,
        "price": underlying.price
    }
