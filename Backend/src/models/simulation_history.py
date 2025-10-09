from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.database.database import Base

class SimulationHistory(Base):
    __tablename__ = 'simulation_history'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    created_at = Column(DateTime, default=func.now())
    model_type = Column(String, nullable=False)
    input_params = Column(Text, nullable=False)
    result = Column(Text, nullable=False)
    label = Column(String, nullable=True)

    user = relationship('User', back_populates='simulation_histories') 