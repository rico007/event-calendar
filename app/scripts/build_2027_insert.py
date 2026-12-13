#!/usr/bin/env python3
"""
Build the SQL insert for researched 2027 editions of one calendar site.

Reads <site>/app/data/research-2027/<table>_2026_snapshot.json and results/batch_*.json,
takes every confirmed_2027 row with dates, inherits industry, tags, colour, logo and
aliases from its 2026 row, skips duplicates (same name and start date) and writes
insert_2027.sql plus a review CSV next to the results.

Usage: python3 app/scripts/build_2027_insert.py "<Site dir>" <table>
"""
import csv, glob, json, sys
from pathlib import Path

site, table = sys.argv[1], sys.argv[2]
base = Path(site) / "app" / "data" / "research-2027"
snap = {r["id"]: r for r in json.load(open(base / f"{table}_2026_snapshot.json"))}
rows = []
for f in sorted(glob.glob(str(base / "results" / "batch_*.json"))):
    rows += json.load(open(f))

def q(v):
    """Dollar-quoted SQL literal (or NULL)."""
    if v is None or v == "":
        return "NULL"
    s = str(v).replace("—", "-").replace("–", "-")
    return "$q$" + s + "$q$"

seen, values, review = set(), [], []
for r in rows:
    src = snap.get(r["source_id"], {})
    if r["status"] != "confirmed_2027" or not r.get("start_date"):
        review.append([r["name_2026"], r["status"], "", "", r.get("notes", ""), "not inserted"])
        continue
    key = (r["name"].strip().lower(), r["start_date"])
    if key in seen:
        review.append([r["name"], r["status"], r["start_date"], r.get("source_url", ""), "duplicate", "not inserted"])
        continue
    seen.add(key)
    comment = f"2027 edition researched 2026-12-13. Source: {r.get('source_url') or r.get('website_url')}"
    values.append("(" + ", ".join([
        q(r["name"]), q(r["start_date"]), q(r.get("end_date") or r["start_date"]), q("Future"),
        q(r.get("location") or src.get("location")), q(r.get("description") or src.get("description")),
        q(r.get("country") or src.get("country")), q(r.get("visitor_count")),
        q(r.get("website_url") or src.get("website_url")), q(src.get("industry")),
        q(src.get("focus_area")), (f"(select color_code from public.{table} where id = '{r['source_id']}')" if src else "NULL"), q(src.get("target_group")),
        q(src.get("characteristic")), q(comment),
    ]) + ")")
    review.append([r["name"], r["status"], r["start_date"], r.get("source_url", ""), r.get("notes", ""), "inserted"])

sql = (f"insert into public.{table} (name, start_date, end_date, timing, location, description, country, "
       "visitor_count, website_url, industry, focus_area, color_code, target_group, characteristic, comment)\nvalues\n"
       + ",\n".join(values) + "\nreturning id;\n")
(base / "insert_2027.sql").write_text(sql)
with open(base / "review_2027.csv", "w", newline="") as fh:
    w = csv.writer(fh)
    w.writerow(["name", "status", "start_date_2027", "source_url", "notes", "action"])
    w.writerows(review)
print(f"{len(values)} rows to insert, {len(review) - len(values)} not inserted; {len(sql)//1024} KB SQL")
