from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Underlying

router = APIRouter()

@router.get("/underlying/")
def get_underlying(isin: str = None, name: str = None, db: Session = Depends(get_db)):
    query = None
    if isin:
        query = db.query(Underlying).filter(Underlying.isin == isin).first()
    elif name:
        query = db.query(Underlying).filter(Underlying.name == name).first()

    if not query:
        return {"error": "Sous-jacent introuvable"}

    return {
        "isin": query.isin,
        "name": query.name,
        "price": query.last_price
    }

