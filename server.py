import json
import random
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
CHOICES = {
    "rock": {"label": "Rock", "hand": "✊"},
    "paper": {"label": "Paper", "hand": "✋"},
    "scissors": {"label": "Scissors", "hand": "✌️"},
}
BEATS = {"rock": "scissors", "paper": "rock", "scissors": "paper"}


def determine_outcome(player_choice, computer_choice):
    if player_choice == computer_choice:
        return "draw"
    if BEATS[player_choice] == computer_choice:
        return "win"
    return "loss"


def play_round(player_choice):
    if player_choice not in CHOICES:
        raise ValueError("Choose rock, paper, or scissors.")

    computer_choice = random.choice(tuple(CHOICES))
    return {
        "computerChoice": computer_choice,
        "outcome": determine_outcome(player_choice, computer_choice),
    }


class GameHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if urlsplit(self.path).path != "/api/play":
            self.send_json(404, {"error": "Not found."})
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "Invalid request."})
            return

        if content_length <= 0 or content_length > 1024:
            self.send_json(400, {"error": "Invalid request."})
            return

        try:
            payload = json.loads(self.rfile.read(content_length).decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "Invalid JSON."})
            return

        player_choice = payload.get("choice") if isinstance(payload, dict) else None
        try:
            result = play_round(player_choice)
        except (KeyError, TypeError, ValueError):
            self.send_json(400, {"error": "Choose rock, paper, or scissors."})
            return

        self.send_json(200, result)


if __name__ == "__main__":
    address = ("127.0.0.1", 8000)
    with ThreadingHTTPServer(address, GameHandler) as server:
        print(f"Rock, Paper, Scissors is running at http://{address[0]}:{address[1]}")
        server.serve_forever()
