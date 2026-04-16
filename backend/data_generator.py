import csv
import os
import random
from datetime import datetime, timedelta

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SYNTHETIC_DIR = os.path.join(BASE_DIR, "data", "synthetic")


def ensure_dir():
    os.makedirs(SYNTHETIC_DIR, exist_ok=True)


def write_csv(path, rows, fieldnames):
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def generate_vessel_port_risk_feed():
    fieldnames = [
        "date",
        "vessel_id",
        "route",
        "status",
        "port_name",
        "port_country",
        "port_status",
        "affected_material",
        "disruption_severity",
    ]
    routes = [
        ("Gulf", "Hormuz Terminal", "UAE"),
        ("Red Sea", "Jeddah Port", "Saudi Arabia"),
        ("Pacific", "Shanghai Port", "China"),
        ("Atlantic", "Rotterdam", "Netherlands"),
    ]
    materials = ["helium", "tungsten", "aluminum", "semiconductor", "none"]
    start = datetime(2026, 1, 1)
    rows = []

    for day in range(1, 91):
        date = (start + timedelta(days=day - 1)).strftime("%Y-%m-%d")
        for vessel_index in range(1, 21):
            route, port_name, port_country = random.choice(routes)
            affected_material = random.choice(materials)
            status = "in-transit"
            port_status = "open"
            severity = round(random.uniform(0, 3), 1)

            if day == 45 and route == "Gulf" and vessel_index <= 12:
                status = "stranded"
                port_status = "closed"
                affected_material = random.choice(["helium", "tungsten"])
                severity = round(random.uniform(8.5, 9.5), 1)
            elif day >= 45 and route == "Gulf":
                status = random.choice(["diverted", "in-transit", "stranded"])
                port_status = "partially-closed"
                severity = round(random.uniform(6, 8), 1)
                affected_material = random.choice(["helium", "tungsten", "aluminum"])
            elif 30 <= day < 45:
                status = random.choice(["in-transit", "diverted"])
                port_status = "open"
                severity = round(random.uniform(1, 4), 1)
            else:
                status = random.choice(["in-transit", "docked"])
                port_status = "open"
                severity = round(random.uniform(0, 4), 1)

            rows.append(
                {
                    "date": date,
                    "vessel_id": f"V{vessel_index:03}",
                    "route": route,
                    "status": status,
                    "port_name": port_name,
                    "port_country": port_country,
                    "port_status": port_status,
                    "affected_material": affected_material,
                    "disruption_severity": severity,
                }
            )

    write_csv(os.path.join(SYNTHETIC_DIR, "vessel_port_risk_feed.csv"), rows, fieldnames)


def generate_commodity_price_feed():
    fieldnames = ["date", "helium", "tungsten", "aluminum", "crude_oil", "jet_fuel", "diesel"]
    start = datetime(2026, 1, 1)
    rows = []

    baselines = {
        "helium": 320.0,
        "tungsten": 38.0,
        "aluminum": 2400.0,
        "crude_oil": 72.0,
        "jet_fuel": 3.20,
        "diesel": 3.76,
    }
    prices = baselines.copy()

    for day in range(1, 91):
        date = (start + timedelta(days=day - 1)).strftime("%Y-%m-%d")
        for material, base in baselines.items():
            drift = 0.0
            if 30 <= day < 45:
                drift = random.uniform(0.001, 0.002)
            if day >= 45:
                if material == "helium":
                    drift = 0.010
                elif material == "tungsten":
                    drift = 0.009
                elif material == "aluminum":
                    drift = 0.002
                elif material == "crude_oil":
                    drift = 0.005
                elif material == "jet_fuel":
                    drift = 0.015
                elif material == "diesel":
                    drift = 0.008

            noise = random.uniform(-0.015, 0.015)
            prices[material] = max(0.1, prices[material] * (1 + drift + noise))

        if day == 45:
            prices["helium"] = baselines["helium"] * 1.60
            prices["tungsten"] = baselines["tungsten"] * 1.55
            prices["aluminum"] = baselines["aluminum"] * 1.08
            prices["crude_oil"] = baselines["crude_oil"] * 1.18
            prices["jet_fuel"] = baselines["jet_fuel"] * 1.85
            prices["diesel"] = baselines["diesel"] * 1.45

        rows.append(
            {
                "date": date,
                "helium": round(prices["helium"], 2),
                "tungsten": round(prices["tungsten"], 2),
                "aluminum": round(prices["aluminum"], 2),
                "crude_oil": round(prices["crude_oil"], 2),
                "jet_fuel": round(prices["jet_fuel"], 3),
                "diesel": round(prices["diesel"], 3),
            }
        )

    write_csv(os.path.join(SYNTHETIC_DIR, "commodity_price_feed.csv"), rows, fieldnames)


