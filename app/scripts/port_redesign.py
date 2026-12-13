#!/usr/bin/env python3
"""
Port the 2027 Apple-style redesign of the Logistics calendar (app/) to a sibling
calendar site (Energy, Real Estate, MedTech).

What it does, per site:
  * copies the redesigned shared components from app/src when the site's own copy
    is still identical to the original logistics version (otherwise it reports the
    file so it can be merged by hand),
  * strips the logistics-only "focus" filter and badge,
  * rewrites site text (names, hero copy, footer links), primary colours,
    Supabase table names and the submission e-mail sender,
  * keeps the site's own layout.tsx (analytics, metadata) and only updates the
    year and the header offset,
  * keeps the site's own curators and "powered by" partner in TeamBanner.

Usage:
    python3 app/scripts/port_redesign.py <site-config.json> [--dry-run]

The config file describes one site; see data/redesign-sites/*.json.
Set "force_shared": true in a config to copy the shared components even when the
site's copy differs from the template (only after checking the diff by hand).
"""
from __future__ import annotations

import filecmp
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
LOGI = REPO / "app" / "src"
ORIGINAL_COMMIT = "f27ab14"  # first logistics commit = the template every site was copied from

# Files whose redesigned logistics version is copied when the site has not customised them.
SHARED = [
    "components/events/EventCardWithCalendar.tsx",
    "components/events/EventFilters.tsx",
    "components/events/EventGrid.tsx",
]
# Files always taken from the logistics redesign and then rewritten with site text.
TEMPLATED = [
    "app/globals.css",
    "app/page.tsx",
    "app/events/page.tsx",
    "components/layout/Header.tsx",
    "components/events/EventCard.tsx",
    "components/events/DateTile.tsx",
    "lib/api.ts",
    "app/api/submit-event/route.ts",
]


def original(rel: str) -> str | None:
    """Return the original (pre-redesign) logistics version of a file, or None."""
    res = subprocess.run(
        ["git", "show", f"{ORIGINAL_COMMIT}:app/src/{rel}"],
        cwd=REPO, capture_output=True, text=True,
    )
    return res.stdout if res.returncode == 0 else None


def sub_exact(text: str, old: str, new: str, rel: str, count: int = 1) -> str:
    """Replace `old` with `new`, failing loudly if `old` is missing."""
    if old not in text:
        raise SystemExit(f"[{rel}] expected text not found: {old[:70]!r}")
    return text.replace(old, new) if count == 0 else text.replace(old, new, count)


def strip_focus(rel: str, text: str) -> str:
    """Remove the logistics-only focus badge and filter."""
    text = re.sub(r"import \{ FocusBadge \} from './FocusBadge';\n", "", text)
    text = re.sub(r"\n\s*<FocusBadge focus=\{event\.focus\} />", "", text)
    if rel.endswith("EventFilters.tsx"):
        text = text.replace("import { EventFilters as FilterType, FOCUS_LEVELS } from '@/lib/types';",
                            "import { EventFilters as FilterType } from '@/lib/types';")
        text = text.replace("    focus: true,\n", "")
        text = text.replace("'countries' | 'industries' | 'timing' | 'focus'", "'countries' | 'industries' | 'timing'")
        text = re.sub(r"\s*\|\|\s*\n?\s*filters\.focus\?\.length", "", text)
        start = text.index("      {/* Logistics Focus Filter */}")
        end = text.index("</FilterSection>", start) + len("</FilterSection>\n")
        text = text[:start] + text[end:].lstrip("\n")
        text = text.replace("\n\n\n", "\n\n")
    if rel.endswith("EventGrid.tsx"):
        text = re.sub(
            r"\n\s*// Logistics focus filter.*?\n\s*if \(filters\.focus\?\.length\) \{\n.*?\n\s*\}\n",
            "\n", text, flags=re.S,
        )
    if "focus" in re.sub(r"focus(:|-visible|_area)", "", text):
        raise SystemExit(f"[{rel}] focus references remain after stripping")
    return text


