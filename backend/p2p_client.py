import socket

def send_message(message):
    HOST = '127.0.0.1'  # change to other device IP later
    PORT = 5001

    client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    client.connect((HOST, PORT))

    client.send(message.encode())
    client.close()

# test
send_message("Emergency! Need help!")