"""Convert inspected Flutter catalog sources; never execute Dart code.

Usage: python3 scripts/import-skymate-catalog.py FILTERED_ROWS DART_DATA MEDIA_MAPPING
MEDIA_MAPPING maps uploaded JPEG paths to existing Lovable asset pointers.
"""
import json
import pathlib
import re
import sys

rows, dart, media = map(pathlib.Path, sys.argv[1:4])
out = pathlib.Path('src/lib/catalog-source')
out.mkdir(parents=True, exist_ok=True)


def field(block, key, default=''):
    match = re.search(r"\b" + key + r":\s*r?(['\"])((?:\\.|(?!\1).)*)\1", block, re.S)
    return match.group(2).replace("\\'", "'") if match else default


def calls(text, name):
    for match in re.finditer(r'\b' + name + r'\s*\(', text):
        start = match.end()
        depth, quote, escaped = 1, None, False
        for i in range(start, len(text)):
            c = text[i]
            if quote:
                if escaped:
                    escaped = False
                elif c == '\\':
                    escaped = True
                elif c == quote:
                    quote = None
            elif c in "'\"":
                quote = c
            elif c == '(':
                depth += 1
            elif c == ')':
                depth -= 1
                if not depth:
                    yield text[start:i]
                    break


def write(name, value):
    (out / (name + '.json')).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


entries = json.loads((rows / 'wikivoyage_catalog-entries.json.json').read_text())
write('entries', entries)
countries = []
for block in calls((dart / 'mock/geo_data.dart').read_text(), 'Country'):
    countries.append(dict(code=field(block, 'id').upper(), name=field(block, 'name'),
                          flag=field(block, 'flag'), currency=field(block, 'currencyCode'),
                          symbol=field(block, 'currencySymbol'), blurb=field(block, 'tagline'),
                          language=''))
write('countries', countries)

egypt = (dart / 'mock/egypt_data.dart').read_text()
destinations = []
for block in calls(egypt, 'Destination'):
    point = re.search(r'GeoPoint\(([-\d.]+),\s*([-\d.]+)\)', block)
    if not point:
        continue
    destinations.append(dict(id=field(block, 'id'), name=field(block, 'name'), country='EG',
                             region=field(block, 'district'), tagline=field(block, 'tagline'),
                             description=field(block, 'intro'), lat=float(point[1]), lng=float(point[2]),
                             bestTime='Oct – Apr', dailyBudget=0, tags=[], image='', gradient='',
                             guideOnly=True))
write('egypt-destinations', destinations)
dest_ids = {'cairo': 'cairo', 'giza': 'giza', 'luxorEgypt': 'luxor', 'aswan': 'aswan',
            'alexandria': 'alexandria', 'sharmElSheikh': 'sharm-el-sheikh'}
places = []
for kind in ['sight', 'gem', 'eat']:
    for block in calls(egypt, kind):
        match = re.match(r"\s*(\w+),\s*'([^']+)',\s*'([^']+)',\s*([-\d.]+),\s*([-\d.]+)", block)
        if not match or match[1] not in dest_ids:
            continue
        dest = dest_ids[match[1]]
        cost = re.search(r'estimatedCost:\s*(\d+)', block)
        free = 'EntryType.free' in block
        cats = re.search(r'cats:\s*\[([^]]*)\]', block)
        text = cats[1] if cats else ''
        category = 'food' if kind == 'eat' else 'spiritual' if 'religious' in text else 'heritage' if 'historical' in text else 'nature' if any(x in text for x in ['beaches', 'wildlife', 'viewpoints', 'mountains']) else 'experience'
        places.append(dict(id=dest + '.' + match[2], destinationId=dest, name=match[3],
                           description=field(block, 'desc'), category=category,
                           lat=float(match[4]), lng=float(match[5]), image='', rating=0, hours=0,
                           cost=int(cost[1]) if cost else 0, guideOnly=not (cost or free),
                           tip=field(block, 'access', 'Confirm current opening hours, access and prices locally.')))
write('egypt-places', places)
source_dishes = []
for block in calls(egypt, 'LocalDish'):
    dish_id = field(block, 'id')
    if dish_id not in ['egypt-taameya', 'egypt-fattah', 'egypt-sayadeya']:
        continue
    source_dishes.append(dict(id=dish_id, name=field(block, 'name'), destinationId='cairo',
                             description=field(block, 'description'), veg='vegetarian: true' in block,
                             price=0, spice=0, where='Local Egyptian restaurants', image='', guideOnly=True))
