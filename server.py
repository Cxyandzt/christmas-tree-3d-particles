#!/usr/bin/env python3
"""
Zero-dependency local static server for 3D Interactive Particle Christmas Tree.
Automatically finds an available port, configures WASM/TFLite MIME types,
and opens the app in the user's default browser.
"""

import argparse
import http.server
import mimetypes
import socket
import socketserver
import threading
import webbrowser
from pathlib import Path

# Ensure MediaPipe WASM and TFLite assets are served with correct MIME types
mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("application/octet-stream", ".data")
mimetypes.add_type("application/octet-stream", ".tflite")
mimetypes.add_type("application/octet-stream", ".binarypb")

BASE_DIR = Path(__file__).resolve().parent


def find_free_port(preferred: int = 8089, max_tries: int = 30) -> int:
    for port in range(preferred, preferred + max_tries):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class TreeStaticHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    parser = argparse.ArgumentParser(description="Run 3D Particle Christmas Tree locally.")
    parser.add_argument("--port", type=int, default=8089, help="Preferred port (default: 8089)")
    parser.add_argument("--no-open", action="store_true", help="Do not automatically open browser")
    args = parser.parse_args()

    port = find_free_port(args.port)
    url = f"http://127.0.0.1:{port}"

    with ThreadingTCPServer(("127.0.0.1", port), TreeStaticHandler) as httpd:
        print("=" * 56)
        print("  3D Interactive Particle Christmas Tree")
        print(f"  Running at: {url}")
        print("  Press Ctrl+C to stop.")
        print("=" * 56)

        if not args.no_open:
            threading.Timer(0.6, lambda: webbrowser.open(url)).start()

        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")


if __name__ == "__main__":
    main()
