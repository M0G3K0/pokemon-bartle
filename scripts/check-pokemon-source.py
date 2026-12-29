"""Reconstruct and verify the approved dataset from the pinned PokéAPI checkout."""
import csv
import json
import subprocess
import sys
from pathlib import Path

checkout = Path(sys.argv[1])
commit = subprocess.check_output(['git', '-C', str(checkout), 'rev-parse', 'HEAD'], text=True).strip()
if commit != 'acf7a9d3a061c6865648e8dc6ce970ae664962fc':
    raise SystemExit(f'Unexpected PokéAPI commit: {commit}')
source = checkout / 'data' / 'v2' / 'csv'
candidate = Path(__file__).resolve().parents[1] / 'src/app/features/pokemon-guess/pokemon-candidate.json'


def rows(name):
    with (source / (name + '.csv')).open(encoding='utf-8', newline='') as handle:
        return list(csv.DictReader(handle))


def indexed(name, key='id'):
    return {int(row[key]): row for row in rows(name)}


species = indexed('pokemon_species')
pokemon = indexed('pokemon')
forms = indexed('pokemon_forms')
versions = indexed('version_groups')
stats = rows('pokemon_stats')
types = rows('pokemon_types')
form_types = rows('pokemon_form_types')
type_names = indexed('types')
records = json.loads(candidate.read_text(encoding='utf-8')) if candidate.exists() else []
if not records and '--write' not in sys.argv:
    raise SystemExit('Candidate missing: use --write to regenerate it')
problems = []
for item in records:
    form = forms[item['id']]
    mon = pokemon[int(form['pokemon_id'])]
    spec = species[int(mon['species_id'])]
    base = int(spec['id'])
    stage = 1
    while spec['evolves_from_species_id']:
        spec = species[int(spec['evolves_from_species_id'])]
        stage += 1
    stat_rows = sorted((r for r in stats if int(r['pokemon_id']) == int(mon['id']) and int(r['stat_id']) <= 6), key=lambda r: int(r['stat_id']))
    type_rows = [r for r in form_types if int(r['pokemon_form_id']) == item['id']]
    if not type_rows:
        type_rows = [r for r in types if int(r['pokemon_id']) == int(mon['id'])]
    type_rows.sort(key=lambda r: int(r['slot']))
    generation = int(species[base]['generation_id']) if mon['is_default'] == '1' and form['is_default'] == '1' else int(versions[int(form['introduced_in_version_group_id'])]['generation_id'])
    expected = {
        'pokemonId': int(mon['id']), 'speciesId': base,
        'slug': form['identifier'],
        'generation': generation, 'stage': stage,
        'types': [type_names[int(r['type_id'])]['identifier'] for r in type_rows],
        'stats': [int(r['base_stat']) for r in stat_rows],
        'battleOnly': form['is_battle_only'] == '1',
    }
    for field, value in expected.items():
        if item[field] != value:
            problems.append((item['id'], item['name'], field, item[field], value))
if problems:
    for problem in problems:
        print(problem)
    raise SystemExit(f'{len(problems)} mismatches')
if records:
    print(f'{len(records)} records match source fields')

# Compare membership after applying the documented form rules independently.
seen = set()
selected = []
ordered_forms = sorted(forms.values(), key=lambda f: (
    int(pokemon[int(f['pokemon_id'])]['species_id']),
    -int(pokemon[int(f['pokemon_id'])]['is_default']),
    -int(f['is_default']), int(f['id'])))
for form in ordered_forms:
    if form['is_mega'] == '1':
        continue
    mon = pokemon[int(form['pokemon_id'])]
    type_rows = [r for r in form_types if r['pokemon_form_id'] == form['id']]
    if not type_rows:
        type_rows = [r for r in types if r['pokemon_id'] == mon['id']]
    type_rows.sort(key=lambda r: int(r['slot']))
    type_ids = tuple(int(r['type_id']) for r in type_rows)
    if not type_ids or any(t < 1 or t > 18 for t in type_ids):
        continue
    stat_rows = sorted((r for r in stats if r['pokemon_id'] == mon['id'] and int(r['stat_id']) <= 6), key=lambda r: int(r['stat_id']))
    key = (mon['species_id'], type_ids, tuple(int(r['base_stat']) for r in stat_rows))
    if key not in seen:
        seen.add(key)
        selected.append(int(form['id']))
approved = {item['id'] for item in records}
missing = sorted(set(selected) - approved)
extra = sorted(approved - set(selected))
if records and (missing or extra):
    print('Selection differences:', 'missing', missing, 'extra', extra)
    raise SystemExit(1)
if records:
    print(f'{len(selected)} selected forms match approved IDs')

def japanese_names(table, key, field):
    names = {}
    for row in rows(table):
        language = int(row['local_language_id'])
        if language in (1, 11) and row[field] and (language == 11 or int(row[key]) not in names):
            names[int(row[key])] = row[field]
    return names


species_names = japanese_names('pokemon_species_names', 'pokemon_species_id', 'name')
form_names = japanese_names('pokemon_form_names', 'pokemon_form_id', 'form_name')
overrides = json.loads(Path(__file__).with_name('pokemon-name-overrides.json').read_text(encoding='utf-8'))
generated = []
for form_id in selected:
    form = forms[form_id]
    mon = pokemon[int(form['pokemon_id'])]
    species_id = int(mon['species_id'])
    spec = species[species_id]
    stage = 1
    while spec['evolves_from_species_id']:
        spec = species[int(spec['evolves_from_species_id'])]
        stage += 1
    default = mon['is_default'] == '1' and form['is_default'] == '1'
    generation = int(species[species_id]['generation_id']) if default else int(versions[int(form['introduced_in_version_group_id'])]['generation_id'])
    base_name = species_names[species_id]
    name = base_name if default else base_name + '（' + form_names.get(form_id, '') + '）'
    name = overrides.get(str(form_id), name)
    stat_rows = sorted((r for r in stats if r['pokemon_id'] == mon['id'] and int(r['stat_id']) <= 6), key=lambda r: int(r['stat_id']))
    values = [int(r['base_stat']) for r in stat_rows]
    type_rows = [r for r in form_types if r['pokemon_form_id'] == form['id']]
    if not type_rows:
        type_rows = [r for r in types if r['pokemon_id'] == mon['id']]
    type_rows.sort(key=lambda r: int(r['slot']))
    generated.append({
        'id': form_id, 'pokemonId': int(mon['id']), 'speciesId': species_id,
        'slug': form['identifier'], 'name': name, 'baseName': base_name,
        'generation': generation,
        'types': [type_names[int(r['type_id'])]['identifier'] for r in type_rows],
        'stats': values, 'bst': sum(values), 'stage': stage,
        'battleOnly': form['is_battle_only'] == '1',
    })
if records and generated != records:
    for index, (actual, approved_item) in enumerate(zip(generated, records)):
        if actual != approved_item:
            print('First generated difference at', index, repr(actual), repr(approved_item))
            break
    raise SystemExit('Generated records do not match approved candidate')
if records:
    print(f'{len(generated)} complete generated records match approved candidate')
if '--write' in sys.argv:
    destination = Path(sys.argv[sys.argv.index('--output') + 1]) if '--output' in sys.argv else candidate
    destination.write_text('[\n' + ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in generated) + '\n]\n', encoding='utf-8')
