"""Validate new daily exercise files and register them in data/manifest.json.

Usage:  python3 tools/publish_day.py 2026-12-05
Checks every data/<LEVEL>/<DATE>.json for that date, refuses broken items,
duplicates (same German word / same question as earlier days), and then
adds the date to the manifest. Exit code 1 means: fix the files first.
"""
import json, os, re, sys, glob

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

def fail(msg):
    print('ERROR:', msg); sys.exit(1)

def main(date):
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date): fail('date must be YYYY-MM-DD')
    mpath = os.path.join(ROOT, 'manifest.json')
    manifest = json.load(open(mpath))
    all_ids = set()
    found = 0
    for lvl in LEVELS:
        seen_de, seen_q = set(), set()
        for f in sorted(glob.glob(os.path.join(ROOT, lvl, '*.json'))):
            d = os.path.basename(f)[:-5]
            items = json.load(open(f))['items']
            for it in items:
                if it['id'] in all_ids: fail(f'duplicate id {it["id"]} in {f}')
                all_ids.add(it['id'])
            if d == date: continue
            for it in items:
                if it['k'] == 'v': seen_de.add(it['de'].lower())
                else: seen_q.add(it['q'].strip().lower())
        path = os.path.join(ROOT, lvl, date + '.json')
        if not os.path.exists(path):
            print(f'{lvl}: no file for {date} (skipped)'); continue
        data = json.load(open(path))
        if data.get('level') != lvl or data.get('date') != date: fail(f'{path}: level/date fields wrong')
        nv = ng = 0
        for it in data['items']:
            where = f'{path} {it.get("id")}'
            if not str(it.get('id', '')).startswith(lvl + '-'): fail(f'{where}: id must start with {lvl}-')
            if it.get('k') == 'v':
                nv += 1
                for k in ('de', 'en', 'ex', 'gap'):
                    if not it.get(k): fail(f'{where}: missing {k}')
                if it['ex'].count('___') != 1: fail(f'{where}: ex needs exactly one ___')
                if it['de'].lower() in seen_de: fail(f'{where}: "{it["de"]}" already exists at {lvl}')
                seen_de.add(it['de'].lower())
            elif it.get('k') == 'g':
                ng += 1
                for k in ('q', 'a', 'ex'):
                    if not it.get(k): fail(f'{where}: missing {k}')
                if it['q'].count('___') != 1: fail(f'{where}: q needs exactly one ___')
                if it['q'].strip().lower() in seen_q: fail(f'{where}: question already exists at {lvl}')
                seen_q.add(it['q'].strip().lower())
                if it.get('opts'):
                    if len(it['opts']) != 4 or len(set(it['opts'])) != 4: fail(f'{where}: needs 4 different options')
                    if it['a'] not in it['opts']: fail(f'{where}: answer not among options')
                    for w in it.get('why', {}):
                        if w not in it['opts'] or w == it['a']: fail(f'{where}: why-key "{w}" is not a wrong option')
                    missing = [o for o in it['opts'] if o != it['a'] and o not in it.get('why', {})]
                    if missing: fail(f'{where}: missing why for {missing}')
            else:
                fail(f'{where}: k must be v or g')
        days = manifest['levels'].setdefault(lvl, [])
        if date not in days: days.append(date); days.sort()
        found += 1
        print(f'{lvl}: {nv} vocab, {ng} grammar OK')
    if not found: fail('no files found for ' + date)
    manifest['updated'] = date
    json.dump(manifest, open(mpath, 'w'), ensure_ascii=False, indent=1)
    print('manifest updated')

if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '')
