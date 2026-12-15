#!/usr/bin/env python3
"""Lightweight /api/stats backend compatible with surplus-value-lab server/index.js."""
import json
import os
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

STATS_FILE = os.environ.get("STATS_FILE", "/opt/marx-lab/stats/stats.json")
PORT = int(os.environ.get("PORT", "35187"))
ID_RE = re.compile(r"^[-a-z0-9]{8,80}$", re.IGNORECASE)

lock = threading.Lock()
runs: dict[str, dict] = {}


def load_runs() -> None:
    if os.path.exists(STATS_FILE):
        try:
            with open(STATS_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            if isinstance(data, list):
                for item in data:
                    if isinstance(item, list) and len(item) == 2 and isinstance(item[0], str) and isinstance(item[1], dict):
                        runs[item[0]] = item[1]
        except Exception:
            pass


def save_runs_locked() -> None:
    tmp = STATS_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump([[k, v] for k, v in runs.items()], f, ensure_ascii=False)
    os.replace(tmp, STATS_FILE)


def compute_stats(limit: int) -> dict:
    with lock:
        matching = [x for x in runs.values() if int(x.get("limit", 12)) == limit]
    total = len(matching)
    count = sum(1 for x in matching if x.get("crisis"))
    total_rounds = sum(int(x.get("round", 0)) for x in matching)
    endings: dict[str, int] = {}
    for x in matching:
        raw = x.get("ending")
        if isinstance(raw, str) and raw.strip():
            key = raw.strip()
        else:
            key = "生产过剩经济危机" if x.get("crisis") else "其他完赛"
        endings[key] = endings.get(key, 0) + 1
    return {
        "total": total,
        "percent": (100.0 * count / total) if total else 0.0,
        "average": (total_rounds / total) if total else 0.0,
        "endings": endings,
    }


class StatsHandler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        return

    def _send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/stats":
            self.send_error(404)
            return
        qs = parse_qs(parsed.query)
        try:
            limit = int(qs.get("limit", ["12"])[0])
        except ValueError:
            limit = 12
        self._send_json(200, compute_stats(limit))

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/stats":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_error(400)
            return
        if length <= 0 or length > 2048:
            self.send_error(400)
            return
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self.send_error(400)
            return
        if not isinstance(body, dict):
            self.send_error(400)
            return

        run_id = body.get("id")
        round_num = body.get("round")
        crisis = body.get("crisis")
        limit = body.get("limit", 12)
        ending = body.get("ending")

        if (
            limit not in (12, 24)
            or not isinstance(run_id, str)
            or not ID_RE.match(run_id)
            or not isinstance(crisis, bool)
            or isinstance(round_num, bool)
            or not isinstance(round_num, int)
            or round_num < (3 if crisis else limit)
            or round_num > limit
            or (ending is not None and (not isinstance(ending, str) or len(ending) > 32))
        ):
            self.send_error(400)
            return

        with lock:
            if run_id not in runs:
                entry = {"round": round_num, "crisis": crisis, "limit": limit}
                if isinstance(ending, str) and ending.strip():
                    entry["ending"] = ending.strip()
                runs[run_id] = entry
                save_runs_locked()

        self._send_json(200, compute_stats(limit))


if __name__ == "__main__":
    os.makedirs(os.path.dirname(STATS_FILE), exist_ok=True)
    load_runs()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), StatsHandler)
    print(f"Stats ready on 127.0.0.1:{PORT}", flush=True)
    server.serve_forever()
