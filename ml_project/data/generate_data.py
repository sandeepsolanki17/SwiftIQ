"""
Synthetic Quick-Commerce Delivery Dataset Generator
=====================================================
Simulates a dark-store delivery network across 4 Indian cities (Ahmedabad,
Bengaluru, Delhi, Mumbai) over a 90-day period. Designed to mimic the
statistical structure of real quick-commerce delivery logs (Blinkit/Zepto/
Instamart style): distance-driven base time + congestion, weather, and
supply-demand imbalance effects, with realistic noise and a small fraction
of "long-tail" delay outliers (the way real ops data behaves).

Run: python generate_data.py
Output: delivery_data.csv (in this folder)
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta

RNG = np.random.default_rng(42)

# ---------------------------------------------------------------------
# 1. Network configuration
# ---------------------------------------------------------------------
CITIES = {
    "Ahmedabad": {"n_stores": 5, "base_traffic": 0.55, "rider_pool": 90},
    "Bengaluru": {"n_stores": 7, "base_traffic": 0.80, "rider_pool": 140},
    "Delhi":     {"n_stores": 8, "base_traffic": 0.85, "rider_pool": 160},
    "Mumbai":    {"n_stores": 6, "base_traffic": 0.90, "rider_pool": 120},
}

WEATHER_STATES = ["Clear", "Cloudy", "Light Rain", "Heavy Rain", "Extreme Heat"]
WEATHER_PROBS  = [0.55, 0.20, 0.14, 0.06, 0.05]
WEATHER_DELAY_FACTOR = {
    "Clear": 1.00, "Cloudy": 1.03, "Light Rain": 1.18,
    "Heavy Rain": 1.45, "Extreme Heat": 1.10,
}

# Indian festival / high-demand dates within the simulated window (illustrative)
FESTIVAL_DATES = {
    "2025-10-20",  # Diwali-adjacent
    "2025-10-21",
    "2025-11-01",
    "2025-09-07",  # Ganesh Chaturthi-adjacent
    "2025-08-15",  # Independence Day
}

START_DATE = datetime(2025, 8, 1)
N_DAYS = 92
N_ORDERS_PER_DAY_RANGE = (900, 1600)  # across the whole network per day


def hour_traffic_multiplier(hour: int) -> float:
    """Traffic proxy peaks at breakfast, lunch and dinner windows."""
    peaks = {8: 1.3, 9: 1.4, 13: 1.35, 14: 1.2, 19: 1.5, 20: 1.6, 21: 1.4}
    return peaks.get(hour, 1.0) if hour not in peaks else peaks[hour]


def hour_order_density_multiplier(hour: int) -> float:
    """Order density (demand) also peaks at meal times / evenings."""
    base = 0.4 + 0.6 * np.sin((hour - 6) / 24 * 2 * np.pi) ** 2
    if hour in (12, 13, 20, 21):
        base *= 1.6
    if 1 <= hour <= 5:
        base *= 0.15
    return base


def simulate_day(date: datetime, rows: list):
    date_str = date.strftime("%Y-%m-%d")
    dow = date.strftime("%A")
    is_festival = date_str in FESTIVAL_DATES
    is_weekend = date.weekday() >= 5
    n_orders_today = RNG.integers(*N_ORDERS_PER_DAY_RANGE)
    if is_festival:
        n_orders_today = int(n_orders_today * 1.8)
    elif is_weekend:
        n_orders_today = int(n_orders_today * 1.25)

    # allocate orders across cities weighted by store count
    city_weights = np.array([v["n_stores"] for v in CITIES.values()], dtype=float)
    city_weights /= city_weights.sum()
    city_order_counts = RNG.multinomial(n_orders_today, city_weights)

    for city, n_city_orders in zip(CITIES.keys(), city_order_counts):
        cfg = CITIES[city]
        rider_pool = cfg["rider_pool"]

        # sample order hours using a demand-shaped distribution
        hour_probs = np.array([hour_order_density_multiplier(h) for h in range(24)])
        hour_probs /= hour_probs.sum()
        hours = RNG.choice(24, size=n_city_orders, p=hour_probs)
        minutes = RNG.integers(0, 60, size=n_city_orders)

        for h, m in zip(hours, minutes):
            order_ts = date.replace(hour=int(h), minute=int(m))

            # --- core features ---
            distance_km = np.clip(RNG.gamma(shape=2.2, scale=0.75), 0.2, 8.0)

            # riders actively available in that zone at that hour (fluctuates)
            active_fraction = np.clip(RNG.normal(0.55, 0.15), 0.15, 0.95)
            rider_availability = max(1, int(rider_pool * active_fraction / cfg["n_stores"]))

            weather = RNG.choice(WEATHER_STATES, p=WEATHER_PROBS)
            traffic_proxy = np.clip(
                cfg["base_traffic"] * hour_traffic_multiplier(int(h)) * RNG.normal(1.0, 0.12),
                0.2, 2.2,
            )

            # order density in 2km radius: demand pressure, scaled by hour + festival
            order_density = np.clip(
                RNG.poisson(lam=6 * hour_order_density_multiplier(int(h)) * (1.8 if is_festival else 1.0)),
                0, 60,
            )

            # historical avg delivery time for that zone/hour bucket (a realistic
            # "engineered feature" quick-commerce companies already maintain)
            hist_avg_time = 14 + 3.2 * distance_km + 4 * cfg["base_traffic"] + RNG.normal(0, 1.5)
            hist_avg_time = np.clip(hist_avg_time, 8, 45)

            festival_flag = int(is_festival)

            # --- target: actual delivery time (minutes) ---
            # Non-linear, interaction-heavy generating process on purpose: this is
            # what makes gradient boosting genuinely outperform a linear baseline
            # (mirrors reality -- traffic/weather/demand effects compound rather
            # than add).
            supply_demand_ratio = order_density / rider_availability

            base_time = 6.5 + 3.4 * distance_km  # pickup + pure travel
            congestion_time = 5.0 * traffic_proxy * (1 + 0.15 * distance_km)  # congestion bites harder on long routes

            # demand pressure: mild below a threshold, then convex (riders swamped)
            demand_pressure_time = 1.4 * supply_demand_ratio + 5.5 * max(0.0, supply_demand_ratio - 4.0) ** 1.6

            # weather multiplies on top of (distance + congestion), and rain hits
            # high-traffic zones disproportionately harder (interaction effect)
            weather_time = (base_time + congestion_time) * (WEATHER_DELAY_FACTOR[weather] - 1) * (1 + 0.4 * traffic_proxy)

            # festival effect compounds with demand pressure rather than being flat
            festival_time = (4.0 + 2.0 * supply_demand_ratio) if is_festival else 0.0

            noise = RNG.normal(0, 1.6)
            # long-tail outliers (rider breakdown, wrong address, store backlog etc.)
            outlier = RNG.choice([0, 1], p=[0.97, 0.03])
            outlier_time = RNG.uniform(15, 35) if outlier else 0.0

            delivery_time = (
                base_time + congestion_time + demand_pressure_time
                + weather_time + festival_time + noise + outlier_time
            )
            delivery_time = float(np.clip(delivery_time, 5, 120))

            rows.append({
                "order_id": f"{city[:3].upper()}-{date_str.replace('-', '')}-{len(rows)}",
                "order_timestamp": order_ts,
                "city": city,
                "distance_km": round(distance_km, 2),
                "rider_availability": rider_availability,
                "weather": weather,
                "traffic_proxy": round(traffic_proxy, 3),
                "order_density_2km": int(order_density),
                "day_of_week": dow,
                "is_weekend": int(is_weekend),
                "festival_flag": festival_flag,
                "hist_avg_delivery_time_zone": round(hist_avg_time, 2),
                "hour_of_day": int(h),
                "actual_delivery_time_min": round(delivery_time, 2),
            })


def main():
    rows: list = []
    for d in range(N_DAYS):
        date = START_DATE + timedelta(days=d)
        simulate_day(date, rows)

    df = pd.DataFrame(rows)
    df = df.sort_values("order_timestamp").reset_index(drop=True)
    out_path = "delivery_data.csv"
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df):,} rows -> {out_path}")
    print(df.head())
    print(df["actual_delivery_time_min"].describe())


if __name__ == "__main__":
    main()
