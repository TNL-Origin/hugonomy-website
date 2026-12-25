"""Build only public website assets; repository working files never enter the deploy."""
from pathlib import Path
import shutil
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public-site'
EXTENSIONS = {'.html','.css','.js','.svg','.png','.jpg','.jpeg','.ico','.mp4','.vtt','.pdf','.json'}
# Exclude retired public files even if they remain in a local checkout.
RETIRED = {
    'demo.html',
    'shape.html',
    'assets/images/chrome-edge-available.jpg',
    'assets/images/commentary-gemini-omni.png',
    'assets/images/commentary-mythos-nsa.png',
    'assets/images/composed-goldfish.jpeg',
    'assets/images/jo-ceo-portrait.jpg',
    'assets/images/news-awareness-stack-bg.jpg',
    'assets/images/research-fluency-trap.jpg',
    'assets/systems-foldspace-hero.jpg',
    'assets/images/screenshot-thinking-mirror.png',
    'assets/images/screenshot-coach.png',
    'assets/images/screenshot-claude.png',
    'assets/images/screenshot-gemini.png',
}

def public_files():
    files = [p for p in ROOT.iterdir() if p.is_file() and p.suffix in {'.html','.css','.js','.ico'}]
    files += [ROOT/'robots.txt', ROOT/'sitemap.xml', ROOT/'.well-known/security.txt']
    # Only the single featured recording belongs on the public site.
    files.append(ROOT/'assets/audio/babylon-cant-download-my-soul.mp3')
    for directory in ['assets','business']:
        files += [p for p in (ROOT/directory).rglob('*') if p.is_file() and p.suffix.lower() in EXTENSIONS and not any(x.startswith('.') for x in p.relative_to(ROOT).parts)]
    return sorted(p for p in files if p.relative_to(ROOT).as_posix().lower() not in RETIRED)
def build():
    assert OUT.resolve().parent == ROOT.resolve() and OUT.name == 'public-site'
    if OUT.exists():
        assert not OUT.is_symlink()
        shutil.rmtree(OUT)
    for source in public_files():
        assert not source.is_symlink()
        target = OUT/source.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, target)
    print(f'Built {len(public_files())} public files in {OUT}')
if __name__ == '__main__':
    build()
