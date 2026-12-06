"""Bake an illustrated terrain wash from equal-weight Sentinel-2 monthly composites.

Run from the repository root with Python, numpy, Pillow and rasterio installed.
"""

import argparse
import calendar
import gzip
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import numpy as np
from PIL import Image, ImageFilter
import rasterio
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import Affine, from_bounds
from rasterio.vrt import WarpedVRT


SIZE = 512
BANDS = ('red', 'green', 'blue', 'nir')
SEARCH = 'https://earth-search.aws.element84.com/v1/search'


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def find_scenes(year, month, bounds, cache):
    path = cache / f'{year}-{month:02}.json'
    if not path.exists():
        last_day = calendar.monthrange(year, month)[1]
        query = urlencode({
            'collections': 'sentinel-2-l2a',
            'bbox': ','.join(map(str, bounds)),
            'datetime': f'{year}-{month:02}-01T00:00:00Z/{year}-{month:02}-{last_day}T23:59:59Z',
            'limit': 100,
        })
        request = Request(f'{SEARCH}?{query}', headers={'User-Agent': 'SmallHyderabadTerrain/1.0'})
        with urlopen(request, timeout=45) as response:
            path.write_bytes(response.read())
    scenes = [scene for scene in read_json(path)['features']
              if scene['bbox'][0] < bounds[2] and scene['bbox'][2] > bounds[0]
              and scene['bbox'][1] < bounds[3] and scene['bbox'][3] > bounds[1]
              and all(scene['assets'].get(band, {}).get('href', '').endswith('.tif') for band in (*BANDS, 'scl'))]
    return sorted(scenes, key=lambda scene: scene['properties']['eo:cloud_cover'])


def read_band(scene, band, target, resampling):
    asset = scene['assets'][band]
    # Use the cloud-optimized overview closest to the roughly 100 m output cells.
    overview = 1 if band == 'scl' else 2
    with rasterio.open(asset['href'], OVERVIEW_LEVEL=overview) as source, \
            WarpedVRT(source, **target, resampling=resampling) as vrt:
        pixels = vrt.read(1)
    if band == 'scl':
        return pixels
    return pixels.astype('float32') * asset['raster:bands'][0]['scale']


def calibrate(scene, bands, clear_water):
    if scene['properties'].get('earthsearch:boa_offset_applied'):
        return bands
    offsets = np.array([scene['assets'][band]['raster:bands'][0].get('offset', 0)
                        for band in BANDS], dtype='float32')
    # Some Earth Search v1 COGs already include the correction despite their metadata.
    # A second subtraction makes dark water strongly negative over large areas.
    if clear_water.sum() >= 25:
        water = bands[:3, clear_water] + offsets[:3, None]
        if np.quantile(water, .1) < -.025:
            return bands
    return bands + offsets[:, None, None]


def monthly_composite(year, month, bounds, target, cache):
    path = cache / f'{year}-{month:02}-{SIZE}-reflectance.npz'
    if path.exists():
        with np.load(path) as data:
            return data['bands'], data['count'], data['water'], data['scenes'].tolist()

    summed = np.zeros((4, SIZE, SIZE), dtype='float32')
    count = np.zeros((SIZE, SIZE), dtype='uint8')
    water = np.zeros_like(count)
    selected = []
    dates = set()
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT='35',
                      GDAL_HTTP_MAX_RETRY='2', GDAL_HTTP_RETRY_DELAY='1',
                      CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', CPL_VSIL_CURL_CHUNK_SIZE='524288'):
        candidates = []
        for scene in find_scenes(year, month, bounds, cache)[:10]:
            scl = read_band(scene, 'scl', target, Resampling.nearest)
            clear = np.isin(scl, [4, 5, 6])
            candidates.append((int(clear.sum()), scene, clear, scl == 6))
            if sum(total > SIZE * SIZE * .98 for total, *_ in candidates) >= 3:
                break

        for _, scene, clear, is_water in sorted(candidates, key=lambda item: -item[0]):
            date = scene['properties']['datetime'][:10]
            if date in dates:
                # Keep the same acquisition from filling gaps in the adjacent tile.
                clear = clear & (count == 0)
            if clear.sum() < SIZE * SIZE * .008:
                continue
            raw = np.stack([read_band(scene, band, target, Resampling.nearest) for band in BANDS])
            bands = calibrate(scene, raw, clear & is_water)
            count[clear] += 1
            water[clear & is_water] += 1
            summed[:, clear] += bands[:, clear]
            selected.append(scene['id'])
            dates.add(date)
            if (len(dates) >= 2 and np.mean(count > 0) >= .995) or len(selected) >= 5:
                break

    average = summed / np.maximum(count, 1)
    water_fraction = water / np.maximum(count, 1)
    if not selected:
        raise RuntimeError(f'No cloud-free Sentinel-2 COG data for {year}-{month:02}')
    np.savez_compressed(path, bands=average, count=count, water=water_fraction, scenes=selected)
    print(f'{year}-{month:02}: {len(selected)} scenes, {np.mean(count > 0):.1%} clear', flush=True)
    return average, count, water_fraction, selected


