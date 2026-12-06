"""Import an HMRL schedule into the map's on-track trip representation."""

import argparse
import csv
import io
import json
from collections import defaultdict
from datetime import datetime
from hashlib import sha256
from math import hypot
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://metroroute.net/d/hyderabad.f8fd509643.json'
SOURCE_SHA256 = 'f8fd5096433d054029880ba78818d88dda5b1d35652d2f913393ac2a5f6ba173'
WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']


def mapped_paths():
    transit = json.loads((ROOT / 'public/data/transit.json').read_text(encoding='utf-8'))
    return {route['id']: route['p'] for route in transit['routes'] if route['kind'] == 'metro'}


def table(archive, name):
    if name not in archive.namelist():
        return []
    with io.TextIOWrapper(archive.open(name), encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def seconds(timestamp):
    hours, minutes, secs = map(int, timestamp.split(':'))
    return hours * 3600 + minutes * 60 + secs


def distances(points, stops):
    projected = {
        key: ((float(stop['stop_lon']) - 78.465) * 10620, (17.405 - float(stop['stop_lat'])) * 11132)
        for key, stop in stops.items()
    }
    segments = []
    length = 0
    for (x, z), (end_x, end_z) in zip(points, points[1:]):
        dx, dz = end_x - x, end_z - z
        segment_length = hypot(dx, dz)
        if segment_length > 0.001:
            segments.append((x, z, dx, dz, segment_length, length))
            length += segment_length

    def snap(stop):
        px, pz = stop
        best = (float('inf'), 0)
        for x, z, dx, dz, segment_length, cumulative in segments:
            fraction = min(1, max(0, ((px - x) * dx + (pz - z) * dz) / segment_length ** 2))
            error = (px - x - fraction * dx) ** 2 + (pz - z - fraction * dz) ** 2
            best = min(best, (error, cumulative + fraction * segment_length))
        if best[0] > 18 ** 2:
            raise ValueError(f'Station is too far from the mapped route: {stop}')
        return round(best[1], 2)

    return {key: snap(point) for key, point in projected.items()}


def convert(archive):
    paths = mapped_paths()
    stops = {stop['stop_id']: stop for stop in table(archive, 'stops.txt')}
    trips = table(archive, 'trips.txt')
    stop_times = defaultdict(list)
    for stop in table(archive, 'stop_times.txt'):
        stop_times[stop['trip_id']].append(stop)
    route_stop_ids = defaultdict(set)
    for trip in trips:
        route_stop_ids['metro-' + trip['route_id'].lower()].update(
            row['stop_id'] for row in stop_times[trip['trip_id']]
        )
    route_distances = {
        route: distances(paths[route], {key: stops[key] for key in ids}) for route, ids in route_stop_ids.items()
    }

    metadata = table(archive, 'feed_info.txt')[0]
    services = {
        row['service_id']: {'start': row['start_date'], 'end': row['end_date'], 'days': [int(row[day]) for day in WEEK]}
        for row in table(archive, 'calendar.txt')
    }
    for row in table(archive, 'calendar_dates.txt'):
        service = services.setdefault(row['service_id'], {'start': '', 'end': '', 'days': [0] * 7})
        service.setdefault('added' if row['exception_type'] == '1' else 'removed', []).append(row['date'])

    directions = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
    for trip in trips:
        route = 'metro-' + trip['route_id'].lower()
        stops = sorted(stop_times[trip['trip_id']], key=lambda row: int(row['stop_sequence']))
        start = seconds(stops[0]['departure_time'])
        rows = [[max(0, seconds(row['arrival_time']) - start), seconds(row['departure_time']) - start,
                 route_distances[route][row['stop_id']]] for row in stops]
        direction = 1 if rows[-1][2] > rows[0][2] else -1
        if any((second[2] - first[2]) * direction < -0.1 for first, second in zip(rows, rows[1:])):
            raise ValueError(f'Train reverses unexpectedly within trip {trip["trip_id"]}')
        directions[route][direction][trip['service_id']].append({'start': start, 'stops': rows})

    routes = {}
    for route, route_dirs in sorted(directions.items()):
        routes[route] = []
        for direction, by_service in sorted(route_dirs.items()):
            for group in by_service.values():
                group.sort(key=lambda trip: trip['start'])
            routes[route].append({'direction': direction, 'byService': by_service})

    return {
        'meta': {'source': 'Contains data provided by Hyderabad Metro Rail Ltd.',
                 'published': datetime.strptime(metadata['feed_start_date'], '%Y%m%d').date().isoformat(),
                 'validFrom': metadata['feed_start_date'], 'validTo': metadata['feed_end_date']},
        'services': services, 'routes': routes,
    }


def convert_network(network):
    """Convert the public MetroRoute mirror of the July 2026 HMRL schedule."""
    if network['city'] != 'hyderabad' or network['feed']['feed_publisher_name'] != 'Open Data Telangana':
        raise ValueError('The network file is not the Hyderabad Metro Rail schedule')
    paths = mapped_paths()
    stations = {key: {'stop_lat': stop['lat'], 'stop_lon': stop['lon']} for key, stop in network['stations'].items()}
    patterns = network['patterns']
    route_stops = defaultdict(set)
    for pattern in patterns:
        route_stops['metro-'+pattern['line'].lower()].update(pattern['stations'])
    snapped = {route: distances(paths[route], {key:stations[key] for key in ids}) for route, ids in route_stops.items()}
    if 'PRG' in snapped.get('metro-green', {}):
        # The mirror combines the two interchange stops. Retain the surveyed
        # JBS platform on Green and the separate Parade Grounds platform on Blue.
        transit = json.loads((ROOT / 'public/data/transit.json').read_text(encoding='utf-8'))
        green = next(route for route in transit['routes'] if route['id'] == 'metro-green')
        snapped['metro-green']['PRG'] = next(stop['at'] for stop in green['stops'] if stop['id'] == 'metro-jbs')
    services = {key: {'start': service['start'], 'end': service['end'],
                      'days': [int(day[:3] in service['days']) for day in WEEK]}
                for key,service in network['services'].items()}
    for key, date, kind in network['exceptions']:
        services[key].setdefault('added' if kind == 1 else 'removed', []).append(date)
    directions = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
    for service, trips in network['trips'].items():
        for index, start in trips:
            pattern = patterns[index]
            route = 'metro-'+pattern['line'].lower()
            rows = [[arrival, departure, snapped[route][key]] for key,arrival,departure
                    in zip(pattern['stations'], pattern['arr'], pattern['dep'], strict=True)]
            direction = 1 if rows[-1][2] > rows[0][2] else -1
            if any((second[2]-first[2])*direction < -.1 for first,second in zip(rows,rows[1:])):
                raise ValueError(f'Train reverses unexpectedly within the mirrored pattern {index}')
            directions[route][direction][service].append({'start':start,'stops':rows})

    routes = {route:[{'direction':d,'byService':{s:sorted(group,key=lambda trip:trip['start']) for s,group in groups.items()}}
                     for d,groups in sorted(route_dirs.items())] for route,route_dirs in sorted(directions.items())}
    feed = network['feed']
    return {'meta':{'source':'Contains data provided by Hyderabad Metro Rail Ltd.', 'mirror':SOURCE,
                    'published':datetime.strptime(feed['feed_start_date'],'%Y%m%d').date().isoformat(),
                    'validFrom':feed['feed_start_date'],'validTo':feed['feed_end_date']}, 'services':services,'routes':routes}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    inputs=parser.add_mutually_exclusive_group()
    inputs.add_argument('--zip', type=Path, help='Use a local copy of the GTFS archive')
    inputs.add_argument('--network-json', type=Path, help='Use the published MetroRoute network export')
    args = parser.parse_args()
    if args.zip:
        with ZipFile(args.zip) as data:
            timetable = convert(data)
    else:
        source = args.network_json.read_bytes() if args.network_json else urlopen(SOURCE, timeout=25).read()
        if not args.network_json and sha256(source).hexdigest() != SOURCE_SHA256:
            raise ValueError('Downloaded schedule differs from the pinned July 2026 mirror')
        timetable = convert_network(json.loads(source))
    path = ROOT / 'public/data/metro-timetable.json'
    path.write_text(json.dumps(timetable, separators=(',', ':')) + '\n', encoding='utf-8')
    count = sum(len(group) for route in timetable['routes'].values() for direction in route for group in direction['byService'].values())
    print(f'Imported {count:,} scheduled trips ({path.stat().st_size:,} bytes).')


if __name__ == '__main__':
    main()
