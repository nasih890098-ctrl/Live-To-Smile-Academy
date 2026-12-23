"""Run once (needs internet): saves the official-site photos into assets/ and updates the pages."""
import re, glob, urllib.request
done = {}
for page in glob.glob('*.html'):
    html = open(page, encoding='utf-8').read()
    for url in set(re.findall(r'https://[^"]+\.supabase\.co/[^"]+\.webp', html)):
        if url not in done:
            done[url] = 'assets/' + url.rsplit('/', 1)[1]
            urllib.request.urlretrieve(url, done[url])
        html = html.replace(url, done[url])
    open(page, 'w', encoding='utf-8').write(html)
print(f'Saved {len(done)} photos')
