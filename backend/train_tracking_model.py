import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib

data = []

for _ in range(200):
    prev_lat = np.random.uniform(13.00, 13.20)
    prev_lon = np.random.uniform(80.10, 80.30)

    curr_lat = prev_lat + np.random.uniform(-0.01, 0.01)
    curr_lon = prev_lon + np.random.uniform(-0.01, 0.01)

    next_lat = curr_lat + (curr_lat - prev_lat)
    next_lon = curr_lon + (curr_lon - prev_lon)

    data.append([prev_lat, prev_lon, curr_lat, curr_lon, next_lat, next_lon])

df = pd.DataFrame(data, columns=[
    "prev_lat", "prev_lon", "curr_lat", "curr_lon", "next_lat", "next_lon"
])

X = df[["prev_lat", "prev_lon", "curr_lat", "curr_lon"]]
y = df[["next_lat", "next_lon"]]

model = RandomForestRegressor()
model.fit(X, y)

joblib.dump(model, "tracking_model.pkl")

print("✅ Tracking model trained & saved")