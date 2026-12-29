"""Application : streamlit run app.py"""
import json
import sys
from pathlib import Path

import joblib
import pandas as pd
import streamlit as st

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "src"))
from prepare import FEATURES, load_clean  # noqa: E402

FUEL = {"Diesel": "Diesel", "Petrol": "Essence", "CNG": "Gaz (CNG)", "LPG": "Gaz (LPG)"}
GEARBOX = {"Manual": "Manuelle", "Automatic": "Automatique"}
SELLER = {"Individual": "Particulier", "Dealer": "Concessionnaire",
          "Trustmark Dealer": "Concessionnaire agréé"}
OWNER = {"First Owner": "1re main", "Second Owner": "2e main", "Third Owner": "3e main",
         "Fourth & Above Owner": "4e main ou plus", "Test Drive Car": "Voiture d'essai"}


@st.cache_resource
def load():
    metrics = json.loads((ROOT / "models" / "metrics.json").read_text(encoding="utf-8"))
    return joblib.load(ROOT / "models" / "model.joblib"), metrics, load_clean()


def choose(place, title, labels, allowed=None, key=None):
    """Liste affichée en français ; renvoie la valeur du dataset."""
    codes = {fr: code for code, fr in labels.items() if allowed is None or code in allowed}
    return codes[place.selectbox(title, list(codes), key=key)]


st.set_page_config(page_title="Prix d'une voiture d'occasion", page_icon="🚗")
st.title("🚗 Prix d'une voiture d'occasion")
model, metrics, df = load()
tab_predict, tab_model = st.tabs(["Estimer un prix", "Le modèle"])

with tab_predict:
    a, b = st.columns(2)
    brands = sorted(df["brand"].unique())
    brand = a.selectbox("Marque", brands, index=brands.index("Maruti"))
    names = sorted(df.loc[df["brand"] == brand, "model"].unique())
    car = b.selectbox("Modèle", names)
    rows = df[(df["brand"] == brand) & (df["model"] == car)]

    def typical(col):
        value = rows[col].median()
        return float(df[col].median() if pd.isna(value) else value)

    key = f"{brand}-{car}"  # remet les valeurs typiques quand le modèle change
    year = a.slider("Année", int(df["year"].min()), int(df["year"].max()),
                    int(typical("year")), key="y" + key)
    km = b.number_input("Kilométrage (km)", 0, 500_000, int(typical("km_driven")), 5_000, key="k" + key)
    fuel = choose(a, "Carburant", FUEL, set(rows["fuel"]), "f" + key)
    gearbox = choose(b, "Boîte de vitesses", GEARBOX, set(rows["transmission"]), "t" + key)
    owner = choose(a, "Propriétaires", OWNER)
    seller = choose(b, "Vendeur", SELLER)

    with st.expander("Détails techniques (préremplis selon le modèle)"):
        c, d = st.columns(2)
        engine = c.number_input("Cylindrée (cm³)", 500.0, 7000.0, typical("engine"), key="e" + key)
        power = d.number_input("Puissance (ch)", 20.0, 700.0, typical("max_power"), key="p" + key)
        mileage = c.number_input("Consommation (km par litre)", 5.0, 50.0, typical("mileage"), key="m" + key)
        seats = d.number_input("Places", 2, 14, int(typical("seats")), key="s" + key)

    rate = st.number_input("Ariary pour 1 roupie (facultatif, taux du jour à saisir)", 0.0, value=0.0)

    if st.button("Estimer le prix", type="primary"):
        car_row = pd.DataFrame([{
            "year": year, "km_driven": km, "mileage": mileage, "engine": engine,
            "max_power": power, "seats": seats, "brand": brand, "model": car, "fuel": fuel,
            "seller_type": seller, "transmission": gearbox, "owner": owner,
        }])[FEATURES]
        price = float(model.predict(car_row)[0])
        best = next(r for r in metrics["resultats"] if r["modele"] == metrics["meilleur"])
        fmt = lambda v: f"{v:,.0f}".replace(",", " ")
        st.metric("Prix estimé", f"{fmt(price)} roupies")
        if rate:
            st.write(f"Soit environ **{fmt(price * rate)} Ar** (simple conversion).")
        st.caption(f"Une estimation sur deux s'écarte de plus de {best['erreur_mediane_pct']} % "
                   f"du prix demandé. {len(rows)} annonce(s) de ce modèle dans les données.")
    st.caption("Prix du marché indien, annonces jusqu'en 2020. Non valable tel quel à Madagascar.")

with tab_model:
    st.write(f"Modèle retenu : **{metrics['meilleur']}**, sur {metrics['nb_annonces']} annonces.")
    st.dataframe(pd.DataFrame(metrics["resultats"]), hide_index=True)
    st.write("Hausse de l'erreur (en roupies) quand on mélange une colonne :")
    st.dataframe(pd.DataFrame(metrics["importance"].items(), columns=["colonne", "importance"]),
                 hide_index=True)
