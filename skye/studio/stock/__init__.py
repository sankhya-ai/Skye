"""Curated archival/stock media library: search a license-verified index, pull clips into a project.

The index (stock/index.json) only carries items whose rights were checked at the
source. Every entry records its license, the page that states it, and the exact
download URL. Media itself is never committed to this repo: `pull` fetches a
clip into a project's assets/ on demand and writes a .license.json sidecar.
No network calls happen during search; pull/add fetch from the source archive.
"""
from __future__ import annotations
import json, re, subprocess, sys
from pathlib import Path
from urllib.request import Request, urlopen

INDEX = Path(__file__).with_name('index.json')
IA = 'https://archive.org'
UA = {'User-Agent': 'skye-studio-stock/1.0 (+https://github.com/sankhya-ai/Skye)'}


def load_index(path: Path | None = None) -> list[dict]:
    p = path or INDEX
    return json.loads(p.read_text(encoding='utf-8'))['items']


def _haystack(item: dict) -> str:
    return ' '.join([item['id'], item['title'], item.get('era', ''), item.get('category', ''),
                     ' '.join(item.get('tags', [])), ' '.join(item.get('mood', []))]).lower()


def search(items: list[dict], query: str = '', tag: str = '', era: str = '', license_kind: str = '') -> list[dict]:
    words = [w for w in re.split(r'\s+', query.lower().strip()) if w]
    out = []
    for it in items:
        if words and not all(w in _haystack(it) for w in words):
            continue
        if tag and tag.lower() not in [t.lower() for t in it.get('tags', [])] and tag.lower() != it.get('category', '').lower():
            continue
        if era and it.get('era', '') != era:
            continue
        if license_kind and license_kind.lower() not in it['license'].lower():
            continue
        out.append(it)
    return out


def _fetch(url: str) -> bytes:
    with urlopen(Request(url, headers=UA), timeout=60) as r:
        return r.read()


def pull(item_id: str, project: Path) -> dict:
    """Download one indexed clip into <project>/assets/stock/ with a license sidecar."""
    items = {i['id']: i for i in load_index()}
    if item_id not in items:
        raise SystemExit(f'unknown id {item_id!r}; run: skye studio stock list')
    it = items[item_id]
    dest_dir = project / 'assets' / 'stock'
    dest_dir.mkdir(parents=True, exist_ok=True)
    name = f"{it['id']}.mp4"
    dest = dest_dir / name
    if not dest.exists():
        data = _fetch(it['download_url'])
        if it.get('bytes') and abs(len(data) - it['bytes']) > max(65536, it['bytes'] * 0.05):
            raise SystemExit(f'download size mismatch for {item_id}: got {len(data)}, index says {it["bytes"]}')
        dest.write_bytes(data)
    sidecar = {
        'id': it['id'], 'title': it['title'], 'year': it.get('year'),
        'license': it['license'], 'license_url': it['license_url'],
        'source': it['source'], 'page_url': it['page_url'],
        'attribution': it.get('attribution', ''),
    }
    (dest_dir / (it['id'] + '.license.json')).write_text(json.dumps(sidecar, indent=2), encoding='utf-8')
    return {'asset': f'assets/stock/{name}', 'license': it['license'], 'attribution': it.get('attribution', ''), 'page_url': it['page_url']}


def add(ia_id: str, category: str, tags: list[str], mood: list[str]) -> dict:
    """Add an Internet Archive item after checking that its metadata states a license."""
    meta = json.loads(_fetch(f'{IA}/metadata/{ia_id}'))
    m = meta.get('metadata', {})
    lic = m.get('licenseurl')
    if not lic:
        raise SystemExit(f'{ia_id} states no licenseurl; not admitted to the index')
    files = [f for f in meta.get('files', []) if f.get('name', '').endswith('.mp4')]
    if not files:
        raise SystemExit(f'{ia_id} has no mp4 derivative')
    small = sorted(files, key=lambda f: int(f.get('size', 0)))[0]
    year = str(m.get('year') or m.get('date') or '')[:4]
    item = {
        'id': ia_id, 'title': m.get('title', ia_id), 'year': year,
        'era': (year[:3] + '0s') if year[:4].isdigit() else 'unknown',
        'category': category, 'tags': tags, 'mood': mood,
        'runtime': m.get('runtime', ''), 'license': lic, 'license_url': lic,
        'source': 'Internet Archive', 'page_url': f'{IA}/details/{ia_id}',
        'download_url': f'{IA}/download/{ia_id}/{small["name"]}',
        'bytes': int(small.get('size', 0)),
        'attribution': f'{m.get("title", ia_id)} ({year}), Internet Archive',
    }
    data = json.loads(INDEX.read_text(encoding='utf-8'))
    if any(i['id'] == ia_id for i in data['items']):
        raise SystemExit(f'{ia_id} is already indexed')
    data['items'].append(item)
    data['items'].sort(key=lambda i: (i.get('year', ''), i['id']))
    INDEX.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    return item


def _row(it: dict) -> str:
    return f"{it['id']:<28} {it.get('year', '?'):<6} {it.get('category', ''):<12} {it.get('runtime', ''):<7} {it['title'][:48]}"


def main(argv=None):
    import argparse
    p = argparse.ArgumentParser(prog='skye studio stock', description=__doc__)
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('search', help='search the index (no network)')
    s.add_argument('query', nargs='?', default='')
    s.add_argument('--tag', default=''); s.add_argument('--era', default=''); s.add_argument('--license', dest='lic', default='')
    s.add_argument('--json', action='store_true')
    sub.add_parser('list', help='list everything indexed').add_argument('--json', action='store_true')
    pl = sub.add_parser('pull', help='download a clip into a project assets/stock/ with a license sidecar')
    pl.add_argument('id'); pl.add_argument('--into', type=Path, required=True); pl.add_argument('--json', action='store_true')
    ad = sub.add_parser('add', help='admit an Internet Archive item after a license check')
    ad.add_argument('ia_id'); ad.add_argument('--category', required=True)
    ad.add_argument('--tags', default=''); ad.add_argument('--mood', default='')
    a = p.parse_args(argv)
    if a.cmd in ('search', 'list'):
        items = load_index()
        rows = items if a.cmd == 'list' else search(items, a.query, a.tag, a.era, a.lic)
        if a.json:
            print(json.dumps(rows, indent=2))
        else:
            print(f'{len(rows)} of {len(items)} items')
            for it in rows:
                print(_row(it))
        return 0
    if a.cmd == 'pull':
        r = pull(a.id, a.into.resolve())
        print(json.dumps(r, indent=2) if a.json else f"{r['asset']}\nlicense: {r['license']}\ncredit: {r['attribution']}\n{r['page_url']}")
        return 0
    if a.cmd == 'add':
        item = add(a.ia_id, a.category, [t.strip() for t in a.tags.split(',') if t.strip()], [t.strip() for t in a.mood.split(',') if t.strip()])
        print('admitted:', _row(item), '| license:', item['license'])
        return 0


if __name__ == '__main__':
    raise SystemExit(main())
