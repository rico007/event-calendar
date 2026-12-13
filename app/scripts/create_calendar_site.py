#!/usr/bin/env python3
"""
Create a new calendar site from the MedTech app (the most recent redesigned sibling).

What it does:
  * copies MedTech/app to "<dir>/app" (without node_modules, .next, .vercel, env files,
    data/ and scripts/), unless the target already has a src/ folder,
  * rewrites every MedTech-specific string: names, Supabase tables, the calendar site key,
    localStorage key, iCal ids, metadata/SEO text, hero copy, footer and legal links,
  * replaces the primary colours, the hero gradient, the category colour map and the
    submission-form tag list,
  * replaces the "powered by" partner in TeamBanner (no curators; template photos and
    logos are excluded from the copy, the script never deletes files),
  * fails loudly if any MedTech string is left over.

The Supabase tables must exist first (see supabase/migrations/012_ai_and_ecommerce_calendars.sql),
and the site key must be registered in private.cal_tables.

Usage:
    python3 app/scripts/create_calendar_site.py app/data/new-sites/<site>.json
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
TEMPLATE = REPO / "MedTech" / "app"
EXCLUDES = ["node_modules", ".next", ".vercel", ".env*", "data", "scripts/",
            "public/team", "public/strategists-network-logo.png", "public/agiondis-logo.jpg"]


def copy_template(target: Path) -> None:
    """Copy the template app unless the target already exists."""
    if (target / "src").exists():
        print(f"  keep existing {target}")
        return
    target.mkdir(parents=True, exist_ok=True)
    cmd = ["rsync", "-a"] + [f"--exclude={e}" for e in EXCLUDES] + [f"{TEMPLATE}/", f"{target}/"]
    subprocess.run(cmd, check=True)
    print(f"  copied template to {target}")


def sub(path: Path, pairs: list[tuple[str, str]], regex: bool = False) -> None:
    """Apply replacements to one file; every pattern must match at least once."""
    text = path.read_text()
    for old, new in pairs:
        if regex:
            text, n = re.subn(old, lambda _m, new=new: new, text, flags=re.S)
        else:
            n = text.count(old)
            text = text.replace(old, new)
        if n == 0 and new and (new in text):
            continue  # already applied (the script is safe to re-run)
        if n == 0:
            sys.exit(f"{path}: pattern not found: {old[:70]!r}")
    path.write_text(text)


def ts_list(items: list[str], indent: str = "  ") -> str:
    """Render a TypeScript string array body."""
    return "\n".join(f"{indent}'{i}'," for i in items)


def main() -> None:
    cfg = json.loads(Path(sys.argv[1]).read_text())
    app = REPO / cfg["dir"] / "app"
    src = app / "src"
    copy_template(app)

    name, short, label = cfg["name"], cfg["short"], cfg["label"]
    p = cfg["partner"]

    # 1. Plain identifiers (order matters: specific before generic).
    generic = [
        ("medtech_event_submissions", f"{short}_event_submissions"),
        ("medtech_personal_calendars", f"{short}_personal_calendars"),
        ("medtech_calendar_events", f"{short}_calendar_events"),
        ("medtech_calendar_token", f"{short}_calendar_token"),
        ("medtech_events", f"{short}_events"),
        ("CALENDAR_SITE = 'medtech'", f"CALENDAR_SITE = '{short}'"),
        ("https://medtech-events.vercel.app", cfg["site_url"]),
        ("@medtech-events.app", f"@{short}-events.app"),
        ("medtech-events.ics", f"{short}-events.ics"),
        ("medtech-events-app", f"{short}-events-app"),
        ("New medtech event submission", f"New {label} event submission"),
        ("subscribed MedTech events", f"subscribed {cfg['label_title']} events"),
        ("MedTech Events Calendar", f"{name} Calendar"),
        ("MedTech Events", name),
    ]
    for f in src.rglob("*.ts*"):
        text = f.read_text()
        new = text
        for old, rep in generic:
            new = new.replace(old, rep)
        if new != text:
            f.write_text(new)
    sub(app / "package.json", [('"name": "medtech-events-app"', f'"name": "{short}-events-app"')]) \
        if '"medtech-events-app"' in (app / "package.json").read_text() else None

    # 2. Hero, events subtitle, footer legal links.
    sub(src / "app" / "page.tsx", [
        ("The {CALENDAR_YEAR} medtech calendar", f"The {{CALENDAR_YEAR}} {label} calendar"),
        ("Every medtech event.", f"Every {label} event."),
        ("The trade fairs, congresses and summits that matter for medical technology, digital health,\n"
         "            diagnostics and life sciences in Germany and Europe. Build your personal calendar, no registration required.",
         cfg["intro"]),
        ("https://the-strategists-network.com/privacy-policy/", cfg["privacy_url"]),
        ("https://the-strategists-network.com/imprint/", cfg["imprint_url"]),
    ])
    sub(src / "app" / "events" / "page.tsx", [
        ("Medical technology, digital health and life science events across Europe.", cfg["events_subtitle"]),
    ])

    # 3. Metadata / SEO.
    sub(src / "app" / "layout.tsx", [
        (r"export const metadata: Metadata = \{.*?\n\};", cfg["metadata_ts"]),
        (r"\s*\{/\* TODO: Add Google Analytics tracking ID for [^*]*\*/\}", ""),
    ], regex=True)

    # 4. Colours.
    c = cfg["colors"]
    sub(src / "app" / "globals.css", [
        ("--primary: #0891B2;", f"--primary: {c['primary']};"),
        ("--primary-hover: #0E7490;", f"--primary-hover: {c['primary_hover']};"),
        ("--primary: #22D3EE;", f"--primary: {c['primary_dark']};"),
        ("--primary-hover: #67E8F9;", f"--primary-hover: {c['primary_dark_hover']};"),
        ("linear-gradient(90deg, #0891B2 0%, #2563EB 55%, #7C3AED 100%)", c["gradient"]),
    ])

    # 5. Categories (type union + colour map) and form tags.
    cats = cfg["categories"]  # {name: hex}
    union = "\n".join(f"  | '{k}'" for k in cats) + "\n  | string;"
    cmap = "\n".join(f"  '{k}': '{v}'," for k, v in cats.items())
    sub(src / "lib" / "types.ts", [
        (r"// Derived types for UI - MedTech Sectors\nexport type EventCategory =.*?\| string;",
         f"// Derived types for UI - {name} categories\nexport type EventCategory =\n{union}"),
        (r"// Category color mapping for MedTech sectors\nexport const CATEGORY_COLORS: Record<string, string> = \{.*?\n\};",
         f"// Category color mapping for {name}\nexport const CATEGORY_COLORS: Record<string, string> = {{\n{cmap}\n  'default': '#8E8E93',\n}};"),
        ("Database types for the MedTech Events Calendar", f"Database types for the {name} Calendar"),
    ], regex=True)
    sub(src / "components" / "events" / "EventSubmissionForm.tsx", [
        (r"const TAG_OPTIONS = \[.*?\n\];", "const TAG_OPTIONS = [\n" + ts_list(cfg["tags"]) + "\n];"),
    ], regex=True)

    # 6. Partner mark.
    sub(src / "components" / "layout" / "TeamBanner.tsx", [
        ("Powered by The Strategists Network", f"Powered by {p['name']}"),
        ("https://the-strategists-network.com/", p["url"]),
        ("/strategists-network-logo.png", p["logo"]),
        ('alt="The Strategists Network"', f'alt="{p["name"]}"'),
        (">The Strategists Network<", f">{p['name']}<"),
        ("h-7 w-auto dark:invert dark:hue-rotate-180", p["logo_class"]),
    ])
    logo_src = REPO / p["logo_source"]
    shutil.copy(logo_src, app / "public" / Path(p["logo"]).name)
    for old in ["strategists-network-logo.png", "agiondis-logo.jpg", "team"]:
        if (app / "public" / old).exists():
            sys.exit(f"Template asset public/{old} is present; move it out of {app} first (no deletes here).")

    # 7. Nothing MedTech-specific may remain.
    left = subprocess.run(
        ["grep", "-rniE", "medtech|strategists|medical|life science|diagnos", str(src), str(app / "package.json")],
        capture_output=True, text=True).stdout.strip()
    if left:
        sys.exit("Left-over template strings:\n" + left)
    print(f"  {name}: done")


if __name__ == "__main__":
    main()
