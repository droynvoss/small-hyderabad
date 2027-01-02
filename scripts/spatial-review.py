"""Read one city's local-metre survey and report *review candidates*, not map edits.

Hyderabad: node scripts/check-landmark-clearance.mjs --spatial
Then: python scripts/spatial-review.py .cache/spatial-review.jsonl
Requires DuckDB with spatial installed in the local survey environment.

Adapters (including Kolkata, whose scene is already in metres) emit one JSON
object per line, in a common planar frame. "site" has a site ID. "claim" has
site and ref (source footprint ID). "tenant" names a shop as site and its
artwork host as ref. "reference" has ref, polygon wkt, optional height and
source (tile/estimated/levels). "model" has site, polygon wkt and optional
height. "drive" and "wall" have site and linestring wkt. "road" has linestring
wkt and radius (half-width). Preserve holes, omit grade-separated roads and
keep survey geometry independent of the model. Never feed longitude/latitude.

Coverage includes every claimed shell, even masks intentionally removed from
the artwork. Ground prisms miss raised floors, porticos and custom meshes.
Keep courtyard, sunken, footbridge and gate cases for manual inspection.
"""
import argparse
import json
from pathlib import Path

import duckdb


def audit(path):
    with duckdb.connect(config={"threads": 2}) as db:
        db.execute("LOAD spatial")
        db.execute("SET enable_progress_bar=false")
        db.execute("""
            CREATE TEMP TABLE features AS
            SELECT kind,site,ref,height,source,radius,ST_GeomFromText(wkt) AS geom
            FROM read_json(?, format='newline_delimited', columns={
                kind:'VARCHAR',site:'VARCHAR',ref:'VARCHAR',wkt:'VARCHAR',
                height:'DOUBLE',source:'VARCHAR',radius:'DOUBLE'})
        """, [str(path)])
        invalid = db.execute("""
            SELECT kind,site,ref FROM features
            WHERE kind IS NULL OR kind NOT IN ('site','tenant','claim','reference','model','drive','wall','road')
               OR (kind NOT IN ('road','reference') AND site IS NULL)
               OR (kind IN ('reference','tenant','claim') AND ref IS NULL)
               OR (kind IN ('reference','model','drive','wall','road') AND geom IS NULL)
               OR (kind='road' AND (radius IS NULL OR radius<0))
            LIMIT 1
        """).fetchone()
        if invalid:
            raise ValueError(f"Invalid spatial row {invalid}")

        # Union footprints before computing ratios. An overlapping podium and
        # tower must not count twice. Keep source heights apart from estimates.
        db.execute("""
            CREATE TEMP TABLE footprints AS
            SELECT f.kind,coalesce(c.site,f.site) AS site,f.ref,f.height,f.source,
                   ST_ReducePrecision(ST_MakeValid(f.geom),.001) AS geom
            FROM features f LEFT JOIN (SELECT DISTINCT site,ref FROM features WHERE kind='claim') c
              ON f.kind='reference' AND f.ref=c.ref
            WHERE f.kind IN ('reference','model');

            CREATE TEMP TABLE shapes AS
            SELECT site,kind,ST_Union_Agg(geom) geom,max(height) height,
                   arg_max(source,height) height_source,count(*) AS parts
            FROM footprints WHERE site IS NOT NULL GROUP BY site,kind;

            CREATE TEMP TABLE comparisons AS
            SELECT site,r.height_source,round(r.height,2) reference_m,round(m.height,2) model_m,
                   round(ST_Area(r.geom),2) reference_m2,round(ST_Area(m.geom),2) model_m2,
                   round(ST_Area(ST_Intersection(r.geom,m.geom)),2) intersection_m2,
                   r.parts AS reference_parts,m.parts AS model_parts
            FROM (SELECT * FROM shapes WHERE kind='reference') r
              FULL JOIN (SELECT * FROM shapes WHERE kind='model') m USING(site);

            CREATE TEMP TABLE drives AS SELECT site,geom FROM features WHERE kind='drive';
            CREATE TEMP TABLE roads AS SELECT geom,radius FROM features WHERE kind='road';
            CREATE TEMP TABLE walls AS SELECT site,geom FROM features WHERE kind='wall';
        """)

        def rows(sql):
            result = db.execute(sql)
            keys = [d[0] for d in result.description]
            return [dict(zip(keys, row)) for row in result.fetchall()]

        result = {
            "counts": dict(db.execute("SELECT kind,count(*) FROM features GROUP BY kind").fetchall()),
            "duplicate_owners": rows("""
                SELECT ref,list(DISTINCT site ORDER BY site) AS owners FROM features
                WHERE kind='claim' GROUP BY ref HAVING count(DISTINCT site)>1 ORDER BY ref"""),
            "tenants": rows("""
                SELECT t.site,t.ref AS host,h.site IS NULL AS missing_host
                FROM features t LEFT JOIN features h ON h.kind='site' AND t.ref=h.site
                WHERE t.kind='tenant' ORDER BY t.site"""),
            "missing_references": rows("""
                SELECT site,ref FROM features f WHERE kind='claim'
                AND NOT EXISTS (SELECT 1 FROM features r WHERE r.kind='reference' AND f.ref=r.ref)
                ORDER BY site,ref"""),
            "coverage": rows("""
                SELECT *,round(intersection_m2/nullif(reference_m2,0),4) AS reference_covered,
                       round(intersection_m2/nullif(model_m2,0),4) AS model_supported
                FROM comparisons ORDER BY site"""),
            # A road within 2 m of a driveway is evidence of a possible
            # approach. A wall passing across the path may block it.
            "access": rows("""
                WITH nearby AS (
                    SELECT d.site,min(greatest(0,ST_Distance(d.geom,r.geom)-r.radius)) gap
                    FROM drives d JOIN roads r ON ST_DWithin(d.geom,r.geom,25) GROUP BY d.site
                ), crossings AS (
                    SELECT d.site,count(*) n FROM drives d JOIN walls w
                      ON d.site=w.site AND ST_Crosses(w.geom,d.geom) GROUP BY d.site
                )
                SELECT site,round(gap,2) AS road_gap_m,coalesce(n,0) AS wall_crossings
                FROM (SELECT DISTINCT site FROM drives)
                  LEFT JOIN nearby USING(site) LEFT JOIN crossings USING(site) ORDER BY site"""),
        }
    for item in result["coverage"]:
        item["review"] = []
        if item["reference_covered"] is None or item["model_supported"] is None:
            item["review"].append("incomplete comparison")
            continue
        if item["reference_covered"] < .65:
            item["review"].append("reference extends beyond model")
        if item["model_supported"] < .65:
            item["review"].append("model extends beyond reference")
        # Site maxima are only a useful first comparison for a single shell.
        h, m = item["reference_m"], item["model_m"]
        if h and m and item["reference_parts"] == 1 and not item["review"] and abs(h-m) > max(4,h*.30):
            item["review"].append("height difference")
    for item in result["access"]:
        item["review"] = []
        if item["road_gap_m"] is None or item["road_gap_m"] > 2:
            item["review"].append("no nearby road")
        if item["wall_crossings"]:
            item["review"].append("drive crosses wall")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    report = audit(args.input)
    output = args.output or args.input.with_suffix(".review.json")
    if output.resolve() == args.input.resolve():
        parser.error("Choose a different output path")
    output.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(output, report["counts"])
    print("Duplicate owners", len(report["duplicate_owners"]))
    print("Claims without tile evidence (may include generated previews)", len(report["missing_references"]))
    print("Tenants without hosts", sum(r["missing_host"] for r in report["tenants"]))
    for group in ["coverage", "access"]:
        print(group, len(report[group]), "rows", sum(bool(r["review"]) for r in report[group]), "for review")
