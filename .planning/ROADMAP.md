# Roadmap: Logistics Events Calendar

## Overview

Build a web-based calendar for logistics professionals to discover and subscribe to industry events in Germany and the Netherlands. Start with data foundation and event display, then add personalization via URL-based calendars, and finally enable calendar subscription/sync.

## Domain Expertise

None

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [ ] **Phase 1: Foundation** — Project setup, CSV import, data model
- [ ] **Phase 2: Event Discovery** — Browsing interface, filtering by subsector/country
- [ ] **Phase 3: Personal Calendars** — URL-based calendar creation, selection persistence
- [ ] **Phase 4: Calendar Sync** — iCal export, subscription feed, edit propagation

## Phase Details

### Phase 1: Foundation
**Goal**: Set up project structure, import CSV event data, establish data model
**Depends on**: Nothing (first phase)
**Research**: Unlikely (standard project setup, CSV parsing)
**Plans**: TBD

Deliverables:
- Project scaffolding (Next.js or similar)
- CSV parser for event data
- Event data model (title, date, location, subsector, country, etc.)
- Database/storage for events
- Basic event listing (proof of data import)

### Phase 2: Event Discovery
**Goal**: Enable users to browse and filter events by subsector and country
**Depends on**: Phase 1
**Research**: Unlikely (standard web UI patterns, filtering)
**Plans**: TBD

Deliverables:
- Event browsing interface
- Filter by logistics subsector (transport, ocean freight, rail, warehousing, automation, supply chain)
- Filter by country (Germany, Netherlands)
- Event detail view
- Clean, B2B-focused UI

### Phase 3: Personal Calendars
**Goal**: Allow users to create personal calendars via unique URLs without registration
**Depends on**: Phase 2
**Research**: Likely (URL token strategy, persistence without auth)
**Research topics**: URL token generation (UUID/nanoid), collision resistance, server-side persistence of selections, URL structure design
**Plans**: TBD

Deliverables:
- "Add to my calendar" functionality for events
- Unique URL generation for personal calendars
- Personal calendar view (selected events only)
- Edit functionality (add/remove events from personal calendar)
- URL persistence (same URL always shows same calendar)

### Phase 4: Calendar Sync
**Goal**: Enable subscription to personal calendars via iCal/Google/Outlook
**Depends on**: Phase 3
**Research**: Likely (iCal/ICS format, subscription protocols)
**Research topics**: ICS file format specification, webcal:// protocol, dynamic feed generation, Google Calendar/Outlook subscription mechanisms
**Plans**: TBD

Deliverables:
- ICS feed generation for personal calendars
- Subscribe button (webcal://, Google Calendar, Outlook links)
- Dynamic feed updates (edits propagate to subscribed calendars)
- Instructions for users on how to subscribe

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 0/TBD | Not started | - |
| 2. Event Discovery | 0/TBD | Not started | - |
| 3. Personal Calendars | 0/TBD | Not started | - |
| 4. Calendar Sync | 0/TBD | Not started | - |
