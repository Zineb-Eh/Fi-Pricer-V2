from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api import auth, calculator, underlying, contact
from .database.database import Base, engine
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

# Crée ton app une seule fois
app = FastAPI(
    title="Option Calculator API",
    description="API for option pricing and calculation",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # ton frontend React
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure SQLite DB path exists and initialize tables if needed
db_path = Path(engine.url.database or "")
if str(db_path):
    db_path.parent.mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)

# Inclure tes routers
app.include_router(auth.router, prefix="/auth", tags=["authentication"])
app.include_router(calculator.router, prefix="/calculator", tags=["calculator"])
app.include_router(underlying.router, tags=["underlying"])

@app.get("/")
async def root():
    return {"message": "Welcome to Option Calculator API"}
