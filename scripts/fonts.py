"""آماده‌سازی قلم‌ها برای سافاری (یک بار اجرا می‌شود): pip install fonttools brotli uharfbuzz
۱) افزودن نیم‌فاصله به قلم لاله‌زار؛ بدون آن سافاری حرف پیش از نیم‌فاصله را با قلم دیگری می‌نویسد.
۲) تبدیل شعرهای نستعلیق (قلم گلزار) به طرح برداری تا نقطه‌ها در همهٔ مرورگرها سر جای خود باشند."""
import io, json, re
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
N = 'node_modules/@fontsource/'
f = TTFont(N + 'lalezar/files/lalezar-arabic-400-normal.woff2')
for cp in (0x200C, 0x200D):
    n = f'uni{cp:04X}'
    f['glyf'][n] = Glyph(); f['hmtx'][n] = (0, 0)
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[cp] = n
f.flavor = 'woff2'; f.save('src/fonts/lalezar-fa.woff2')

src = open('src/data/content.ts').read()
lines = [x for m in re.findall(r"verse: \[(.*?)\], poet", src) for x in re.findall(r"'([^']+)'", m)]
lines += ['مشک آن است که خود ببوید،', 'نه آنکه عطار بگوید']
g = TTFont(N + 'gulzar/files/gulzar-arabic-400-normal.woff2'); b = io.BytesIO(); g.flavor = None; g.save(b)
font = hb.Font(hb.Face(b.getvalue())); gs = g.getGlyphSet(); order = g.getGlyphOrder(); out = {}; S = .3
for t in lines:
    buf = hb.Buffer(); buf.add_str(t); buf.guess_segment_properties(); hb.shape(font, buf)
    assert all(i.codepoint for i in buf.glyph_infos), t
    x = y = 0; pen = SVGPathPen(gs, lambda v: str(round(v * S))); bp = BoundsPen(gs)
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        for q in (pen, bp): gs[order[i.codepoint]].draw(TransformPen(q, (1, 0, 0, -1, x + p.x_offset, -(y + p.y_offset))))
        x += p.x_advance; y += p.y_advance
    out[t] = [round(bp.bounds[2] * S), pen.getCommands()]
    print(t, out[t][0])
json.dump(out, open('src/data/verses.json', 'w'), ensure_ascii=False)