def generate_component_inventory_ledger():
    fieldnames = [
        "sku",
        "supplier",
        "supplier_country",
        "starting_inventory",
        "daily_burn_rate",
        "reorder_lead_time",
        "safety_stock_threshold",
        "tariff_rate_percent",
        "pre_shock_unit_cost",
        "post_shock_unit_cost",
    ]

    rows = [
        {
            "sku": "PowerEdge Server CPU",
            "supplier": "Taiwan Semiconductor"
            , "supplier_country": "Taiwan",
            "starting_inventory": 420,
            "daily_burn_rate": 6,
            "reorder_lead_time": 28,
            "safety_stock_threshold": 120,
            "tariff_rate_percent": 25,
            "pre_shock_unit_cost": 215.00,
            "post_shock_unit_cost": 275.00,
        },
        {
            "sku": "GPU Module",
            "supplier": "Korea Graphics",
            "supplier_country": "South Korea",
            "starting_inventory": 330,
            "daily_burn_rate": 7,
            "reorder_lead_time": 26,
            "safety_stock_threshold": 110,
            "tariff_rate_percent": 25,
            "pre_shock_unit_cost": 320.00,
            "post_shock_unit_cost": 405.00,
        },
        {
            "sku": "Helium-Dependent Memory Chip",
            "supplier": "Gulf Fab Co.",
            "supplier_country": "UAE",
            "starting_inventory": 360,
            "daily_burn_rate": 4,
            "reorder_lead_time": 22,
            "safety_stock_threshold": 90,
            "tariff_rate_percent": 25,
            "pre_shock_unit_cost": 180.00,
            "post_shock_unit_cost": 260.00,
        },
        {
            "sku": "Aluminum Chassis Component",
            "supplier": "Emirates Metals",
            "supplier_country": "UAE",
            "starting_inventory": 380,
            "daily_burn_rate": 8,
            "reorder_lead_time": 24,
            "safety_stock_threshold": 130,
            "tariff_rate_percent": 25,
            "pre_shock_unit_cost": 45.00,
            "post_shock_unit_cost": 62.00,
        },
        {
            "sku": "Tungsten Precision Component",
            "supplier": "China Precision",
            "supplier_country": "China",
            "starting_inventory": 430,
            "daily_burn_rate": 5,
            "reorder_lead_time": 30,
            "safety_stock_threshold": 95,
            "tariff_rate_percent": 145,
            "pre_shock_unit_cost": 88.00,
            "post_shock_unit_cost": 220.00,
        },
    ]
    write_csv(os.path.join(SYNTHETIC_DIR, "component_inventory_ledger.csv"), rows, fieldnames)


