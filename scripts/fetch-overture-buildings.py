"""Prepare a static Overture building overlay for the Small Hyderabad ORR.

Development dependencies: python -m pip install overturemaps shapely numpy
Run from the repository root: python scripts/fetch-overture-buildings.py
The release is pinned for reproducibility. Only the ORR area is queried.
"""

import argparse
from collections import Counter, defaultdict
import gzip
import json
from math import floor, isfinite
from pathlib import Path
import re
from tempfile import TemporaryDirectory

import numpy as np
from overturemaps.core import record_batch_reader
import orjson
import pyarrow.dataset as datasets
import pyarrow.parquet as parquet
import shapely
from shapely.geometry import Polygon


DEFAULT_RELEASE = '2026-11-18.0'
TILE_SIZE = 200
ROOT = Path(__file__).resolve().parents[1]
SOURCE_LINK = 'https://docs.overturemaps.org/guides/buildings/'
CONTRIBUTORS = 'https://docs.overturemaps.org/attribution/'
FIELDS = [
    'id', 'geometry', 'sources', 'class', 'subtype', 'height', 'num_floors', 'names',
    'facade_color', 'facade_material', 'roof_color', 'roof_material', 'roof_shape', 'is_underground',
]
ATTRIBUTES = {
    'facade_color': 'facadeColor', 'facade_material': 'facadeMaterial',
    'roof_color': 'roofColor', 'roof_material': 'roofMaterial', 'roof_shape': 'roofShape',
}


def to_world(coords):
    return np.column_stack(((coords[:, 0] - 78.465) * 10620, (17.405 - coords[:, 1]) * 11132))


def world_bbox(boundary):
    x0, z0, x1, z1 = boundary.bounds
    return (x0 / 10620 + 78.465, 17.405 - z1 / 11132, x1 / 10620 + 78.465, 17.405 - z0 / 11132)


def download(release, boundary, target, shards):
    # Cache the scoped extract so refinements don't repeat network reads.
    if target.exists():
        return
    bbox = world_bbox(boundary)
    if shards:
        dataset = datasets.dataset([str(shard) for shard in shards], format='parquet')
        west, south, east, north = bbox
        intersects = (
            (datasets.field(('bbox', 'xmin')) < east) & (datasets.field(('bbox', 'xmax')) > west)
            & (datasets.field(('bbox', 'ymin')) < north) & (datasets.field(('bbox', 'ymax')) > south)
        )
        query = dataset.scanner(
            columns=[name for name in FIELDS if name in dataset.schema.names], filter=intersects,
        ).to_reader()
    else:
        query = record_batch_reader('building', bbox=bbox, release=release, request_timeout=60)
    if query is None:
        raise RuntimeError('Overture building query failed')
    columns = [name for name in FIELDS if name in query.schema.names]
    temp = target.with_suffix('.partial.parquet')
    count = 0
    writer = None
    try:
        for batch in query:
            scoped = batch.select(columns)
            if writer is None:
                writer = parquet.ParquetWriter(temp, scoped.schema, compression='zstd')
            writer.write_batch(scoped)
            count += scoped.num_rows
    finally:
        if writer is not None:
            writer.close()
    if count == 0:
        raise RuntimeError('Overture returned zero buildings for the requested extent')
    temp.replace(target)
    print(f'Downloaded {count:,} building records in the ORR bounding box.', flush=True)


def rings(geom):
    if geom.geom_type == 'Polygon':
        yield geom
    elif geom.geom_type in ('MultiPolygon', 'GeometryCollection'):
        for piece in geom.geoms:
            yield from rings(piece)


def points(ring):
    return [[round(x, 2), round(z, 2)] for x, z in ring.coords]


def numeric(value):
    return isinstance(value, (float, int)) and not isinstance(value, bool) and isfinite(value) and value > 0


