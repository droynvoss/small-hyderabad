"""Prepare Hyderabad's local elevation grid and Sentinel-2 true-colour basemap.

Install numpy, rasterio and pillow, then run from the project root:
    python scripts/prepare-earth.py --dem path/to/Copernicus-DEM.tif
    python scripts/prepare-earth.py --dem path/to/Copernicus-DEM.tif \
        --tci path/to/Sentinel-TCI.tif --satellite-date 2026-11-13 \
        --scene-id S2C_T44QKE_20261113T051744_L2A
"""

import argparse
import gzip
import json
from pathlib import Path

import numpy as np
import rasterio as rio
from PIL import Image
from rasterio.transform import from_bounds
from rasterio.warp import Resampling, reproject


X_MIN, X_MAX, Z_MIN, Z_MAX = -2640, 2640, -2520, 2520
LON_ORIGIN, LAT_ORIGIN = 78.465, 17.405
LON_SCALE, LAT_SCALE = 10620, 11132
WEST = LON_ORIGIN + X_MIN / LON_SCALE
EAST = LON_ORIGIN + X_MAX / LON_SCALE
SOUTH = LAT_ORIGIN - Z_MAX / LAT_SCALE
NORTH = LAT_ORIGIN - Z_MIN / LAT_SCALE
DEM_SIZE = 1025
SATELLITE_WIDTH = 4096
SATELLITE_HEIGHT = round(SATELLITE_WIDTH * (Z_MAX - Z_MIN) / (X_MAX - X_MIN))
DEM_OFFSET_METRES = 300
DEM_UNIT_METRES = 0.1
DEM_NAME = 'terrain-elevation.delta.gz'
SATELLITE_NAME = 'terrain-satellite.webp'
DEM_CREDIT = (
    'produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus '
    'Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European '
    'Union and ESA; all rights reserved'
)


def remap(raster, band, destination, transform, method, fill=0):
    """Reproject one source band into the common north-up WGS84 grid."""
    reproject(
        source=rio.band(raster, band),
        destination=destination,
        src_nodata=raster.nodata,
        dst_transform=transform,
        dst_crs='EPSG:4326',
        dst_nodata=fill,
        resampling=method,
        num_threads=4,
    )


def write_dem(path, destination):
    # DEM samples are mesh vertices, including precisely the stated bounds.
    # Rasterio uses pixel centres, so expand the extent half a sample.
    padding_x = (EAST - WEST) / (2 * (DEM_SIZE - 1))
    padding_y = (NORTH - SOUTH) / (2 * (DEM_SIZE - 1))
    transform = from_bounds(
        WEST - padding_x, SOUTH - padding_y,
        EAST + padding_x, NORTH + padding_y, DEM_SIZE, DEM_SIZE,
    )
    elevation = np.empty((DEM_SIZE, DEM_SIZE), dtype='float32')
    with rio.open(path) as raster:
        remap(raster, 1, elevation, transform, Resampling.bilinear, np.nan)
    if not np.isfinite(elevation).all():
        raise ValueError('The DEM does not cover every requested point.')
    quantized = np.rint((elevation - DEM_OFFSET_METRES) / DEM_UNIT_METRES)
    if quantized.min() < 0 or quantized.max() > 65535:
        raise ValueError('DEM is outside the elevation encoding range.')
    samples = quantized.astype('int32')
    padded = np.pad(samples, ((1, 0), (1, 0)))
    delta = samples - padded[1:, :-1] - padded[:-1, 1:] + padded[:-1, :-1]
    delta = ((delta + 32768) & 65535) - 32768
    zigzag = (delta << 1) ^ (delta >> 31)
    packed = (zigzag & 255).astype('uint8').tobytes() + (zigzag >> 8).astype('uint8').tobytes()
    (destination / DEM_NAME).write_bytes(gzip.compress(packed, mtime=0))
    return float(elevation.min()), float(elevation.max())


def write_satellite(paths, destination):
    transform = from_bounds(WEST, SOUTH, EAST, NORTH, SATELLITE_WIDTH, SATELLITE_HEIGHT)
    rgb = np.zeros((3, SATELLITE_HEIGHT, SATELLITE_WIDTH), dtype='uint8')
    # Use overlapping same-date swaths where a tile has nodata near a seam.
    for path in paths:
        with rio.open(path) as raster:
            if raster.count < 3:
                raise ValueError(f'{path} is not a true-colour raster.')
            patch = np.empty_like(rgb)
            for band in range(3):
                remap(raster, band + 1, patch[band], transform, Resampling.bilinear)
        valid = patch.any(axis=0) & ~rgb.any(axis=0)
        rgb[:, valid] = patch[:, valid]
    # Sentinel's rendered TCI declares 0 nodata in every channel. Fully
    # black samples also occur in valid deep shadows and dark water. Reject
    # a substantial gap while preserving these genuine dark samples.
    black_fraction = float((~rgb.any(axis=0)).mean())
    if black_fraction > 0.0025:
        raise ValueError(f'Satellite raster has {100 * black_fraction:.3f}% black pixels; check scene coverage.')
    print(f'True-colour raster black-pixel fraction: {100 * black_fraction:.4f}%')
    image = Image.fromarray(np.moveaxis(rgb, 0, 2))
    image.save(destination / SATELLITE_NAME, 'WEBP', quality=88, method=6)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dem', type=Path, required=True)
    parser.add_argument('--tci', type=Path, action='append', default=[])
    parser.add_argument('--satellite-date')
    parser.add_argument('--scene-id', action='append', default=[])
    parser.add_argument('--out', type=Path, default=Path('public/data'))
    args = parser.parse_args()
    if args.tci and (not args.satellite_date or len(args.tci) != len(args.scene_id)):
        parser.error('Each --tci needs a corresponding --scene-id and a shared --satellite-date.')
    args.out.mkdir(parents=True, exist_ok=True)
    min_elevation, max_elevation = write_dem(args.dem, args.out)
    metadata = {
        'width': DEM_SIZE,
        'height': DEM_SIZE,
        'xMin': X_MIN,
        'xMax': X_MAX,
        'zMin': Z_MIN,
        'zMax': Z_MAX,
        'elevationOffsetMeters': DEM_OFFSET_METRES,
        'elevationUnitMeters': DEM_UNIT_METRES,
        'minElevationMeters': round(min_elevation, 1),
        'maxElevationMeters': round(max_elevation, 1),
        'demUrl': DEM_NAME,
        'demEncoding': 'delta-gzip',
        'demSource': 'Copernicus GLO-30 / WorldDEM-30',
        'demAttribution': DEM_CREDIT,
        'demAcquisitionPeriod': '2011–2015',
        'demNativeResolutionMeters': 30,
    }
    if args.tci:
        write_satellite(args.tci, args.out)
        metadata.update({
            'satelliteUrl': SATELLITE_NAME,
            'satelliteSource': 'Copernicus Sentinel-2 L2A via Element 84 Earth Search',
            'satelliteAttribution': (
                f'Contains modified Copernicus Sentinel data {args.satellite_date[:4]}.'
            ),
            'satelliteDate': args.satellite_date,
            'satelliteSceneIds': args.scene_id,
            'satelliteNativeResolutionMeters': 10,
        })
    (args.out / 'terrain.json').write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False) + '\n', encoding='utf-8',
    )
    print(f"Hyd clipping grid {DEM_SIZE} × {DEM_SIZE}: {min_elevation:.1f}–{max_elevation:.1f} m")


if __name__ == '__main__':
    main()
