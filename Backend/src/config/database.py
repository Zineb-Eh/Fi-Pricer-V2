from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# Get current file's absolute path
current_dir = os.path.dirname(os.path.abspath(__file__))
# Build path to Data folder
db_path = os.path.abspath(os.path.join(current_dir, "../../../Data/option_calculator.db"))
# Convert to SQLAlchemy URL format
SQLALCHEMY_DATABASE_URL = f"sqlite:///{db_path}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base() 