def pack(release, boundary, extract, output):
    counts = Counter()
    source_counts = Counter()
    sources = []
    source_index = {}
    files = defaultdict(list)
    pending = 0
    print('Projecting, cleaning and clipping building footprints…', flush=True)

    with TemporaryDirectory(dir=extract.parent, prefix='buildings-') as work:
        temp = Path(work)

        def flush_spool():
            for key, records in files.items():
                with (temp / f'{key}.jsonl').open('ab') as stream:
                    stream.write(b'\n'.join(records) + b'\n')
            files.clear()

        shapely.prepare(boundary)
        for batch in parquet.ParquetFile(extract).iter_batches(batch_size=8192):
            by_name = {name: batch.column(name).to_pylist() for name in batch.schema.names}
            projected = shapely.transform(shapely.from_wkb(by_name['geometry'], on_invalid='ignore'), to_world)
            good = (~shapely.is_missing(projected)) & (~shapely.is_empty(projected))
            interior = shapely.intersects(boundary, projected)
            for index in np.flatnonzero(good & interior):
                row = {name: values[index] for name, values in by_name.items() if name != 'geometry'}
                if row.get('is_underground'):
                    continue
                geometry = projected[index]
                if not geometry.is_valid:
                    geometry = shapely.make_valid(geometry)
                if not boundary.covers(geometry):
                    geometry = geometry.intersection(boundary)
                for geom in rings(geometry):
                    if geom.area < .045:
                        continue
                    geom = geom.simplify(.075, preserve_topology=True)
                    if geom.is_empty:
                        continue
                    source_items = row.get('sources') or []
                    source = next((item['dataset'] for item in source_items if item and item.get('dataset')), 'Unspecified Overture source')
                    if source not in source_index:
                        source_index[source] = len(sources)
                        sources.append(source)
                    building = {
                        'id': row['id'], 's': source_index[source], 'p': points(geom.exterior),
                        'h': round(row['height'] / 10, 3) if numeric(row.get('height')) else 0,
                        'k': row.get('class') or row.get('subtype') or 'yes',
                    }
                    holes = [points(hole) for hole in geom.interiors if Polygon(hole).area > .15]
                    if holes:
                        building['holes'] = holes
                    floors = row.get('num_floors')
                    if numeric(floors):
                        building['levels'] = floors
                        counts['withLevels'] += 1
                    name = (row.get('names') or {}).get('primary')
                    if name:
                        building['n'] = name
                    for external, local in ATTRIBUTES.items():
                        if row.get(external):
                            building[local] = row[external]
                            counts[f'with{local[0].upper()}{local[1:]}'] += 1
                    center = geom.representative_point()
                    key = f'{floor(center.x / TILE_SIZE)}_{floor(center.y / TILE_SIZE)}'
                    files[key].append(orjson.dumps(building))
                    pending += 1
                    counts['footprints'] += 1
                    if building['h']:
                        counts['withHeight'] += 1
                    source_counts[source] += 1
            if pending >= 32768:
                flush_spool()
                pending = 0
        flush_spool()
        if not counts['footprints']:
            raise RuntimeError('Building extract had no valid footprints within the ORR')

        tiles = []
        for source in sorted(temp.glob('*.jsonl')):
            key = source.stem
            tiles.append(key)
            with (temp / f'{key}.json.gz').open('wb') as destination, gzip.GzipFile(filename='', fileobj=destination, mode='wb', compresslevel=6, mtime=0) as packed:
                packed.write(b'{"buildings":[')
                with source.open('rb') as rows:
                    for index, record in enumerate(rows):
                        if index:
                            packed.write(b',')
                        packed.write(record.rstrip(b'\n'))
                packed.write(b']}')
        manifest = {
            'release': release, 'tileSize': TILE_SIZE, 'tileFormat': 'gzip', 'tiles': tiles,
            'footprints': counts['footprints'], 'withHeight': counts['withHeight'],
            'withLevels': counts['withLevels'],
            'withFacadeColor': counts['withFacadeColor'], 'withFacadeMaterial': counts['withFacadeMaterial'],
            'withRoofColor': counts['withRoofColor'], 'withRoofMaterial': counts['withRoofMaterial'],
            'withRoofShape': counts['withRoofShape'], 'sources': sources, 'sourceCounts': dict(source_counts),
            'source': 'Overture Maps Foundation Buildings', 'sourceUrl': SOURCE_LINK,
            'license': 'ODbL-1.0', 'attributionUrl': CONTRIBUTORS,
            'notes': 'Release date denotes dataset publication, not individual imagery capture. Missing source heights are 0. Roofprints are geometry, not facade photography.',
        }
        # Publish the manifest only after all tiles are ready.
        output.mkdir(parents=True, exist_ok=True)
        for tile in temp.glob('*.json.gz'):
            tile.replace(output / tile.name)
        (temp / 'manifest.json').write_bytes(orjson.dumps(manifest, option=orjson.OPT_INDENT_2) + b'\n')
        (temp / 'manifest.json').replace(output / 'manifest.json')
        print(orjson.dumps({**counts, 'tiles': len(tiles), 'sourceCounts': dict(source_counts)}).decode(), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--release', default=DEFAULT_RELEASE)
    parser.add_argument('--parquet', type=Path, action='append', default=[], help='Optional local GeoParquet shard for this release, selected from Overture STAC.')
    args = parser.parse_args()
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}\.\d+', args.release):
        parser.error('expected a release ID such as 2026-11-18.0')
    data = ROOT / 'public' / 'data'
    boundary = Polygon(json.loads((data / 'region.json').read_text(encoding='utf-8'))['boundary'])
    cache = ROOT / '.cache' / 'overture'
    cache.mkdir(parents=True, exist_ok=True)
    scoped = cache / f'{args.release}-buildings.parquet'
    download(args.release, boundary, scoped, args.parquet)
    pack(args.release, boundary, scoped, data / 'buildings')


if __name__ == '__main__':
    main()