def site_text(rel: str, text: str, c: dict) -> str:
    """Rewrite logistics wording, colours and tables for the target site."""
    name, short = c["name"], c["short"]  # e.g. "Energy Events", "energy"
    if rel == "app/globals.css":
        text = sub_exact(text, "--primary: #2563EB;", f"--primary: {c['primary']};", rel)
        text = sub_exact(text, "--primary-hover: #1D4ED8;", f"--primary-hover: {c['primary_hover']};", rel)
        text = sub_exact(text, "--primary: #3B82F6;", f"--primary: {c['primary_dark']};", rel)
        text = sub_exact(text, "--primary-hover: #60A5FA;", f"--primary-hover: {c['primary_dark_hover']};", rel)
        if c.get("gradient"):
            text, n = re.subn(r"(\.text-gradient \{\s*background: )[^;]+;",
                              lambda m: m.group(1) + c["gradient"] + ";", text, flags=re.S)
            if n != 1:
                raise SystemExit("[globals.css] .text-gradient background not found")
    if rel == "app/page.tsx":
        text = sub_exact(text, "The {CALENDAR_YEAR} logistics calendar", c["eyebrow"], rel)
        text = sub_exact(text, "Every logistics event.", c["headline"], rel)
        text = sub_exact(
            text,
            "The fairs, congresses and summits that matter for logistics and supply chain in\n"
            "            Germany and Europe. Build your personal calendar, no registration required.",
            c["intro"], rel)
        text = sub_exact(text, "Professionals talking at a logistics trade fair",
                         "Professionals talking at an industry trade fair", rel)
        text = sub_exact(text, '<StatCard value="1M+" label="Visitors" />',
                         f'<StatCard value="{c["visitors"]}" label="Visitors" />', rel)
        text = sub_exact(text, 'label="Industries"', f'label="{c["sectors_label"]}"', rel)
        text = sub_exact(text, "Filter by logistics focus, country, tag and date",
                         "Filter by sector, country, tag and date", rel)
        text = sub_exact(text, '<span className="font-heading font-semibold">Logistics Events</span>',
                         f'<span className="font-heading font-semibold">{name}</span>', rel)
        text = sub_exact(text, "Logistics Events Calendar. All rights reserved.",
                         f"{name} Calendar. All rights reserved.", rel)
        text = sub_exact(text, "https://logivalue.com/data-security", c["privacy_url"], rel)
        text = sub_exact(text, "https://logivalue.com/imprint", c["imprint_url"], rel)
    if rel == "app/events/page.tsx":
        text = sub_exact(text, "Logistics and supply chain events across Europe.", c["events_subtitle"], rel)
    if rel == "components/layout/Header.tsx":
        text = sub_exact(text, "Logistics Events 2027", f"{name} 2027", rel, count=0)
    if rel == "lib/api.ts":
        text = sub_exact(text, ".from('events')", f".from('{c['table']}')", rel, count=0)
        for logi, own in c.get("api_tables", {}).items():
            text = text.replace(f".from('{logi}')", f".from('{own}')")
    if rel == "app/api/submit-event/route.ts":
        text = sub_exact(text, ".from('event_submissions')", f".from('{c['submissions_table']}')", rel)
        text = sub_exact(text, "'Logistics Events <onboarding@resend.dev>'",
                         f"'{name} <onboarding@resend.dev>'", rel)
        text = sub_exact(text, "`New event submission: ${fields.event_name}`",
                         f"`New {short} event submission: ${{fields.event_name}}`", rel)
    leftover = [w for w in ("logistic", "Logistics", "logivalue.com/") if w in text
                and not (rel.endswith("route.ts") and "carl-friedrich@logivalue.com" in text and w == "logivalue.com/")]
    if leftover and rel not in ("app/globals.css",):
        print(f"  note: {rel} still mentions {leftover}")
    return text


