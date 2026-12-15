#!/usr/bin/env python3
"""
Build the first event insert for a brand-new calendar site from research JSON files
(Output B format: name, start_date, end_date, location, country, website_url, description,
industry, tags, visitor_count, source_url, why_relevant, notes).

Writes, next to the research files:
  * insert_2027.sql  - one INSERT into <table>, names carry the " 2027" suffix,
  * review_2027.csv  - every event with source and research notes, for a human check.

Cleaning rules:
  * location: the city only (last comma part, research remarks in brackets removed),
  * visitor_count: bracketed remarks removed,
  * tags: research keywords mapped onto the site's curated tag list (TAG_RULES).

Usage:
    python3 app/scripts/build_new_site_insert.py <site> [<tag>]   (site: ai | ecommerce)

With <tag>, only research files named *_<tag>*_2027.json are read and the output goes to
insert_<tag>_2027.sql / review_<tag>_2027.csv (for a later pass, so earlier rows are not
inserted twice).
"""
from __future__ import annotations

import csv
import glob
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]

SITES = {
    "ai": {
        "dir": "AI Events/research-2027", "table": "ai_events",
        "skip": {"Geneva AI Summit", "KI-Summit Germany", "IDC AI Leadership Summit Spain"},
        "tags": {
            "Generative AI": ["generative", "llm", "genai"],
            "Machine Learning": ["machine learning", "pytorch", "data mining"],
            "Data Science": ["data science", "big data", "analytics", "python", "data"],
            "AI Engineering": ["engineering", "developer", "coding", "software"],
            "AI Agents": ["agent", "mcp"],
            "AI Regulation": ["regulation", "policy", "governance"],
            "Responsible AI": ["ai for good", "society", "responsible"],
            "Startups & Investors": ["startup", "investor", "founder"],
            "Research": ["research", "academic", "science"],
            "AI in Industry": ["enterprise", "business", "industry", "executive", "ceo", "cio", "leadership"],
        },
    },
    "ecommerce": {
        "dir": "E-Commerce Events/research-2027", "table": "ecommerce_events",
        "skip": {"LogiMAT", "Balkan eCommerce Summit", "Shopping Today",
                 "Meet Magento Netherlands", "All4Customer Paris"},
        "tags": {
            "Online Retail": ["e-commerce", "online retail", "retail", "merchants"],
            "Marketplaces": ["marketplace"],
            "D2C": ["d2c", "brands"],
            "Performance Marketing": ["performance", "online marketing", "digital marketing", "affiliate",
                                      "programmatic", "advertising", "adtech", "marketing"],
            "SEO & SEA": ["seo", "sea", "search"],
            "Payments": ["payment", "checkout", "fintech"],
            "Fulfilment & Logistics": ["logistics", "fulfilment"],
            "Retail Tech": ["retail tech", "pos", "technology"],
            "Shop Systems": ["shopware", "shop system", "platform"],
            "Omnichannel": ["omnichannel"],
            "B2B Commerce": ["b2b"],
            "AI in Commerce": ["ai"],
        },
    },
}

CITY_FIX = {"Berlin area": "Berlin", "Zurich Airport": "Zurich", "Nadarzyn near Warsaw": "Warsaw"}


def city(loc: str) -> str:
    """Reduce 'Venue, City (remark)' to 'City'."""
    loc = re.sub(r"\s*\(.*?\)", "", loc).strip()
    part = loc.split(",")[-1].strip()
    return CITY_FIX.get(part, part)


def clean_visitors(v: str | None) -> str | None:
    """Drop research remarks such as '(2026 edition)'."""
    if not v or v.lower().startswith(("none", "limited", "series total")):
        return None
    return re.sub(r"\s*\(.*?\)", "", v).strip() or None


def map_tags(raw: str, rules: dict[str, list[str]]) -> str | None:
    """Map free research keywords onto the curated tag list (order of the rules)."""
    text = raw.lower()
    hits = [tag for tag, keys in rules.items()
            if any(re.search(r"\b" + re.escape(k.strip()), text) for k in keys)]
    return ", ".join(hits[:4]) or None


def q(v: str | None) -> str:
    """SQL literal."""
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"


def main() -> None:
    site = SITES[sys.argv[1]]
    tag = sys.argv[2] if len(sys.argv) > 2 else ""
    pattern = f"*_{tag}*_2027.json" if tag else "*_2027.json"
    suffix = f"{tag}_2027" if tag else "2027"
    base = REPO / site["dir"]
    rows = []
    for f in sorted(glob.glob(str(base / pattern))):
        for e in json.load(open(f)):
            if e["name"] in site["skip"]:
                continue
            name = e["name"] if "2027" in e["name"] else f"{e['name']} 2027"
            rows.append({
                "name": name, "start_date": e["start_date"], "end_date": e.get("end_date") or e["start_date"],
                "location": city(e["location"]), "country": e["country"], "website_url": e.get("website_url"),
                "description": e.get("description"), "industry": e.get("industry") or "Conference",
                "target_group": map_tags(e.get("tags") or "", site["tags"]),
                "visitor_count": clean_visitors(e.get("visitor_count")),
                "source_url": e.get("source_url"), "notes": e.get("notes"), "raw_location": e["location"],
            })
    rows.sort(key=lambda r: r["start_date"])
    cols = ["name", "start_date", "end_date", "timing", "location", "country", "website_url",
            "description", "industry", "target_group", "visitor_count"]
    values = ",\n".join(
        "(" + ", ".join([q(r["name"]), q(r["start_date"]), q(r["end_date"]), "'Future'", q(r["location"]),
                         q(r["country"]), q(r["website_url"]), q(r["description"]), q(r["industry"]),
                         q(r["target_group"]), q(r["visitor_count"])]) + ")"
        for r in rows)
    sql = f"insert into public.{site['table']} ({', '.join(cols)}) values\n{values};\n"
    (base / f"insert_{suffix}.sql").write_text(sql)
    with open(base / f"review_{suffix}.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    dash = [r["name"] for r in rows if any(ch in json.dumps(r, ensure_ascii=False) for ch in "–—")]
    print(f"{len(rows)} rows -> {base / f'insert_{suffix}.sql'}; rows with dashes: {dash}")


if __name__ == "__main__":
    main()
