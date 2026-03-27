import socket
import threading
import json
import math

HOST = '0.0.0.0'
PORT = 5001

# 🔥 THIS DEVICE LOCATION
MY_LOCATION = {"lat": 13.08, "lon": 80.27}

# 🔥 LIST OF NEARBY DEVICES
PEERS = [
    "127.0.0.1",
]

# 🔥 STORE SEEN MESSAGE IDs
seen_messages = set()


# 📏 DISTANCE FUNCTION
def distance(loc1, loc2):
    if not loc1 or not loc2:
        return 999
    return math.sqrt(
        (loc1["lat"] - loc2["lat"])**2 +
        (loc1["lon"] - loc2["lon"])**2
    )


def handle_client(conn, addr):
    try:
        data = conn.recv(4096).decode()
        message = json.loads(data)

        msg_id = message.get("id")
        ttl = message.get("ttl")
        content = message.get("data", {})

        # 📍 LOCATION
        msg_location = content.get("location", {})

        # 🏥 ALLOCATION (NEW)
        allocation = content.get("allocation", {})

        if not msg_id:
            return

        if msg_id in seen_messages:
            return

        seen_messages.add(msg_id)

        print(f"\n📩 Received from {addr}:")
        print(f"   🆔 ID: {msg_id}")
        print(f"   📢 Message: {content.get('text')}")
        print(f"   📍 Location: {msg_location}")

        # ✅ NEW: SHOW RESOURCE ALLOCATION
        if allocation:
            print(f"   🏥 Hospital: {allocation.get('hospital')}")
            print(f"   📏 Distance: {allocation.get('distance')}")

        print(f"   🔁 TTL: {ttl}")

        # 🚑 ADMIN ALERT
        if "Emergency" in content.get("text", ""):
            print("🚑 ADMIN ALERT RECEIVED!")

        # 🔥 decrease TTL safely
        if ttl is None:
            return

        ttl -= 1
        message["ttl"] = ttl

        # 🔥 LOCATION-AWARE FORWARDING
        if ttl > 0:
            dist = distance(MY_LOCATION, msg_location)
            print(f"📏 Distance to source: {dist}")

            if dist < 0.1:
                forward_message(message)
            else:
                print("⛔ Not forwarding (too far)")

    except Exception as e:
        print("⚠️ Error:", e)

    finally:
        conn.close()


def forward_message(message):
    for peer in PEERS:
        try:
            client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            client.connect((peer, PORT))
            client.send(json.dumps(message).encode())
            client.close()

            print(f"📡 Forwarded to {peer}")

        except:
            pass


def start_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.bind((HOST, PORT))
    server.listen()

    print("🟢 Location-aware Gossip Node Running on port 5001...")

    while True:
        conn, addr = server.accept()
        threading.Thread(target=handle_client, args=(conn, addr)).start()


# 🚀 START NODE
start_server()