from flask import Flask, request, jsonify 
from flask_cors import CORS
import joblib
import socket
import json
import uuid
import math
import heapq
import os

# ---------------------------------------------------
# ✅ LOAD MODELS
# ---------------------------------------------------
tracking_model = joblib.load("tracking_model.pkl")
model = joblib.load("model.pkl")

# ---------------------------------------------------
# ✅ LOAD HOSPITAL DATA FROM JSON
# ---------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "hospitals.json")) as f:
    HOSPITALS = json.load(f)

# ---------------------------------------------------
# 🔥 STORE HISTORY
# ---------------------------------------------------
location_history = {}

# ---------------------------------------------------
# 🔥 ML PREDICTION FUNCTION
# ---------------------------------------------------
def predict_next_location_ml(user_id, current_loc):
    prev = location_history.get(user_id)

    if not prev:
        location_history[user_id] = current_loc
        return current_loc

    features = [[
        prev["lat"], prev["lon"],
        current_loc["lat"], current_loc["lon"]
    ]]

    pred = tracking_model.predict(features)[0]

    predicted = {
        "lat": float(pred[0]),
        "lon": float(pred[1])
    }

    location_history[user_id] = current_loc

    return predicted

# ---------------------------------------------------
# 🛣️ GRAPH (DUMMY ROAD NETWORK)
# ---------------------------------------------------
GRAPH = {
    "patient": [("A", 5), ("B", 10)],
    "A": [("Hospital A", 5)],
    "B": [("Hospital B", 3), ("Hospital C", 7)],
    "Hospital A": [],
    "Hospital B": [],
    "Hospital C": []
}

# ---------------------------------------------------
# 🧠 DIJKSTRA ALGORITHM
# ---------------------------------------------------
def dijkstra(start):
    pq = [(0, start)]
    distances = {node: float("inf") for node in GRAPH}
    distances[start] = 0

    while pq:
        current_dist, current_node = heapq.heappop(pq)

        for neighbor, weight in GRAPH[current_node]:
            new_dist = current_dist + weight

            if new_dist < distances[neighbor]:
                distances[neighbor] = new_dist
                heapq.heappush(pq, (new_dist, neighbor))

    return distances

# ---------------------------------------------------
# 🏥 SMART HOSPITAL SELECTION
# ---------------------------------------------------
def find_best_hospital(patient_loc):
    if not patient_loc:
        return {"hospital": "Unknown", "distance": 0}

    distances = dijkstra("patient")

    best_hospital = None
    min_dist = float("inf")

    for hospital in HOSPITALS:
        name = hospital["name"]

        # ✅ OPTIONAL FILTER (can improve later)
        if not hospital.get("emergency", True):
            continue

        if name in distances and distances[name] < min_dist:
            min_dist = distances[name]
            best_hospital = hospital

    # 🔁 FALLBACK (if graph names don't match JSON)
    if not best_hospital:
        for hospital in HOSPITALS:
            dist = math.sqrt(
                (patient_loc["lat"] - hospital["lat"])**2 +
                (patient_loc["lon"] - hospital["lon"])**2
            )
            if dist < min_dist:
                min_dist = dist
                best_hospital = hospital

    if not best_hospital:
        return {"hospital": "Unknown", "distance": 0}

    return {
        "hospital": best_hospital["name"],
        "distance": min_dist,
        "type": best_hospital.get("type"),
        "icu_available": best_hospital.get("icu_available"),
        "beds": best_hospital.get("beds")
    }

# ---------------------------------------------------
# 🤖 TRIAGE MODEL
# ---------------------------------------------------
def triage_model(data):
    prediction = model.predict([data])
    return prediction[0]

# ---------------------------------------------------
# 📡 GOSSIP SEND FUNCTION
# ---------------------------------------------------
def send_p2p_alert(message_data):
    try:
        message = {
            "id": str(uuid.uuid4()),
            "data": message_data,
            "ttl": 3
        }

        client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        client.connect(("127.0.0.1", 5001))
        client.send(json.dumps(message).encode())
        client.close()

        print("📡 Gossip sent:", message)

    except Exception as e:
        print("⚠️ Gossip send failed:", e)

# ---------------------------------------------------
# 🏥 CENTRAL HOSPITAL SEND
# ---------------------------------------------------
def send_to_hospital(allocation, message):
    try:
        HOST = "127.0.0.1"
        PORT = 6001

        client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        client.connect((HOST, PORT))
        client.send(json.dumps(message).encode())
        client.close()

        print(f"🏥 Sent to central hospital ({allocation.get('hospital')})")

    except Exception as e:
        print("⚠️ Hospital send failed:", e)

# ---------------------------------------------------
# 🌐 FLASK APP
# ---------------------------------------------------
app = Flask(__name__)
CORS(app)

issues = []

# ---------------------------------------------------
# 🏠 HOME ROUTE
# ---------------------------------------------------
@app.route('/')
def home():
    return "Backend is running!"

# ---------------------------------------------------
# 🚨 MAIN PIPELINE
# ---------------------------------------------------
@app.route('/predict', methods=['POST'])
def predict():
    data = request.json

    heart_rate = int(data.get("heart_rate"))
    resp = int(data.get("respiratory_rate"))
    bp = int(data.get("blood_pressure"))

    location = data.get("location", {})
    user_id = data.get("user_id", "user1")

    # 🤖 TRIAGE
    result = triage_model([heart_rate, resp, bp])

    # 🧠 HOSPITAL ALLOCATION
    allocation = find_best_hospital(location)

    # 🔮 LOCATION PREDICTION
    predicted_location = predict_next_location_ml(user_id, location)

    print("📍 Current:", location)
    print("🔮 Predicted:", predicted_location)

    # ✅ STORE ISSUE
    issue = {
        "id": len(issues) + 1,
        "heart_rate": heart_rate,
        "resp": resp,
        "bp": bp,
        "triage": result,
        "location": location,
        "allocation": allocation,
        "status": "sent"
    }

    issues.append(issue)

    # 📡 MESSAGE
    message = {
        "text": f"🚨 Emergency | HR:{heart_rate} Resp:{resp} BP:{bp} → {result}",
        "location": location,
        "allocation": allocation
    }

    send_p2p_alert(message)
    send_to_hospital(allocation, message)

    return jsonify({
        "triage": result,
        "id": issue["id"],
        "allocation": allocation
    })

# ---------------------------------------------------
# 📋 GET ISSUES
# ---------------------------------------------------
@app.route('/issues', methods=['GET'])
def get_issues():
    return jsonify(issues)

# ---------------------------------------------------
# 🔄 UPDATE STATUS
# ---------------------------------------------------
@app.route('/update-status/<int:id>', methods=['POST'])
def update_status(id):
    data = request.json
    new_status = data.get("status")

    valid_states = ["sent", "on_the_way", "arrived", "resolved"]

    for issue in issues:
        if issue["id"] == id:
            if new_status in valid_states:
                issue["status"] = new_status
            return jsonify({"message": "updated"})

    return jsonify({"error": "not found"}), 404

# ---------------------------------------------------
# ▶️ RUN SERVER
# ---------------------------------------------------
if __name__ == '__main__':
    app.run(debug=True)