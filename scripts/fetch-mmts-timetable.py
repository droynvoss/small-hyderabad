"""Build an offline MMTS replay from the current public passenger schedules."""

import argparse
import csv
import io
import json
from bisect import bisect_right
from collections import defaultdict
from itertools import accumulate, pairwise
from math import dist
from pathlib import Path
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parents[1]
SCR_TABLES = 'https://accesscloud.in/mmts.pdf'
WEEK = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
STATIONS = dict(zip(
    'RCPT BHEL TLPR LPI BMT SC HYB KCG MJF UR MED MXT FM BDVL BMO CHZ GT STPD GWV LKPL KQD NLRD NCHS FNB BTNR BRBD'.split(),
    '''ramachandrapuram-ts bhel telapur lingampalli begumpet secunderabad-junction hyderabad-deccan-nampally kacheguda malkajgiri umdanagar medchal malakpet falaknuma budvel bolarum charlapalli ghatkesar sitaphalmandi gowdavalli lakdi-ka-pul khairatabad necklace-road nature-cure-hospital fateh-nagar bharath-nagar borabanda'''.split(),
    strict=True,
))
STATIONS.update(dict(zip(
    'HTCY HFZ CDNR HPG YKA DQR VAR JOO ATC JET SJVP LGDH DYE SFX RKO AMQ CVB ALW BOZ NSVP GDPL'.split(),
    'hitec-city hafeezpet chandanagar huppuguda yakutpura dabirpura vidyanagar jamai-osmania arts-college james-street sanjeevaiah-park lalaguda-gate dayanand-nagar safilguda ramakistapuram-gate ammuguda cavalry-barracks alwal bolarum-bazaar npa-shivaram-pally gundla-pochampally'.split(),
    strict=True,
)))
STATIONS.update(NDMH='neredmet', BDNH='bhudevi-nagar', SACH='suchitra-centre', FZGH='ferozguda', SNF='sanat-nagar')


def table(archive, name):
    return list(csv.DictReader(io.StringIO(archive.read(name).decode('utf-8-sig'))))


def seconds(value):
    hours, minutes, seconds = map(int, value.split(':'))
    return hours * 3600 + minutes * 60 + seconds


def convert(archive):
    geometry = json.loads((ROOT / 'public/data/transit.json').read_text(encoding='utf-8'))
    paths = {r['id']: {p['id']: p['at'] for p in r['stops']} for r in geometry['routes'] if r['kind'] == 'rail'}
    services = {
        row['service_id']: {'start': row['start_date'], 'end': row['end_date'], 'days': [int(row[day]) for day in WEEK]}
        for row in table(archive, 'calendar.txt')
    }
    scheduled = defaultdict(list)
    for row in table(archive, 'stop_times.txt'):
        scheduled[row['trip_id']].append(row)

    directions = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
    skipped = []
    for trip in table(archive, 'trips.txt'):
        stops = sorted(scheduled[trip['trip_id']], key=lambda row: int(row['stop_sequence']))
        codes = ['rail-' + STATIONS.get(row['stop_id'], '') for row in stops]
        matches = []
        for route, stations in paths.items():
            if not all(code in stations for code in codes):
                continue
            distances = [stations[code] for code in codes]
            direction = 1 if distances[-1] > distances[0] else -1
            if all((b-a)*direction >= 0 for a,b in zip(distances, distances[1:])):
                matches.append((len(stations), route, direction, distances))
        if not matches:
            skipped.append(trip['trip_id'])
            continue
        _, route, direction, distances = min(matches)
        start = seconds(stops[0]['departure_time'])
        rows = [[max(0, seconds(stop['arrival_time'])-start), seconds(stop['departure_time'])-start, round(distance, 2)]
                for stop, distance in zip(stops, distances)]
        if any(a[1] >= b[0] for a,b in zip(rows, rows[1:])):
            skipped.append(trip['trip_id'])
            continue
        directions[route][direction][trip['service_id']].append({'id':trip['route_id'], 'start':start, 'stops':rows})

    routes = {route: [{'direction':d, 'byService':{s:sorted(group, key=lambda item:item['start']) for s,group in groups.items()}}
                      for d,groups in sorted(route_dirs.items())] for route,route_dirs in sorted(directions.items())}
    return {'meta':{'source':'Hyderabad MMTS GTFS, via Mobility Database (mdb-921)', 'published':'2019-04-01',
                    'validFrom':min(s['start'] for s in services.values()), 'validTo':max(s['end'] for s in services.values())},
            'services':services, 'routes':routes}, skipped


