import json
import os
import pandas as pd
from datetime import datetime, timedelta

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SYNTHETIC_DIR = os.path.join(BASE_DIR, "data", "synthetic")
FORECAST_DIR = os.path.join(BASE_DIR, "data", "forecasts")


def ensure_dir():
    os.makedirs(FORECAST_DIR, exist_ok=True)


def load_inventory_ledger():
    path = os.path.join(SYNTHETIC_DIR, "component_inventory_ledger.csv")
    return pd.read_csv(path)


def compute_intervention_day(start_inventory, burn_rate, safety_threshold, disruption_day=45):
    inventory = start_inventory
    for day in range(1, 181):
        if day >= disruption_day:
            inventory -= burn_rate * 1.4
        else:
            inventory -= burn_rate
        if inventory <= safety_threshold:
            return day
    return 180


def generate_forecast_for_sku(sku_row):
    days = 90
    baseline_series = []
    disruption_series = []
    inventory_baseline = sku_row["starting_inventory"]
    inventory_disruption = sku_row["starting_inventory"]
    burn_rate = sku_row["daily_burn_rate"]
    threshold = sku_row["safety_stock_threshold"]

    for day in range(1, days + 1):
        baseline_series.append({"day": day, "inventory": max(0, round(inventory_baseline, 1))})
        disruption_series.append({"day": day, "inventory": max(0, round(inventory_disruption, 1))})
        inventory_baseline -= burn_rate
        if day >= 45:
            inventory_disruption -= burn_rate * 1.4
        else:
            inventory_disruption -= burn_rate

    intervention_day = compute_intervention_day(
        sku_row["starting_inventory"], burn_rate, threshold, disruption_day=45
    )
    return {
        "sku": sku_row["sku"],
        "baseline": baseline_series,
        "disruption": disruption_series,
        "intervention_day": intervention_day,
        "safety_stock_threshold": threshold,
    }


def generate_forecasts():
    ensure_dir()
    inventory = load_inventory_ledger()
    index = []

    for _, row in inventory.iterrows():
        forecast = generate_forecast_for_sku(row)
        sku_file = os.path.join(FORECAST_DIR, f"{row['sku'].lower().replace(' ', '_').replace('/', '')}.json")
        with open(sku_file, "w", encoding="utf-8") as f:
            json.dump(forecast, f, indent=2)
        index.append({"sku": row["sku"], "path": os.path.basename(sku_file)})

    with open(os.path.join(FORECAST_DIR, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, indent=2)


if __name__ == "__main__":
    generate_forecasts()
