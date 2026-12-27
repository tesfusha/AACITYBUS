"""Takes the few icons the app uses out of Flaticon's Uicons (npm @flaticon/flaticon-uicons). python3 tools/build_icons.py PATH_TO_PACKAGE"""
import sys, re, glob, pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
P = pathlib.Path(sys.argv[1])/'css'
WANT = {'solid': ('sr', 'home route bus-alt star interrogation briefcase location-crosshairs sort-alt arrow-up-right cross-small marker walking search arrow-left comment-alt arrow-up refresh volume volume-mute train bell check-circle person-shelter'.split()), 'regular': ('rr', ['star'])}
out = {}
for style, (pre, names) in WANT.items():
    font = TTFont(glob.glob(str(P/f'uicons-{style}-rounded-*.woff2'))[0]); css = (P/style/'rounded.css').read_text(); cmap = font.getBestCmap(); gs = font.getGlyphSet(); up = font['head'].unitsPerEm; asc = font['hhea'].ascent; desc = font['hhea'].descent
    for n in names:
        code = re.search(r'\.fi-%s-%s:+before\s*\{\s*content:\s*"\\([0-9a-f]+)"' % (pre, re.escape(n)), css); g = gs[cmap[int(code.group(1), 16)]]
        k = 24/up; pen = SVGPathPen(gs, lambda v: ('%.2f' % v).rstrip('0').rstrip('.')); g.draw(TransformPen(pen, (k, 0, 0, -k, (24-g.width*k)/2, asc*k*24/((asc-desc)*k)))); out[n if style == 'solid' else n+'-line'] = pen.getCommands()
js = '/* Uicons by Flaticon, https://www.flaticon.com/uicons. Made by tools/build_icons.py */\nvar ICONS = {\n' + ',\n'.join(f"  '{k}': '{v}'" for k, v in out.items()) + '\n};\n'
(pathlib.Path(__file__).parent.parent/'icons.js').write_text(js); print(len(out), 'icons', len(js)//1024, 'KB')
