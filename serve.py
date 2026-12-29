"""Local preview: python serve.py, then open http://localhost:4173"""
import functools, http.server, os

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # the default of 5 drops files when a page asks for many at once

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

here = os.path.dirname(os.path.abspath(__file__))
Server(('127.0.0.1', 4173), functools.partial(Handler, directory=here)).serve_forever()
