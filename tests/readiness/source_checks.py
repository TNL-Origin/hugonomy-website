"""Credential-free website source gate. Does not certify hosted behavior."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import base64, hashlib, re, subprocess, tomllib
from build_public import ROOT, OUT, RETIRED, build
build()
cfg=tomllib.loads((ROOT/'netlify.toml').read_text())
rules={entry['from']: entry for entry in cfg['redirects']}
errors=[]
class Links(HTMLParser):
    def __init__(self): super().__init__(); self.urls=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k in ('src','href','poster') and v: self.urls.append(v)
for p in OUT.rglob('*.html'):
    text=p.read_text(encoding='utf-8'); parser=Links();parser.feed(text)
    for url in parser.urls:
        u=urlsplit(url)
        if u.scheme or u.netloc or not u.path: continue
        if u.path in ('/shape', '/shape.html', '/demo', '/demo.html'):
            u=urlsplit(rules[u.path]['to'])
        target=OUT/unquote(u.path).lstrip('/') if u.path.startswith('/') else p.parent/unquote(u.path)
        if not (target.is_file() or (target/'index.html').is_file() or target.with_suffix('.html').is_file()): errors.append(f'{p.relative_to(OUT)}: missing {url}')
    if re.search(r'<script[^>]+src=["\']https://www.googletagmanager.com',text): errors.append(f'{p.name}: unconditional analytics')
for p in OUT.rglob('*.js'):
    result=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
    if result.returncode: errors.append(result.stderr)
assert cfg['build']['publish']=='public-site'
for path in RETIRED:
    assert not (OUT/path).exists(), f'Retired file published: {path}'
    if path.endswith(('.png', '.jpg', '.jpeg')):
        rule=rules['/'+path]
        assert rule['force'] and rule['status']==404 and rule['to']=='/404.html', path
for path in ('/demo','/demo.html'):
    rule=rules[path]
    assert rule['force'] and rule['status']==301 and rule['to']=='/foldspace#live-demo', path
for path in ('/shape','/shape.html'):
    rule=rules[path]
    assert rule['force'] and rule['status']==301 and rule['to']=='/foldspace#contact', path
foldspace=(OUT/'foldspace.html').read_text(encoding='utf-8')
for section in ('live-demo', 'install-actions', 'contact'):
    assert f'id="{section}"' in foldspace, section
assert (OUT/'assets/images/hero-lifestyle-hud.jpg').is_file(), 'Privacy share image'
csp=cfg['headers'][0]['values']['Content-Security-Policy']
assert "frame-ancestors 'self'" in csp and 'unsafe-eval' not in csp
# Only the existing Privacy navigation may run inline until that page is migrated.
def csp_hash(code):
    digest=hashlib.sha256(code.encode('utf-8')).digest()
    return "'sha256-"+base64.b64encode(digest).decode('ascii')+"'"
directives={part.split()[0]: set(part.split()[1:]) for part in csp.split(';') if part.strip()}
privacy=(OUT/'privacy.html').read_text(encoding='utf-8')
blocks=re.findall(r'<script>(.*?)</script>',privacy,re.S)
handlers=re.findall(r'onclick="([^"]+)"',privacy)
assert len(blocks)==1 and len(handlers)==2, 'Review remaining Privacy CSP exceptions'
assert directives['script-src']=={"'self'",'https://www.googletagmanager.com',csp_hash(blocks[0])}
assert directives['script-src-attr']=={"'unsafe-hashes'",*map(csp_hash,handlers)}
assert directives['object-src']==directives['frame-src']=={"'none'"}
assert not any(p.suffix in {'.md','.py','.yml','.toml'} for p in OUT.rglob('*'))
for p in OUT.rglob('*'):
    if p.is_file() and p.suffix in {'.html','.js','.css','.json','.svg','.txt'}:
        text=p.read_text(encoding='utf-8')
        if re.search(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}|\bAKIA[A-Z0-9]{16}\b',text):errors.append(f'{p.relative_to(OUT)}: credential pattern')
        if re.search(r'patent[- ]pending|63/856',text,re.I):errors.append(f'{p.relative_to(OUT)}: forbidden public wording')
assert not errors,'\n'.join(errors)
print('PASS: public-file boundary, local links, JavaScript syntax, analytics gate, CSP baseline and credential-pattern scan')
