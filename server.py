"""
AirChord Studio - Local Server & Auto-Launcher
Starts a zero-dependency local HTTP server and automatically opens
the web application in your default web browser.
"""

import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        # Clean logging
        sys.stdout.write(f"[AirChord Server] {args[0]} {args[1]}\n")

def run():
    os.chdir(DIRECTORY)
    url = f"http://localhost:{PORT}/index.html"
    
    print("=" * 60)
    print("           AIRCHORD STUDIO - REAL-TIME SYNTHESIZER           ")
    print("=" * 60)
    print(f" Serving directory : {DIRECTORY}")
    print(f" Local Web App URL : {url}")
    print("=" * 60)
    print(" Opening AirChord Studio in your default browser...")
    print(" Press Ctrl+C in this terminal to stop the server.")
    print("=" * 60)

    # Automatically open browser
    webbrowser.open(url)

    # Allow fast address reuse
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), QuietHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down AirChord Studio server. Goodbye!")
            httpd.server_close()

if __name__ == "__main__":
    run()
