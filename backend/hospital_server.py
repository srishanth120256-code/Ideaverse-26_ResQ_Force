import socket
import json

HOST = '0.0.0.0'
PORT = 6001   # ✅ single central server

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind((HOST, PORT))
server.listen()

print("🏥 Central Hospital System Running...")

while True:
    conn, addr = server.accept()
    data = conn.recv(4096).decode()

    try:
        message = json.loads(data)

        print("\n🏥 NEW EMERGENCY RECEIVED")

        print(f"🚑 Emergency: {message.get('text')}")
        print(f"📍 Location: {message.get('location')}")

        allocation = message.get("allocation", {})
        print(f"🏥 Allocated Hospital: {allocation.get('hospital')}")
        print(f"📏 Distance: {allocation.get('distance')}")

    except:
        print("⚠️ Invalid data received")

    conn.close()