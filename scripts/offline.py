"""نسخهٔ تک‌فایلی و آفلاین سایت: python3 scripts/offline.py <نشانی سایت> <فایل خروجی>"""
import base64, re, sys, pathlib
site, out = sys.argv[1].rstrip('/'), sys.argv[2]
d = pathlib.Path('dist'); h = (d/'index.html').read_text()
mime = {'woff2': 'font/woff2', 'woff': 'font/woff'}
h = re.sub(r',\s*url\([^)]*\.woff\)\s*format\("?woff"?\)', '', h)
h = re.sub(r'url\((/_astro/[^)]+\.(woff2?))\)', lambda m: f'url(data:{mime[m[2]]};base64,{base64.b64encode((d/m[1][1:]).read_bytes()).decode()})', h)
h = re.sub(r'<script type="module" src="(/_astro/[^"]+)"></script>', lambda m: '<script type="module">'+(d/m[1][1:]).read_text()+'</script>', h)
h = h.replace('href="/favicon.svg"', 'href="data:,"').replace('href="/matn"', f'href="{site}/matn"').replace('href="/maqale.pdf" download', f'href="{site}/maqale.pdf"')
left = re.findall(r'(?:src|href)="/[^"]*"|url\(/[^)]*\)', h)
print('leftover:', left); pathlib.Path(out).write_text(h)
