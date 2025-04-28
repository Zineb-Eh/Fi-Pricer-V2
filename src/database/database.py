from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./option_calculator.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def test_register_user(client, test_user, db_session):
    # 在测试开始时打印数据库表
    print("Tables in database:", Base.metadata.tables.keys())
    
    response = client.post(
        "/auth/register",
        json=test_user
    )
    # ... 