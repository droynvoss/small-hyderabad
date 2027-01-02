"""Run with the same local DuckDB Spatial environment as spatial-review.py."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


class SpatialReview(unittest.TestCase):
    def test_shared_shell_and_drive(self):
        rows = [
            dict(kind="site", site="atrium"),
            dict(kind="site", site="neighbour"),
            dict(kind="tenant", site="shop", ref="atrium"),
            dict(kind="tenant", site="lost", ref="unknown"),
            dict(kind="claim", site="atrium", ref="shell"),
            dict(kind="claim", site="neighbour", ref="shell"),
            dict(kind="claim", site="neighbour", ref="preview"),
            dict(kind="reference", ref="shell", height=20, source="estimated",
                 wkt="POLYGON((0 0,10 0,10 10,0 10,0 0),(4 4,6 4,6 6,4 6,4 4))"),
            dict(kind="model", site="atrium", height=10,
                 wkt="POLYGON((0 0,12 0,12 10,0 10,0 0))"),
            dict(kind="model", site="atrium", height=7,
                 wkt="POLYGON((0 0,8 0,8 10,0 10,0 0))"),
            dict(kind="drive", site="atrium", wkt="LINESTRING(2 0,2 -8)"),
            dict(kind="drive", site="neighbour", wkt="LINESTRING(50 0,52 0)"),
            dict(kind="road", radius=2, wkt="LINESTRING(0 -11,20 -11)"),
            dict(kind="wall", site="atrium", wkt="LINESTRING(0 -4,8 -4)"),
            dict(kind="wall", site="atrium", wkt="LINESTRING(2 -5,8 -5)"),
        ]
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "local.jsonl"
            path.write_text("".join(json.dumps(row)+"\n" for row in rows), encoding="utf-8")
            script = Path(__file__).resolve().parents[1] / "scripts/spatial-review.py"
            subprocess.run([sys.executable, script, path], check=True)
            report = json.loads(path.with_suffix(".review.json").read_text(encoding="utf-8"))
        a, b = report["coverage"]
        self.assertEqual(a["reference_covered"], 1)
        self.assertEqual(a["model_supported"], .8)
        self.assertEqual(a["height_source"], "estimated")
        self.assertEqual(a["review"], ["height difference"])
        self.assertIsNone(b["model_supported"])
        self.assertEqual(report["access"][0]["wall_crossings"], 1)
        self.assertEqual(report["access"][0]["road_gap_m"], 1)
        self.assertEqual(report["access"][1]["review"], ["no nearby road"])
        self.assertEqual(report["duplicate_owners"][0]["owners"], ["atrium","neighbour"])
        self.assertEqual(report["missing_references"][0]["ref"], "preview")
        self.assertEqual([t["site"] for t in report["tenants"] if t["missing_host"]], ["lost"])


if __name__ == "__main__":
    unittest.main()