def water_mask(features, transform):
    polygons = []
    for feature in features:
        if feature.get('line') or len(feature['p']) < 3:
            continue
        polygon = {'type': 'Polygon', 'coordinates': [feature['p'], *feature.get('holes', [])]}
        polygons.append((polygon, 1))
    return rasterize(polygons, out_shape=(SIZE, SIZE), transform=transform, dtype='uint8').astype(bool)


def paint(bands, months, water, mapped_water, adjacent_east=False):
    red, green, blue, nir = bands
    luma = .213 * red + .715 * green + .072 * blue
    ndvi = (nir - red) / np.maximum(nir + red, .04)
    canopy = np.clip((ndvi - .20) / .40, 0, 1)
    canopy = canopy**2 * (3 - 2 * canopy)
    # Grade measured reflectance into muted pavement and soil tones, with a continuous
    # change into green as the annual vegetation signal increases.
    value = np.clip(.73 + (luma - .14) * .78, .55, .83)
    chroma = np.stack([red - luma, green - luma, blue - luma]) * .64
    leaf_tint = np.array([-.255, -.10, -.24])[:, None, None]
    rgb = value + chroma + canopy * leaf_tint
    land = Image.fromarray(np.uint8(~(mapped_water | (water >= .5))) * 255)
    shore = np.asarray(land.filter(ImageFilter.GaussianBlur(1.1)), dtype='float32') / 255
    distance = np.minimum(np.arange(SIZE), np.arange(SIZE)[::-1])
    east_west = np.arange(SIZE) if adjacent_east else distance
    edge = np.clip(np.minimum(distance[:, None], east_west[None, :]) / 7, 0, 1)
    alpha = .59 * np.clip(months / 8, 0, 1) * shore * edge**2 * (3 - 2 * edge)
    rgba = np.moveaxis(np.concatenate((rgb, alpha[None])), 0, -1)
    return Image.fromarray(np.rint(np.clip(rgba, 0, 1) * 255).astype('uint8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--year', type=int, required=True)
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--western', action='store_true', help='Bake the IIT Hyderabad extension instead of the mainland.')
    parser.add_argument('--output', type=Path)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    western = Path('public/data/extensions/iit-hyderabad')
    terrain = read_json((western if args.western else Path('public/data')) / 'terrain.json')
    output = args.output or (western / 'terrain-annual.webp' if args.western else Path('src/orr-annual-paint.webp'))
    west, east = terrain['xMin'], terrain['xMax']
    north, south = terrain['zMin'], terrain['zMax']
    bounds = (78.465 + west / 10620, 17.405 - south / 11132,
              78.465 + east / 10620, 17.405 - north / 11132)
    target = {
        'crs': 'EPSG:4326', 'width': SIZE, 'height': SIZE,
        'transform': from_bounds(*bounds, SIZE, SIZE),
    }

    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(monthly_composite, args.year, month, bounds, target, args.cache)
                   for month in range(1, 13)]
        results = [future.result() for future in futures]
    valid_months = sum(count > 0 for _, count, _, _ in results)
    annual = sum(bands for bands, *_ in results) / np.maximum(valid_months, 1)
    annual_water = sum(water for _, _, water, _ in results) / np.maximum(valid_months, 1)
    water = read_json(Path('public/data/region.json'))['water']
    if args.western:
        water += json.loads(gzip.decompress((western / 'manifest.json.gz').read_bytes()))['water']
    local_transform = Affine((east - west) / SIZE, 0, west, 0, (south - north) / SIZE, north)
    paint(annual, valid_months, annual_water, water_mask(water, local_transform), args.western).save(
        output, format='WEBP', quality=84, method=6)

    lakes = {}
    for name in ('Hussain Sagar', 'Durgam Cheruvu', 'Ameenpur Lake', 'Fox Sagar', 'Mir Alam Tank'):
        features = [feature for feature in water if feature.get('n') == name and not feature.get('line')]
        if not features:
            continue
        inside = water_mask(features, local_transform) & (annual_water >= .7) & (valid_months >= 8)
        if np.any(inside):
            lakes[name] = {
                'pixels': int(inside.sum()),
                'medianRgb': np.median(annual[:3, inside], axis=1).round(4).tolist(),
            }
    stats = {
        'year': args.year,
        'resolution': SIZE,
        'bounds': bounds,
        'pixelsByValidMonths': np.bincount(valid_months.ravel(), minlength=13).tolist(),
        'months': [{'clearFraction': round(float(np.mean(count > 0)), 4), 'scenes': scenes}
                   for _, count, _, scenes in results],
        'lakeReflectance': lakes,
    }
    (args.cache / f'{args.year}-report.json').write_text(json.dumps(stats, indent=2) + '\n', encoding='utf-8')
    print(stats['pixelsByValidMonths'], lakes, flush=True)


if __name__ == '__main__':
    main()