write('egypt-dishes', source_dishes)

mapping = json.loads(media.read_text())
credits = {}
for block in calls(egypt, 'LocalDish'):
    photo = next(calls(block, 'RemotePhoto'), '')
    if photo:
        credits[field(block, 'id')] = dict(author=field(photo, 'author'), license=field(photo, 'license'), sourceUrl=field(photo, 'sourceUrl'))
for file in ['wiki_media.dart', 'egypt_media.dart']:
    text = (dart / 'mock' / file).read_text()
    for match in re.finditer(r"'([^']+)':\s*WikiEntry\(", text):
        block = next(calls(text[match.start():], 'RemotePhoto'), '')
        credits[match[1]] = dict(author=field(block, 'author'), license=field(block, 'license'), sourceUrl=field(block, 'sourceUrl'))
photos = {}
for collection in ['destinations', 'places', 'dishes']:
    manifest = json.loads((rows / ('travel-explorer-images-' + collection + '.json.json')).read_text())
    for entry in manifest:
        key = entry['id']
        photo_key = entry.get('destinationId', '') + '__' + key if collection == 'places' else key
        path = 'catalog_previews/' + collection + '/' + photo_key + '.jpg'
        if path not in mapping:
            continue
        image = entry.get('imageLarge', entry.get('image', ''))
        gallery = entry.get('gallery', [])
        credit = credits.get(key, {})
        if 'wikimedia.org' in image and gallery:
            matching = next((g for g in gallery if image in [g.get('full'), g.get('large')]), gallery[0])
            credit = dict(author=matching.get('author', ''), license=matching.get('license', ''), sourceUrl=matching.get('source', ''))
        elif 'unsplash.com' in image:
            credit = dict(author='Unsplash', license='Unsplash License', sourceUrl='https://unsplash.com/license')
        photos[key] = dict(pointer=mapping[path], **credit)
for path, pointer in mapping.items():
    if '/static/' in path or path.startswith('destination_previews/') or path.startswith('catalog_previews/dishes/'):
        key = pathlib.Path(path).stem
        if key not in photos:
            photos[key] = dict(pointer=pointer, **credits.get(key, {}))

review_path = out / 'image-review.json'
if review_path.exists():
    approved = json.loads(review_path.read_text())['approved']
    reviewed = {key: dict(image='') for key in photos}
    for key, path in approved.items():
        if path not in mapping:
            raise RuntimeError('Reviewed image is absent from mapping: ' + path)
        # Changed imagery must not inherit the credit of an unrelated previous image.
        original = photos.get(key, {})
        same_photo = original.get('pointer') == mapping[path]
        credit = {k: v for k, v in original.items() if k != 'pointer'} if same_photo else credits.get(pathlib.Path(path).stem, {})
        reviewed[key] = dict(pointer=mapping[path], **credit)
    photos = reviewed

lines = ['// Generated by scripts/import-skymate-catalog.py from uploaded source, visual review and CDN pointers.']
imports = {}
for pointer in sorted({v['pointer'] for v in photos.values() if 'pointer' in v}):
    if not pathlib.Path(pointer).exists():
        raise RuntimeError('Asset upload not complete: ' + pointer)
    name = 'photo' + str(len(imports))
    imports[pointer] = name
    lines.append('import ' + name + ' from "@/' + pointer.removeprefix('src/') + '";')
lines.append('export const CATALOG_IMAGES: Record<string, { image: string; author?: string; license?: string; sourceUrl?: string }> = {')
for key, value in sorted(photos.items()):
    pointer = value.pop('pointer', None)
    value.pop('image', None)
    fields = ', '.join(json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in value.items() if v)
    image = imports[pointer] + '.url' if pointer else '""'
    lines.append(json.dumps(key) + ': { image: ' + image + (', ' + fields if fields else '') + ' },')
lines.append('};')
pathlib.Path('src/lib/catalog-images.generated.ts').write_text('\n'.join(lines) + '\n')
write('provenance', {'sources': json.loads((rows / 'wikivoyage_catalog-sources.json.json').read_text()),
                     'entries': len(entries), 'countries': len(countries), 'bundledPhotos': len(photos)})
print('Converted', len(entries), 'open entries,', len(places), 'Egypt places and', len(photos), 'image mappings.')