def join_routes(route_id, first, second, junction):
    """Join slices of existing track at a common station, without drawing new track."""
    points, stops, length = [], [], 0
    for route, until in ((first, True), (second, False)):
        track = route['p']
        cumulative = list(accumulate((dist(a,b) for a,b in pairwise(track)), initial=0))
        at = next(stop['at'] for stop in route['stops'] if stop['id'] == junction)
        end = min(at, cumulative[-1])
        index = min(bisect_right(cumulative, end), len(track)-1)
        fraction = (end-cumulative[index-1])/(cumulative[index]-cumulative[index-1])
        junction_point = [round(a+(b-a)*fraction, 4) for a,b in zip(track[index-1],track[index])]
        segment = [*track[:index], junction_point] if until else [junction_point, *track[index:]]
        if points:
            gap = dist(points[-1], segment[0])
            if gap > 25:
                raise ValueError(f'Track gap of {gap:.1f} at {junction}')
            length += gap
        points.extend(point for point in segment if not points or dist(points[-1],point) > .001)
        stops.extend({'id':stop['id'], 'at':round(length+stop['at']-(0 if until else end),2)}
                     for stop in route['stops'] if (stop['at'] <= at if until else stop['at'] > at))
        length += end
    return {'id':route_id, 'name':'MMTS', 'kind':'rail', 'color':first['color'], 'p':points, 'stops':stops}


def reverse_route(route):
    length = sum(dist(a,b) for a,b in pairwise(route['p']))
    return {**route, 'p':route['p'][::-1],
            'stops':[{'id':stop['id'], 'at':round(max(0,length-stop['at']),2)} for stop in reversed(route['stops'])]}


def scheduled_tracks(geometry):
    tracks = {r['id']:r for r in geometry['routes'] if r['kind'] == 'rail' and not r.get('trackOnly')}
    links = {r['id']:r for r in geometry['routes'] if r.get('trackOnly')}
    south, west, branch, north, east = (tracks['mmts-'+name] for name in
                                        ('umdanagar','nampally','ramachandrapuram','medchal','ghatkesar'))
    necklace, bypass, sanat = (links['mmts-link-'+name] for name in ('hussain-sagar','sitaphalmandi','sanatnagar'))
    deccan_approach = join_routes('mmts-deccan-approach',reverse_route(west),necklace,'rail-necklace-road')
    deccan = join_routes('mmts-through-deccan',deccan_approach,reverse_route(branch),'rail-sanjeevaiah-park')
    southern_bypass = join_routes('mmts-southern-bypass',branch,bypass,'rail-sitaphalmandi')
    return [*tracks.values(),
            join_routes('mmts-through-umdanagar',south,branch,'rail-falaknuma'),
            join_routes('mmts-through-nampally',reverse_route(branch),west,'rail-lingampalli'),
            join_routes('mmts-through-medchal',north,branch,'rail-secunderabad-junction'),
            join_routes('mmts-through-ghatkesar',east,branch,'rail-lingampalli'),
            deccan,
            join_routes('mmts-through-deccan-north',deccan,reverse_route(north),'rail-secunderabad-junction'),
            join_routes('mmts-through-south-medchal',southern_bypass,reverse_route(north),'rail-lalaguda-gate'),
            join_routes('mmts-through-sanatnagar',east,sanat,'rail-ferozguda')]


def match_scheduled_track(stops, paths):
    """Use the longest continuous set of calls on one mapped path."""
    best = None
    for track, positions in paths.items():
        for start, (station, _, _) in enumerate(stops[:-1]):
            if station not in positions:
                continue
            distances = [positions[station]]
            direction = None
            for next_station, _, _ in stops[start+1:]:
                if next_station not in positions:
                    break
                distance = positions[next_station]
                step = 1 if distance > distances[-1] else -1
                if distance == distances[-1] or (direction is not None and direction != step):
                    break
                distances.append(distance)
                direction = step
            if len(distances) < 2:
                continue
            span = abs(distances[-1]-distances[0])
            score = (len(distances), -len(positions), span)
            if best is None or score > best[0]:
                best = score, track, direction, start, distances
    if best is None:
        raise ValueError(f'No mapped track for {stops}')
    return best[1:]