def team_banner(site_src: Path, c: dict) -> str:
    """Logistics TeamBanner layout with the site's own curators and partner logo."""
    logi = (LOGI / "components/layout/TeamBanner.tsx").read_text()
    own = (site_src / "components/layout/TeamBanner.tsx").read_text()
    found = re.search(r"const TEAM_MEMBERS = \[.*?\n\];", own, re.S)
    if found:
        text = re.sub(r"const TEAM_MEMBERS = \[.*?\n\];", lambda _: found.group(0), logi, flags=re.S)
    else:
        # Site has no curators: keep only the "powered by" mark.
        text = re.sub(r"const TEAM_MEMBERS = \[.*?\n\];\n\n", "", logi, flags=re.S)
        text = re.sub(r"/\*\*\n \* Round team photo.*?\n}\n\n", "", text, flags=re.S)
        text = re.sub(r"\s*\{/\* Curators \*/\}.*?aria-hidden=\"true\" />\n", "\n", text, flags=re.S)
        text = text.replace(" * Slim credit line under the navigation: overlapping curator photos,\n"
                            " * curator names linking to LinkedIn (job title shown on hover), and the\n"
                            " * \"powered by logivalue\" mark.",
                            " * Slim credit line under the navigation with the \"powered by\" mark.")
        if "TEAM_MEMBERS" in text or "TeamPhoto" in text:
            sys.exit("TeamBanner: could not remove the curator block cleanly")
    p = c["partner"]
    text = sub_exact(text, 'href="https://logivalue.com"', f'href="{p["url"]}"', "TeamBanner")
    text = sub_exact(text, 'src="/logivalue-logo.png"', f'src="{p["logo"]}"', "TeamBanner")
    text = sub_exact(text, 'alt="Logivalue"', f'alt="{p["name"]}"', "TeamBanner")
    text = sub_exact(text, '<span className="font-semibold text-text-primary">logivalue</span>',
                     f'<span className="font-semibold text-text-primary">{p["name"]}</span>', "TeamBanner")
    text = sub_exact(text, "{/* Powered by Logivalue */}", f"{{/* Powered by {p['name']} */}}", "TeamBanner")
    if not p.get("invert_in_dark", True):
        text = text.replace("h-[15px] w-auto dark:invert", "h-[15px] w-auto")
    if p.get("dark_hue_rotate"):
        # invert + 180deg hue turn flips brightness but keeps the logo's colours
        text = text.replace("h-[15px] w-auto dark:invert", "h-[15px] w-auto dark:invert dark:hue-rotate-180")
    if p.get("logo_height"):
        text = text.replace("h-[15px] w-auto", f"{p['logo_height']} w-auto")
    return text


def layout(site_src: Path, c: dict) -> str:
    """Keep the site's own layout; only move it to 2027 and the new header height."""
    text = (site_src / "app/layout.tsx").read_text()
    text = text.replace("2026", "2027")
    text = sub_exact(text, '<div className="pt-24">', '<div className="pt-[52px]">', "layout")
    return text


def main() -> None:
    cfg_path = Path(sys.argv[1])
    dry = "--dry-run" in sys.argv
    c = json.loads(cfg_path.read_text())
    site_src = REPO / c["dir"] / "app" / "src"
    out: dict[str, str] = {}

    for rel in SHARED:
        orig, mine = original(rel), (site_src / rel).read_text()
        # force_shared: the site's edits were reviewed by hand and are safe to replace.
        if c.get("force_shared") or (orig is not None and mine == orig):
            out[rel] = strip_focus(rel, (LOGI / rel).read_text())
        else:
            print(f"  MANUAL: {rel} is customised on this site; not copied")
    for rel in TEMPLATED:
        text = (LOGI / rel).read_text()
        text = strip_focus(rel, text) if "FocusBadge" in text else text
        out[rel] = site_text(rel, text, c)
    out["components/layout/TeamBanner.tsx"] = team_banner(site_src, c)
    out["app/layout.tsx"] = layout(site_src, c)

    for rel, text in out.items():
        dest = site_src / rel
        status = "new" if not dest.exists() else ("same" if dest.read_text() == text else "update")
        print(f"  {status:6} {rel}")
        if not dry and status != "same":
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(text)
    hero = REPO / "app/public/hero-bg.png"
    site_hero = REPO / c["dir"] / "app/public/hero-bg.png"
    if not site_hero.exists():
        print("  new    public/hero-bg.png (shared trade-fair photo)")
        if not dry:
            shutil.copy2(hero, site_hero)


if __name__ == "__main__":
    main()
