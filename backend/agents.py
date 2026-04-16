import csv
import os
import threading
import time
from datetime import datetime

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SYNTHETIC_DIR = os.path.join(BASE_DIR, "data", "synthetic")


class Blackboard:
    def __init__(self):
        self.state = {
            "day": 1,
            "timestamp": None,
            "risk_by_material": {},
            "last_updated": None,
        }

    def update(self, key, value):
        self.state[key] = value
        self.state["last_updated"] = time.time()

    def get_snapshot(self):
        return self.state.copy()


class SentinelAgent:
    def __init__(self, vessel_feed):
        self.vessel_feed = vessel_feed

    def process(self, day):
        material_flags = {}
        for row in self.vessel_feed:
            if int(row["day"]) != day:
                continue
            material = row["affected_material"]
            severity = float(row["disruption_severity"])
            if material not in material_flags or material_flags[material] < severity:
                material_flags[material] = severity

        result = {}
        for material, severity in material_flags.items():
            result[material] = {
                "supply_disruption_flag": 1 if severity >= 6 else 0,
                "severity": severity,
            }
        return result


class PricerAgent:
    def __init__(self, commodity_feed):
        self.commodity_feed = commodity_feed

    def process(self, day):
        result = {}
        prices_by_material = {}
        for row in self.commodity_feed:
            prices_by_material[int(row["day"])] = {
                "helium": float(row["helium"]),
                "tungsten": float(row["tungsten"]),
                "aluminum": float(row["aluminum"]),
                "crude_oil": float(row["crude_oil"]),
                "jet_fuel": float(row["jet_fuel"]),
                "diesel": float(row["diesel"]),
            }

        if day <= 1:
            return {}

        for material in ["helium", "tungsten", "aluminum"]:
            prior_day = max(1, day - 7)
            current_price = prices_by_material.get(day, {}).get(material, 0)
            previous_price = prices_by_material.get(prior_day, {}).get(material, current_price)
            if previous_price <= 0:
                score = 0
            else:
                percent_change = ((current_price - previous_price) / previous_price) * 100
                score = min(100, max(0, round(percent_change * 5, 1)))
            result[material] = {"price_pressure_score": score}

        return result


class ScorerAgent:
    def process(self, sentinel_output, pricer_output):
        final = {}
        all_materials = set(list(sentinel_output.keys()) + list(pricer_output.keys()))
        for material in all_materials:
            severity = sentinel_output.get(material, {}).get("severity", 0)
            disruption_flag = sentinel_output.get(material, {}).get("supply_disruption_flag", 0)
            price_score = pricer_output.get(material, {}).get("price_pressure_score", 0)
            criticality = (0.6 * disruption_flag * severity * 10) + (0.4 * price_score)
            criticality = min(100, max(0, round(criticality, 1)))
            status = "green"
            if criticality >= 70:
                status = "red"
            elif criticality >= 40:
                status = "amber"
            final[material] = {
                "criticality_score": criticality,
                "status": status,
                "severity": severity,
                "price_pressure_score": price_score,
            }
        return final


class AgentSwarm:
    def __init__(self):
        self.blackboard = Blackboard()
        self.vessel_feed = self._load_csv("vessel_port_risk_feed.csv")
        self.commodity_feed = self._load_csv("commodity_price_feed.csv")
        self.sentinel = SentinelAgent(self.vessel_feed)
        self.pricer = PricerAgent(self.commodity_feed)
        self.scorer = ScorerAgent()
        self._lock = threading.Lock()
        self._running = False
        self.events = []

    def _log_event(self, message, event_type="info"):
        event = {
            "timestamp": time.time(),
            "day": self.blackboard.state.get("day", 1),
            "message": message,
            "type": event_type,
        }
        self.events.append(event)
        self.events = self.events[-10:]

    def _load_csv(self, filename):
        result = []
        path = os.path.join(SYNTHETIC_DIR, filename)
        with open(path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                row["day"] = (datetime.strptime(row["date"], "%Y-%m-%d") - datetime(2026, 1, 1)).days + 1
                result.append(row)
        return result

    def advance(self, day):
        with self._lock:
            self.blackboard.update("day", day)
            self.blackboard.update("timestamp", time.time())
            sentinel_out = self.sentinel.process(day)
            pricer_out = self.pricer.process(day)
            scored = self.scorer.process(sentinel_out, pricer_out)
            self.blackboard.update("risk_by_material", scored)
            total = len(scored)
            critical = sum(1 for data in scored.values() if data.get("status") == "red")
            amber = sum(1 for data in scored.values() if data.get("status") == "amber")
            self._log_event(
                f"Swarm day {day} updated: {total} materials evaluated, {critical} critical, {amber} monitor.",
                event_type="update"
            )

    def step(self):
        with self._lock:
            current_day = self.blackboard.state.get("day", 1)
            next_day = current_day + 1 if current_day < 90 else 90
        self.advance(next_day)

    def trigger_shock(self):
        self.advance(45)
        self._log_event("Shock triggered: timeline jumped to Day 45.", event_type="shock")

    def deploy(self):
        with self._lock:
            self.blackboard = Blackboard()
            self._running = False
            self.events = []
        self.start_background_loop()
        self._log_event("Swarm deployed and reset to Day 1.", event_type="deploy")

    def get_events(self):
        return list(self.events)

    def get_state(self):
        return self.blackboard.get_snapshot()

    def start_background_loop(self):
        if self._running:
            return
        self._running = True
        self._log_event("Swarm starting background loop.", event_type="deploy")

        def loop():
            self.advance(1)
            while self._running:
                time.sleep(3)
                self.step()

        thread = threading.Thread(target=loop, daemon=True)
        thread.start()

    def stop(self):
        self._running = False
