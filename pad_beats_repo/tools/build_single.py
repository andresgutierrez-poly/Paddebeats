#!/usr/bin/env python3
"""Genera dist/pad-beats.html: una sola página con CSS, JS, audios e imágenes incrustados
(útil para compartir el juego como archivo único o publicarlo como artefacto)."""
import base64, json, re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def data(p):
    ext = p.suffix.lower()
    mime = {'.png': 'image/png', '.wav': 'audio/wav', '.mp3': 'audio/mpeg'}[ext]
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()
js = (R/'js/app.js').read_text()
def inline(m):
    d = json.loads(m.group(2))
    if isinstance(d, list): d = [data(R/x) for x in d]
    else: d = {k: data(R/v) for k, v in d.items()}
    return m.group(1) + json.dumps(d) + m.group(3)
js = re.sub(r'(var DSRC=)(\[.*?\])(;)', inline, js, count=1, flags=re.S)
js = re.sub(r'(var SAMPSRC=)(\{.*?\})(;)', inline, js, count=1, flags=re.S)
js = re.sub(r'(Object\.assign\(SAMPSRC,)(\{.*?\})(\);)', inline, js, count=1, flags=re.S)
html = (R/'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + (R/'css/style.css').read_text() + '</style>')
html = html.replace('<script src="js/app.js"></script>', '<script>\n' + js + '</script>')
(R/'dist').mkdir(exist_ok=True)
(R/'dist/pad-beats.html').write_text(html)
print('dist/pad-beats.html', len(html)//1024, 'KB')
