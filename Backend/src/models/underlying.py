from sqlalchemy import Column, Integer, String, Float, DateTime, func
from src.database.database import Base

class Underlying(Base):
    __tablename__ = "underlying_history"

    id = Column(Integer, primary_key=True, index=True)
    isin = Column(String, nullable=False)
    ticker = Column(String, nullable=False)   # ✅ nouveau champ
    name = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    currency = Column(String, default="EUR")
    date_retrieved = Column(DateTime, default=func.now())
