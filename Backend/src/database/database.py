from sqlalchemy.orm import sessionmaker
from ..config.database import engine, Base

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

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