def generate_alternative_supplier_catalogue():
    fieldnames = [
        "supplier_id",
        "material",
        "supplier_name",
        "country",
        "region",
        "capacity_units_per_month",
        "cost_premium_percent_over_baseline",
        "lead_time_days",
        "reliability_score",
        "geopolitical_risk_score",
        "tariff_rate_percent",
        "currently_active",
    ]
    rows = [
        {
            "supplier_id": "ALT-HE-01",
            "material": "helium",
            "supplier_name": "Mexican Gasworks",
            "country": "Mexico",
            "region": "nearshore",
            "capacity_units_per_month": 1200,
            "cost_premium_percent_over_baseline": 20,
            "lead_time_days": 14,
            "reliability_score": 78,
            "geopolitical_risk_score": 22,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-HE-02",
            "material": "helium",
            "supplier_name": "India Cryogenics",
            "country": "India",
            "region": "friend-shore",
            "capacity_units_per_month": 800,
            "cost_premium_percent_over_baseline": 12,
            "lead_time_days": 18,
            "reliability_score": 85,
            "geopolitical_risk_score": 36,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-HE-03",
            "material": "helium",
            "supplier_name": "US Helium Works",
            "country": "USA",
            "region": "domestic",
            "capacity_units_per_month": 500,
            "cost_premium_percent_over_baseline": 45,
            "lead_time_days": 10,
            "reliability_score": 92,
            "geopolitical_risk_score": 18,
            "tariff_rate_percent": 0,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-TU-01",
            "material": "tungsten",
            "supplier_name": "Mexico Heavy Metals",
            "country": "Mexico",
            "region": "nearshore",
            "capacity_units_per_month": 700,
            "cost_premium_percent_over_baseline": 18,
            "lead_time_days": 16,
            "reliability_score": 72,
            "geopolitical_risk_score": 28,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-TU-02",
            "material": "tungsten",
            "supplier_name": "Korea Rare Metals",
            "country": "South Korea",
            "region": "friend-shore",
            "capacity_units_per_month": 900,
            "cost_premium_percent_over_baseline": 14,
            "lead_time_days": 20,
            "reliability_score": 80,
            "geopolitical_risk_score": 32,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-TU-03",
            "material": "tungsten",
            "supplier_name": "Eastern Europe Tungsten",
            "country": "Poland",
            "region": "nearshore",
            "capacity_units_per_month": 600,
            "cost_premium_percent_over_baseline": 22,
            "lead_time_days": 22,
            "reliability_score": 68,
            "geopolitical_risk_score": 34,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-AL-01",
            "material": "aluminum",
            "supplier_name": "Mexico Aluminum Works",
            "country": "Mexico",
            "region": "nearshore",
            "capacity_units_per_month": 4200,
            "cost_premium_percent_over_baseline": 16,
            "lead_time_days": 15,
            "reliability_score": 82,
            "geopolitical_risk_score": 24,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-AL-02",
            "material": "aluminum",
            "supplier_name": "Japan Light Metals",
            "country": "Japan",
            "region": "friend-shore",
            "capacity_units_per_month": 3400,
            "cost_premium_percent_over_baseline": 11,
            "lead_time_days": 18,
            "reliability_score": 88,
            "geopolitical_risk_score": 16,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-AL-03",
            "material": "aluminum",
            "supplier_name": "US Aluminum Forge",
            "country": "USA",
            "region": "domestic",
            "capacity_units_per_month": 1500,
            "cost_premium_percent_over_baseline": 40,
            "lead_time_days": 12,
            "reliability_score": 90,
            "geopolitical_risk_score": 10,
            "tariff_rate_percent": 0,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-SE-01",
            "material": "semiconductor",
            "supplier_name": "India Silicon Foundry",
            "country": "India",
            "region": "friend-shore",
            "capacity_units_per_month": 2200,
            "cost_premium_percent_over_baseline": 13,
            "lead_time_days": 21,
            "reliability_score": 76,
            "geopolitical_risk_score": 30,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-SE-02",
            "material": "semiconductor",
            "supplier_name": "Korea Fab Alliance",
            "country": "South Korea",
            "region": "friend-shore",
            "capacity_units_per_month": 2800,
            "cost_premium_percent_over_baseline": 10,
            "lead_time_days": 19,
            "reliability_score": 84,
            "geopolitical_risk_score": 28,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-SE-03",
            "material": "semiconductor",
            "supplier_name": "US Silicon Works",
            "country": "USA",
            "region": "domestic",
            "capacity_units_per_month": 1300,
            "cost_premium_percent_over_baseline": 48,
            "lead_time_days": 14,
            "reliability_score": 94,
            "geopolitical_risk_score": 12,
            "tariff_rate_percent": 0,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-HE-04",
            "material": "helium",
            "supplier_name": "Eastern Europe Gases",
            "country": "Poland",
            "region": "nearshore",
            "capacity_units_per_month": 700,
            "cost_premium_percent_over_baseline": 22,
            "lead_time_days": 19,
            "reliability_score": 70,
            "geopolitical_risk_score": 40,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-TU-04",
            "material": "tungsten",
            "supplier_name": "China Strategic Metals",
            "country": "China",
            "region": "friend-shore",
            "capacity_units_per_month": 1100,
            "cost_premium_percent_over_baseline": 9,
            "lead_time_days": 25,
            "reliability_score": 82,
            "geopolitical_risk_score": 72,
            "tariff_rate_percent": 145,
            "currently_active": False,
        },
        {
            "supplier_id": "ALT-HE-05",
            "material": "helium",
            "supplier_name": "Gulf Helium Resupply",
            "country": "UAE",
            "region": "foreign",
            "capacity_units_per_month": 900,
            "cost_premium_percent_over_baseline": 14,
            "lead_time_days": 20,
            "reliability_score": 61,
            "geopolitical_risk_score": 66,
            "tariff_rate_percent": 25,
            "currently_active": False,
        },
        {
            "supplier_id": "ALT-AL-04",
            "material": "aluminum",
            "supplier_name": "China Aluminum Group",
            "country": "China",
            "region": "friend-shore",
            "capacity_units_per_month": 3200,
            "cost_premium_percent_over_baseline": 10,
            "lead_time_days": 23,
            "reliability_score": 74,
            "geopolitical_risk_score": 78,
            "tariff_rate_percent": 145,
            "currently_active": False,
        },
        {
            "supplier_id": "ALT-SE-04",
            "material": "semiconductor",
            "supplier_name": "Mexico Silicon Cluster",
            "country": "Mexico",
            "region": "nearshore",
            "capacity_units_per_month": 1900,
            "cost_premium_percent_over_baseline": 17,
            "lead_time_days": 22,
            "reliability_score": 70,
            "geopolitical_risk_score": 27,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-AL-05",
            "material": "aluminum",
            "supplier_name": "US MetalWorks",
            "country": "USA",
            "region": "domestic",
            "capacity_units_per_month": 1800,
            "cost_premium_percent_over_baseline": 52,
            "lead_time_days": 13,
            "reliability_score": 88,
            "geopolitical_risk_score": 14,
            "tariff_rate_percent": 0,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-TU-05",
            "material": "tungsten",
            "supplier_name": "India Tungsten Partners",
            "country": "India",
            "region": "friend-shore",
            "capacity_units_per_month": 800,
            "cost_premium_percent_over_baseline": 16,
            "lead_time_days": 21,
            "reliability_score": 74,
            "geopolitical_risk_score": 38,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-HE-06",
            "material": "helium",
            "supplier_name": "Japan Noble Gases",
            "country": "Japan",
            "region": "friend-shore",
            "capacity_units_per_month": 850,
            "cost_premium_percent_over_baseline": 15,
            "lead_time_days": 17,
            "reliability_score": 86,
            "geopolitical_risk_score": 20,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-SE-05",
            "material": "semiconductor",
            "supplier_name": "Japan MicroFab",
            "country": "Japan",
            "region": "friend-shore",
            "capacity_units_per_month": 2600,
            "cost_premium_percent_over_baseline": 11,
            "lead_time_days": 18,
            "reliability_score": 88,
            "geopolitical_risk_score": 22,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-TU-06",
            "material": "tungsten",
            "supplier_name": "Domestic Metalworks",
            "country": "USA",
            "region": "domestic",
            "capacity_units_per_month": 450,
            "cost_premium_percent_over_baseline": 55,
            "lead_time_days": 12,
            "reliability_score": 92,
            "geopolitical_risk_score": 12,
            "tariff_rate_percent": 0,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-AL-06",
            "material": "aluminum",
            "supplier_name": "India Aluminum Group",
            "country": "India",
            "region": "friend-shore",
            "capacity_units_per_month": 2700,
            "cost_premium_percent_over_baseline": 18,
            "lead_time_days": 20,
            "reliability_score": 78,
            "geopolitical_risk_score": 34,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
        {
            "supplier_id": "ALT-SE-06",
            "material": "semiconductor",
            "supplier_name": "Eastern Europe Fab",
            "country": "Poland",
            "region": "nearshore",
            "capacity_units_per_month": 1700,
            "cost_premium_percent_over_baseline": 19,
            "lead_time_days": 23,
            "reliability_score": 68,
            "geopolitical_risk_score": 39,
            "tariff_rate_percent": 25,
            "currently_active": True,
        },
    ]
    write_csv(os.path.join(SYNTHETIC_DIR, "alternative_supplier_catalogue.csv"), rows, fieldnames)


def generate_llm_cache():
    import json

    cache = {
        "materials": {
            "helium": {
                "rationale": "Helium is now trading sharply higher, and Mexico plus India offer the fastest, lowest-risk alternative sourcing paths while still keeping route exposure under control.",
                "executive": "Helium exposure is the most urgent supply risk: the Gulf route shock has driven a severe disruption and the best mitigation is to shift orders to nearshore and friend-shore providers before inventory erosion creates a production gap."
            },
            "tungsten": {
                "rationale": "The best nearshore and friend-shore suppliers balance reliability and a moderate cost premium, giving Dell coverage without relying on China or the Gulf route.",
                "executive": "Tungsten is the second urgent material risk. Supply disruptions and tariffs mean the top recommendation is a mixed sourcing strategy using Mexico and South Korea to protect production while avoiding high-China exposure."
            },
            "aluminum": {
                "rationale": "Aluminum can be sourced from Japan or Mexico with only a modest premium, preserving chassis production while the Gulf logistics disruption persists.",
                "executive": "Aluminum risk is elevated but manageable through friend-shore and nearshore suppliers, keeping the cost increase contained and lead times short."
            },
            "semiconductor": {
                "rationale": "Nearshore and friend-shore semiconductor suppliers offer the best mix of reliability and lead time, reducing the need to depend on exposed China or Gulf-based capacity.",
                "executive": "Semiconductor risk is elevated due to the wider supply shock, and the top strategy is to lock in India or South Korea alternatives before demand outpaces the constrained production pipeline."
            }
        },
        "briefing": "A sudden 2026 Gulf route shock is now pushing multiple materials into red. Helium and tungsten are the most urgent risks, and the top nearshore/friend-shore moves are already identified to keep the production window open while limiting tariff and freight drag."
    }
    with open(os.path.join(BASE_DIR, "data", "llm_cache.json"), "w", encoding="utf-8") as f:
        json.dump(cache, f, indent=2)


def generate_all():
    ensure_dir()
    generate_vessel_port_risk_feed()
    generate_commodity_price_feed()
    generate_component_inventory_ledger()
    generate_alternative_supplier_catalogue()
    generate_llm_cache()


if __name__ == "__main__":
    generate_all()
