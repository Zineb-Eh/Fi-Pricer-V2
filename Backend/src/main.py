from fastapi import FastAPI, HTTPException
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
    allow_origins=[
        "http://localhost:3000",
        "https://reasonable-curiosity-production.up.railway.app",
        "https://fi-pricer.fr",
        "https://www.fi-pricer.fr",
    ],
    allow_origin_regex=r"https://fi-pricer-v2(?:-[a-z0-9-]+)?\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Vérifie que ta BDD existe
db_path = Path(engine.url.database)
if not db_path.exists():
    raise HTTPException(
        status_code=500,
        detail="Database file not found. Please ensure option_calculator.db exists in the Data directory."
    )

# Inclure tes routers
app.include_router(auth.router, prefix="/auth", tags=["authentication"])
app.include_router(calculator.router, prefix="/calculator", tags=["calculator"])
app.include_router(underlying.router, tags=["underlying"])

@app.get("/")
async def root():
    return {"message": "Welcome to Option Calculator API"}
