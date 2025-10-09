from sqlalchemy import create_engine
from src.database.database import Base
from src.models.underlying import Underlying

# Connexion à ta base SQLite
engine = create_engine("sqlite:///../Data/option_calculator.db", connect_args={"check_same_thread": False})

# Crée uniquement la table Underlying si elle n'existe pas déjà
Base.metadata.create_all(bind=engine, tables=[Underlying.__table__])

print("✅ Table 'underlyings' créée avec succès (si elle n'existait pas déjà).")
