from sqlalchemy import Column, Integer, String, Boolean
from src.database.database import Base

class User(Base):
    __tablename__ = "users"
 
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)  # 直接存储密码，不加密
    is_active = Column(Boolean, default=True) 