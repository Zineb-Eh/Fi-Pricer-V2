import yfinance as yf
from datetime import datetime
from sqlalchemy.orm import Session
from src.database.database import SessionLocal
from src.models.underlying import Underlying
import schedule
import time
import argparse

# -----------------------------
# 📌 Liste CAC40 : Ticker → (Nom, ISIN)
CAC40_TICKERS = {
    "TTE.PA": ("Pétrole Brent", "FR0000120271"),
    "AIR.PA": ("Airbus", "NL0000235190"),
    "BNP.PA": ("BNP Paribas", "FR0000131104"),
    "OR.PA": ("L'Oréal", "FR0000120321"),
    "MC.PA": ("LVMH", "FR0000121014"),
    "SAN.PA": ("Sanofi", "FR0000120578"),
    "ENGI.PA": ("Engie", "FR0010208488"),
    "SGO.PA": ("Saint-Gobain", "FR0000125007"),
    "VIV.PA": ("Vivendi", "FR0000127771"),
    "AI.PA": ("Air Liquide", "FR0000120073"),
    "CS.PA": ("AXA", "FR0000120628"),
    "CAP.PA": ("Capgemini", "FR0000125338"),
    "DG.PA": ("Vinci", "FR0000125486"),
    "GLE.PA": ("Société Générale", "FR0000130809"),
    "KER.PA": ("Kering", "FR0000121485"),
    "LR.PA": ("Legrand", "FR0010307819"),
    "PUB.PA": ("Publicis", "FR0000130577"),
    "RI.PA": ("Pernod Ricard", "FR0000120693"),
    "STM.PA": ("STMicroelectronics", "NL0000226223"),
    "SU.PA": ("Schneider Electric", "FR0000121972"),
    "WLN.PA": ("Worldline", "FR0011981968"),
    "BN.PA": ("Danone", "FR0000120644"),
    "ACA.PA": ("Crédit Agricole", "FR0000045072"),
    "EL.PA": ("EssilorLuxottica", "FR0000121667"),
    "HO.PA": ("Thales", "FR0000121329"),
    "FR.PA": ("Valeo", "FR0000130338"),
    "FTI.PA": ("TechnipFMC", "GB00BDSFG982"),
    "RMS.PA": ("Hermès", "FR0000052292"),
    "SAF.PA": ("Safran", "FR0000073272"),
    "ALO.PA": ("Alstom", "FR0010220475"),
    "EDF.PA": ("EDF", "FR0010242511"),
    "ML.PA": ("Michelin", "FR0000121261"),
    "STLA.PA": ("Stellantis", "NL00150001Q9"),
    "VIE.PA": ("Veolia", "FR0000124141"),
    "URW.AS": ("Unibail-Rodamco-Westfield", "FR0013326246"),
    "ORA.PA": ("Orange", "FR0000133308"),
    "EN.PA": ("Bouygues", "FR0000120503"),
    "CSTM": ("Constellium", "NL00150001Q9")
}

# -----------------------------
def save_price(isin, ticker, name, price, currency="EUR"):
    """Sauvegarde un prix unique en BDD"""
    db: Session = SessionLocal()
    try:
        record = Underlying(
            isin=isin,
            ticker=ticker,   # ✅ on stocke aussi le ticker
            name=name,
            price=float(price),
            currency=currency,
            date_retrieved=datetime.now()
        )
        db.add(record)
        db.commit()
        print(f"✅ {name} ({ticker}/{isin}) : {price:.2f} {currency} enregistré")
    except Exception as e:
        print(f"❌ Erreur en sauvegardant {name} ({ticker}) : {e}")
    finally:
        db.close()

# -----------------------------
def save_underlyings_intraday():
    """Récupère et sauvegarde le dernier prix intraday (15m)."""
    for ticker, (name, isin) in CAC40_TICKERS.items():
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1d", interval="15m")
        if hist.empty:
            continue
        last_price = hist["Close"].iloc[-1]
        save_price(isin, ticker, name, last_price)

# -----------------------------
def save_underlyings_close():
    """Récupère et sauvegarde la clôture du jour (17h30)."""
    for ticker, (name, isin) in CAC40_TICKERS.items():
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1d", interval="1d")  # daily
        if hist.empty:
            continue
        close_price = hist["Close"].iloc[-1]
        save_price(isin, ticker, name, close_price)

# -----------------------------
def job():
    now = datetime.now().time()
    if now >= datetime.strptime("09:00", "%H:%M").time() and now <= datetime.strptime("17:30", "%H:%M").time():
        print("📊 Récupération intraday (15 min)")
        save_underlyings_intraday()
    elif now > datetime.strptime("17:30", "%H:%M").time():
        print("📅 Récupération clôture du jour")
        save_underlyings_close()
    else:
        print("⏸ Avant l'ouverture des marchés (9h00)")

# -----------------------------
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--close-only", action="store_true", help="Récupérer uniquement la clôture du jour")
    args = parser.parse_args()

    if args.close_only:
        print("📅 Mode clôture uniquement")
        save_underlyings_close()
    else:
        print("📊 Mode scheduler normal : récupération immédiate + toutes les 15 minutes")

        # 🔹 récupération immédiate
        job()

        # 🔹 puis toutes les 15 minutes
        schedule.every(15).minutes.do(job)

        print("⏳ Scheduler démarré (CTRL+C pour arrêter)")
        while True:
            schedule.run_pending()
            time.sleep(60)
