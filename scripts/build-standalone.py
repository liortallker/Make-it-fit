"""Inline styles and scripts into one self-contained HTML file (demo build, no server / no AI)."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
pub = root / 'public'
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'dist' / 'tochen-standalone.html'
html = (pub / 'index.html').read_text(encoding='utf-8')
css = (pub / 'styles.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>')
for name in ['catalog.js', 'engine.js', 'models.js', 'render3d.js', 'stl.js', 'mesh3d.js', 'split.js', 'kb.js', 'plastics.js', 'app.js']:
    js = (pub / name).read_text(encoding='utf-8').replace('</script', '<\\/script')
    html = html.replace(f'<script src="{name}"></script>', '<script>\n' + js + '\n</script>')
assert 'src="app.js"' not in html
# the PDF reader (pdf.js, Apache-2.0) travels inside the file, for reading factory design guides offline
import base64
emb = ''.join(f'<script type="application/octet-stream" id="{i}">' + base64.b64encode((pub / 'vendor' / f).read_bytes()).decode() + '</script>\n' for i, f in [('pdfjs-main', 'pdf.min.mjs'), ('pdfjs-worker', 'pdf.worker.min.mjs')])
i = html.rindex('</body>'); html = html[:i] + emb + html[i:]
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding='utf-8')
print('wrote', out, len(html) // 1024, 'KB')
