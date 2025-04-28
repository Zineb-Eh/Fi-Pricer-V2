from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api import auth, calculator
from src.database.database import Base, engine

# Create all tables
Base.metadata.create_all(bind=engine)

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