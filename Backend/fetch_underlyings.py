import requests
from bs4 import BeautifulSoup
from datetime import datetime
from sqlalchemy.orm import Session
from src.database.database import SessionLocal
from src.models.underlying import Underlying
from playwright.sync_api import sync_playwright
import schedule
import time

def get_cac40_prices():
    """Récupère les prix, ISIN et ticker du CAC40 via Playwright."""
    url = "https://www.boursorama.com/bourse/actions/palmares/france/"
    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)  # ⚡ Chromium plus stable
        page = browser.new_page()
        page.goto(url, timeout=60000)

        # ⏳ Attendre que le tableau soit chargé
        page.wait_for_selector("table.c-table")

        rows = page.locator("tr.c-table__row").all()
        for row in rows[:40]:  # max CAC40
            try:
                link_elem = row.locator("td.c-table__cell a.c-link")
                name = link_elem.inner_text().strip()
                href = link_elem.get_attribute("href")  # ex: /cours/1rPTOT/
                ticker = href.split("/")[-2] if href else None

                price_txt = row.locator("td.c-table__cell.c-table__cell--number").first.inner_text().strip()
                price = float(price_txt.replace(",", ".").replace(" ", ""))

                # 🔎 Aller chercher l’ISIN depuis la page de l’action
                isin = None
                if href:
                    detail_url = f"https://www.boursorama.com{href}"
                    detail_page = browser.new_page()
                    detail_page.goto(detail_url, timeout=60000)
                    try:
                        isin = detail_page.locator("div.c-faceplate__isin").inner_text().strip()
                    except:
                        pass
                    detail_page.close()

                results.append((isin, ticker, name, price))
            except Exception as e:
                print(f"⚠️ Ligne ignorée : {e}")

        browser.close()

    print(f"🔎 {len(results)} valeurs trouvées")
    return results




# -----------------------------
def save_underlyings(data, currency="EUR"):
    """Sauvegarde une liste de sous-jacents dans la BDD."""
    db: Session = SessionLocal()
    try:
        for isin, ticker, name, price in data:
            record = Underlying(
                isin=isin,
                ticker=ticker,
                name=name,
                price=price,
                currency=currency,
                date_retrieved=datetime.now()
            )
            db.add(record)
        db.commit()
        print(f"✅ {len(data)} valeurs du CAC40 enregistrées.")
    except Exception as e:
        print(f"❌ Erreur en sauvegardant : {e}")
    finally:
        db.close()


# -----------------------------
def job():
    now = datetime.now().time()
    open_time = datetime.strptime("08:30", "%H:%M").time()
    close_time = datetime.strptime("17:30", "%H:%M").time()

    if open_time <= now <= close_time:
        print("📊 Récupération intraday (15 min)")
        data = get_cac40_prices()
        save_underlyings(data)
    elif now > close_time:
        print("📅 Récupération clôture du jour (17h30)")
        data = get_cac40_prices()  # on prend la dernière valeur dispo sur la page
        save_underlyings(data)
    else:
        print("⏸ Avant l'ouverture des marchés (08h30)")


# -----------------------------
if __name__ == "__main__":
    print("📊 Mode scheduler normal : récupération immédiate + toutes les 15 minutes")

    # 🔹 Récupération immédiate au lancement
    job()

    # 🔹 Puis toutes les 15 minutes
    schedule.every(15).minutes.do(job)

    print("⏳ Scheduler démarré (CTRL+C pour arrêter)")
    while True:
        schedule.run_pending()
        time.sleep(60)
