from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .api import auth, calculator
from .database.database import Base, engine
import os
from pathlib import Path

# 检查数据库文件是否存在
db_path = Path(engine.url.database)
if not db_path.exists():
    raise HTTPException(
        status_code=500,
        detail="Database file not found. Please ensure option_calculator.db exists in the Data directory."
    )

app = FastAPI(
    title="Option Calculator API",
    description="API for option pricing and calculation",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React frontend URL
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["authentication"])
app.include_router(calculator.router, prefix="/calculator", tags=["calculator"])

@app.get("/")
async def root():
    """
    Root endpoint
    """
    return {"message": "Welcome to Option Calculator API"} 