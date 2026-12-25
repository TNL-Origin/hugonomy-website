"""Local test server: applies existing headers and simulates Netlify HTML aliases."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import tomllib,sys
ROOT=Path(__file__).resolve().parents[2]
config=tomllib.loads((ROOT/'netlify.toml').read_text())
ROOT=ROOT/'public-site' if '--public' in sys.argv else ROOT
redirects={r['from']:r for r in config['redirects'] if '*' not in r['from']}
headers=config['headers'][0]['values']
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def send_head(self):
        path=urlsplit(self.path).path
        # Simulate exact redirects even for links retained on older pages.
        rule=redirects.get(path)
        if rule and (rule.get('force') or not Path(self.translate_path(path)).exists()):
            if rule['status']==404:
                self.send_error(404)
                return None
            if rule['status'] in (301,302):
                self.send_response(rule['status'])
                self.send_header('Location',rule['to'])
                self.send_header('Content-Length','0')
                self.end_headers()
                return None
        # Only alias flat, extensionless HTML names. Directory indexes use normal handling.
        if '/' not in path.strip('/') and path.strip('/') and '.' not in path:
            candidate=ROOT/(unquote(path.strip('/'))+'.html')
            if candidate.is_file():self.path=path+'.html'+(('?'+urlsplit(self.path).query) if urlsplit(self.path).query else '')
        return super().send_head()
    def end_headers(self):
        for name,value in headers.items():self.send_header(name,value)
        super().end_headers()
    def log_message(self,*args):pass
print('Local candidate server with candidate CSP; HTML aliases simulated, not a Netlify deploy.',flush=True)
ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 5302),Handler).serve_forever()
