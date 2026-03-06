# 📊 Comment récupérer les données financières depuis Yahoo Finance

## Vue d'ensemble

Le script `fetch_underlyings_yf.py` permet de récupérer automatiquement les prix des actions du CAC40 depuis Yahoo Finance et de les sauvegarder dans la base de données.

---

## 🔧 La bibliothèque yfinance

**yfinance** est une bibliothèque Python gratuite qui permet d'accéder aux données de Yahoo Finance sans avoir besoin d'une clé API. Elle fonctionne en interrogeant directement les API publiques de Yahoo Finance.

### Installation
```bash
pip install yfinance
```

---

## 📋 Comment ça fonctionne étape par étape

### 1. **Les Tickers Yahoo Finance**

Chaque action a un **ticker** (symbole) unique sur Yahoo Finance :
- Actions françaises : format `SYMBOLE.PA` (ex: `AIR.PA` pour Airbus)
- Actions néerlandaises : format `SYMBOLE.AS` (ex: `URW.AS`)
- Actions américaines : juste le symbole (ex: `AAPL` pour Apple)

**Comment trouver le ticker d'une action ?**
1. Allez sur [finance.yahoo.com](https://finance.yahoo.com)
2. Cherchez l'action (ex: "Airbus")
3. Le ticker apparaît dans l'URL : `finance.yahoo.com/quote/AIR.PA`

### 2. **Créer un objet Ticker**

Pour récupérer les données d'une action, on crée un objet `Ticker` avec le symbole :
```python
stock = yf.Ticker("AIR.PA")  # Pour Airbus
```

Cet objet contient toutes les méthodes pour accéder aux données de l'action.

### 3. **Récupérer l'historique des prix**

La méthode principale est `history()` qui retourne un tableau (DataFrame pandas) avec les prix historiques :

```python
hist = stock.history(period="1d", interval="15m")
```

**Paramètres :**
- `period="1d"` : période de récupération (1 jour, 5 jours, 1 mois, 1 an, etc.)
- `interval="15m"` : intervalle entre chaque point de données (15 minutes, 1 heure, 1 jour, etc.)

**Le tableau retourné contient :**
- **Open** : Prix d'ouverture
- **High** : Prix le plus haut
- **Low** : Prix le plus bas
- **Close** : Prix de clôture ⭐ (celui qu'on utilise)
- **Volume** : Volume d'échanges

### 4. **Extraire le dernier prix**

Pour obtenir le dernier prix de clôture (le plus récent) :
```python
last_price = hist["Close"].iloc[-1]
```

- `hist["Close"]` : sélectionne la colonne des prix de clôture
- `.iloc[-1]` : prend la dernière ligne (la plus récente)

### 5. **Sauvegarder dans la base de données**

Le prix est ensuite enregistré dans la table `Underlying` avec :
- Le code ISIN de l'action
- Le ticker Yahoo Finance
- Le nom de l'entreprise
- Le prix récupéré
- La date et l'heure de récupération

---

## 🕐 Fonctionnement automatique (Scheduler)

Le script peut fonctionner de deux manières :

### Mode automatique (par défaut)
- **Récupération immédiate** au démarrage
- **Puis toutes les 15 minutes** pendant les heures de marché (9h-17h30)
- **Prix de clôture** après 17h30

### Mode manuel
- Récupération unique du prix de clôture avec l'option `--close-only`

---

## 📊 Types de données disponibles avec yfinance

En plus de l'historique des prix, yfinance permet d'accéder à :

### `stock.info`
Dictionnaire avec toutes les informations sur l'entreprise :
- Nom, secteur, industrie
- Capitalisation boursière
- Dividendes
- Ratios financiers
- etc.

### `stock.fast_info`
Informations rapides (accès plus rapide) :
- Prix actuel
- Volume
- Capitalisation
- etc.

### `stock.history()` avec différentes périodes
- `period="5d"` : 5 derniers jours
- `period="1mo"` : 1 mois
- `period="3mo"` : 3 mois
- `period="6mo"` : 6 mois
- `period="1y"` : 1 an
- `period="max"` : Toute l'historique disponible

---

## 🔄 Flux complet dans le script

1. **Liste des actions** : Le dictionnaire `CAC40_TICKERS` contient tous les tickers du CAC40 avec leur nom et ISIN

2. **Boucle sur chaque action** :
   - Créer un objet `Ticker` pour chaque action
   - Récupérer l'historique des prix
   - Extraire le dernier prix de clôture
   - Sauvegarder dans la base de données

3. **Planification** : Le scheduler exécute cette récupération automatiquement toutes les 15 minutes

---

## ⚠️ Points importants

- **Pas besoin d'API key** : yfinance est gratuit et ne nécessite pas d'inscription
- **Limites de taux** : Yahoo Finance peut limiter les requêtes si on en fait trop trop vite
- **Données en temps réel** : Les données sont mises à jour en temps réel pendant les heures de marché
- **Gestion des erreurs** : Si une action n'a pas de données disponibles, le script passe à la suivante

---

## 💡 Exemple concret

Pour récupérer le prix d'Airbus :

1. Ticker : `AIR.PA`
2. Créer l'objet : `stock = yf.Ticker("AIR.PA")`
3. Récupérer l'historique : `hist = stock.history(period="1d", interval="15m")`
4. Extraire le prix : `prix = hist["Close"].iloc[-1]`
5. Résultat : Par exemple, `193.86 EUR`

Ce prix est ensuite sauvegardé dans la base de données avec toutes les informations de l'action.

---

## 🚀 Utilisation

```bash
# Mode automatique (toutes les 15 minutes)
python fetch_underlyings_yf.py

# Mode clôture unique
python fetch_underlyings_yf.py --close-only
```

---

**En résumé** : yfinance permet de récupérer facilement les données financières de Yahoo Finance en Python, sans configuration complexe, juste en utilisant le ticker de l'action !
