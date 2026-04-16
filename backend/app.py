import csv
import json
import os
import sys
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.agents import AgentSwarm
from backend.data_generator import generate_all
from backend.forecast_precompute import generate_forecasts

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATA_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "data"))
SYNTHETIC_DIR = os.path.join(DATA_DIR, "synthetic")
FORECAST_DIR = os.path.join(DATA_DIR, "forecasts")
LLM_CACHE_PATH = os.path.join(DATA_DIR, "llm_cache.json")

BOM_TREE_TEMPLATE = [
    {"label": "Dell XPS 15", "level": 0, "status": "Final assembly", "type": "root"},
    {"label": "Intel Core Ultra 9 CPU", "level": 1, "material": "tungsten", "status": "Standard", "tariff": "34%", "action": "Forecast →"},
    {"label": "OLED Display Panel", "level": 1, "material": "aluminum", "status": "Standard", "tariff": "25%", "action": "Forecast →"},
    {"label": "32 GB LPDDR5 RAM", "level": 1, "material": "helium", "status": "Standard", "tariff": "22%", "action": "Forecast →"},
    {"label": "86 Wh Battery Pack", "level": 1, "material": "aluminum", "status": "Standard", "tariff": "145%", "action": "Forecast →"},
    {"label": "1 TB NVMe SSD", "level": 1, "material": "helium", "status": "Standard", "tariff": "10%", "action": "Forecast →"},
    {"label": "Wi-Fi 7 / BT module", "level": 1, "material": "tungsten", "status": "Standard", "tariff": "34%", "action": "Forecast →"},
    {"label": "Chassis & thermal", "level": 1, "status": "Standard", "type": "group"},
    {"label": "Aluminum top cover", "level": 2, "status": "Sub", "type": "sub"},
    {"label": "Copper heat spreader", "level": 2, "status": "Sub", "type": "sub"},
    {"label": "Power management IC", "level": 2, "status": "Standard", "type": "sub"},
    {"label": "USB-C controller", "level": 3, "status": "Sub", "type": "sub"},
    {"label": "Keyboard / trackpad", "level": 1, "status": "Standard", "type": "group"},
]

app = FastAPI(title="Supply Chain Intelligence Prototype")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

swarm = None


def ensure_data_assets():
    os.makedirs(SYNTHETIC_DIR, exist_ok=True)
    os.makedirs(FORECAST_DIR, exist_ok=True)
    if not os.path.exists(os.path.join(SYNTHETIC_DIR, "vessel_port_risk_feed.csv")):
        generate_all()
    if not os.path.exists(os.path.join(FORECAST_DIR, "index.json")):
        generate_forecasts()
    if not os.path.exists(LLM_CACHE_PATH):
        generate_all()


def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def load_csv_rows(path):
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        return [row for row in reader]


@app.on_event("startup")
def startup_event():
    global swarm
    ensure_data_assets()
    if swarm is None:
        swarm = AgentSwarm()
    swarm.start_background_loop()


@app.get("/risk-scores")
def get_risk_scores():
    state = swarm.get_state()
    scored = state.get("risk_by_material", {})
    result = [
        {
            "material": material,
            "criticality_score": data.get("criticality_score", 0),
            "status": data.get("status", "green"),
            "severity": data.get("severity", 0),
            "price_pressure_score": data.get("price_pressure_score", 0),
        }
        for material, data in scored.items()
        if material != "none"
    ]
    result.sort(key=lambda row: row["criticality_score"], reverse=True)
    return {
        "day": state.get("day", 1),
        "timestamp": state.get("last_updated"),
        "risk": result,
    }


def _map_bom_row(row, risk_by_material):
    mapped = row.copy()
    material = mapped.get("material")
    if material:
        risk = risk_by_material.get(material, {})
        mapped["criticality_score"] = risk.get("criticality_score", 0)
        mapped["severity"] = risk.get("severity", 0)
        mapped["price_pressure_score"] = risk.get("price_pressure_score", 0)
        mapped["status"] = "Critical" if risk.get("status") == "red" else "Monitor" if risk.get("status") == "amber" else "Standard"
    return mapped