def slots_for(trips):
    # Count the busiest instant with all service patterns enabled, including
    # trains spilling into the next day. Start events sort before end events.
    events = []
    for trip in trips:
        start, end = trip['start'], trip['start']+trip['stops'][-1][0]
        for day in (-86400,0):
            events.extend(((start+day,-1),(end+day,1)))
    return -min(accumulate(event for _,event in sorted(events)), default=0)


def passenger_timetable(source):
    geometry = json.loads((ROOT/'public/data/transit.json').read_text(encoding='utf-8'))
    tracks = scheduled_tracks(geometry)
    paths = {track['id']:{s['id']:s['at'] for s in track['stops']} for track in tracks}
    directions = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
    calendar = {'daily':[1]*7, 'no-sunday':[0,1,1,1,1,1,1], 'weekdays':[0,1,1,1,1,1,0]}
    services = {name:{'start':'20250101','end':'20250107','days':days} for name,days in calendar.items()}
    shortened, ids = {}, set()
    for row in source.read_text(encoding='utf-8').splitlines():
        if not row or row.startswith('#'):
            continue
        number, days, table = row.split('\t')
        if number in ids:
            raise ValueError(f'Duplicate MMTS service {number}')
        ids.add(number)
        stops, offset, prior = [], 0, -1
        for call in table.split():
            code, values = call.split('=')
            arrival, *dwell = values.split('/')
            a, d = (seconds(value+':00') for value in (arrival,dwell[0] if dwell else arrival))
            if a+offset <= prior and prior % 86400 >= 22*3600 and a < 2*3600:
                offset += 86400
            arrived = a+offset
            if a >= 22*3600 and d < 2*3600:
                offset += 86400
            departed = d+offset
            if arrived <= prior or departed < arrived:
                raise ValueError(f'Nonmonotonic MMTS stop time {number} {call}')
            stops.append(('rail-'+STATIONS[code],arrived,departed))
            prior = departed
        route, direction, first, distances = match_scheduled_track(stops,paths)
        covered = stops[first:first+len(distances)]
        if len(covered) != len(stops):
            shortened[number] = [station for station,_,_ in stops[:first]+stops[first+len(distances):]]
        start = covered[0][2]
        rows = [[max(0,a-start),d-start,round(distance,2)] for (_,a,d),distance in zip(covered,distances)]
        service = {'-':'daily','#':'no-sunday','#@':'weekdays'}[days]
        stations = [station.removeprefix('rail-') for station,_,_ in covered]
        directions[route][direction][service].append({'id':number,'start':start,'stops':rows,'stations':stations})
    routes = {route:[{'direction':direction,'byService':{service:sorted(group,key=lambda trip:trip['start'])
              for service,group in groups.items()}} for direction,groups in sorted(route_dirs.items())]
              for route,route_dirs in sorted(directions.items())}
    supplemental = []
    for path in tracks[5:]:
        if path['id'] in routes:
            slots = {d:slots_for(trip for group in groups.values() for trip in group)
                     for d,groups in directions[path['id']].items()}
            supplemental.append({**path,'slots':slots})
    return {'meta':{'source':'South Central Railway passenger timetable, checked against the December 2026 eRail listings',
                    'url':SCR_TABLES,'published':'2025-01-01','updated':'2026-12-05',
                    'validFrom':'20250101','validTo':'20250107'},
            'services':services,'routes':routes,'paths':supplemental}, shortened


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--zip', type=Path)
    args = parser.parse_args()
    if args.zip:
        with ZipFile(args.zip) as source:
            timetable, skipped = convert(source)
        print(f'Skipped {len(skipped)} trips missing from the mapped tracks.')
    else:
        timetable, shortened = passenger_timetable(Path(__file__).with_name('mmts-passenger-timetable.tsv'))
        if shortened:
            raise ValueError(f'Missing mapped track for scheduled calls: {shortened}')
    count = sum(len(trips) for route in timetable['routes'].values() for direction in route for trips in direction['byService'].values())
    if not count:
        raise ValueError('No trips matched the map tracks')
    (ROOT/'public/data/mmts-timetable.json').write_text(json.dumps(timetable,separators=(',', ':'))+'\n',encoding='utf-8')
    print(f'Imported {count} timetable trips on {len(timetable["routes"])} mapped routes.')


if __name__ == '__main__':
    main()