@app.get("/bom")
def get_bom():
    state = swarm.get_state()
    material_risk = state.get("risk_by_material", {})
    components = [_map_bom_row(row, material_risk) for row in BOM_TREE_TEMPLATE]
    critical_path = sum(1 for row in components if row.get("status") == "Critical" and row.get("level") == 1)
    material_list = [
        {
            "material": material,
            "criticality_score": data.get("criticality_score", 0),
            "status": data.get("status", "green"),
            "severity": data.get("severity", 0),
            "price_pressure_score": data.get("price_pressure_score", 0),
        }
        for material, data in material_risk.items()
    ]
    return {
        "day": state.get("day", 1),
        "summary": {
            "total_components": 47,
            "critical_path": critical_path,
            "source_countries": 5,
        },
        "materials": material_list,
        "components": components,
    }


@app.get("/swarm-events")
def get_swarm_events():
    return {
        "day": swarm.get_state().get("day", 1),
        "events": swarm.get_events(),
    }


@app.post("/deploy-swarm")
def deploy_swarm():
    swarm.deploy()
    return {
        "message": "Swarm deployed and reset.",
        "day": swarm.get_state().get("day", 1),
        "events": swarm.get_events(),
    }


@app.get("/forecast/{sku}")
def get_forecast(sku: str):
    filename = f"{sku.lower().replace(' ', '_').replace('/', '')}.json"
    path = os.path.join(FORECAST_DIR, filename)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="SKU forecast not found")
    return load_json(path)


@app.get("/sourcing/{material}")
def get_sourcing(material: str):
    catalog_path = os.path.join(SYNTHETIC_DIR, "alternative_supplier_catalogue.csv")
    rows = load_csv_rows(catalog_path)
    filtered = [row for row in rows if row["material"].lower() == material.lower()]
    if not filtered:
        raise HTTPException(status_code=404, detail="Material not found")

    def score_supplier(row):
        premium = float(row["cost_premium_percent_over_baseline"])
        lead = float(row["lead_time_days"])
        reliability = float(row["reliability_score"])
        geo_risk = float(row["geopolitical_risk_score"])
        score = reliability * (1 / (premium + 1)) * (1 / (lead + 1))
        if geo_risk > 60:
            score *= 0.7
        return score

    candidates = []
    for row in filtered:
        active = row["currently_active"].strip().lower() in ["true", "1", "yes"]
        candidates.append({
            "supplier_id": row["supplier_id"],
            "material": row["material"],
            "supplier_name": row["supplier_name"],
            "country": row["country"],
            "region": row["region"],
            "capacity_units_per_month": int(row["capacity_units_per_month"]),
            "cost_premium_percent_over_baseline": float(row["cost_premium_percent_over_baseline"]),
            "lead_time_days": int(row["lead_time_days"]),
            "reliability_score": int(row["reliability_score"]),
            "geopolitical_risk_score": int(row["geopolitical_risk_score"]),
            "tariff_rate_percent": int(row["tariff_rate_percent"]),
            "currently_active": active,
            "rank_score": round(score_supplier(row), 2),
        })

    active_candidates = [row for row in candidates if row["currently_active"]]
    active_candidates.sort(key=lambda row: row["rank_score"], reverse=True)
    return {"material": material, "recommendations": active_candidates[:3]}


class TriggerResponse(BaseModel):
    message: str
    day: int
    risk: list


@app.post("/trigger-shock")
def trigger_shock():
    swarm.trigger_shock()
    return TriggerResponse(
        message="Shock triggered, timeline jumped to Day 45",
        day=swarm.get_state().get("day", 1),
        risk=get_risk_scores()["risk"],
    )


@app.get("/executive-briefing")
def get_executive_briefing():
    if not os.path.exists(LLM_CACHE_PATH):
        raise HTTPException(status_code=404, detail="LLM cache missing")
    cache = load_json(LLM_CACHE_PATH)
    risk_scores = get_risk_scores()["risk"]
    top_material = risk_scores[0]["material"] if risk_scores else "helium"
    material_brief = cache.get("materials", {}).get(top_material, {})
    return {
        "summary": cache.get("briefing"),
        "top_material": top_material,
        "top_material_rationale": material_brief.get("rationale", "")
    }
