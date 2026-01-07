# Logistics Events Calendar

## What This Is

A web-based calendar application that aggregates logistics-related events and trade fairs in Germany and the Netherlands. It helps logistics professionals discover relevant industry events and create personalized, subscribable calendars — without requiring user registration.

## Core Value

**Discovery** — Help logistics professionals find relevant events they didn't know existed. If users can't easily discover and filter events by their specific subsector, everything else fails.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Event browsing and discovery interface
- [ ] Filtering by logistics subsector (transport, ocean freight, rail, warehousing, warehouse automation, etc.)
- [ ] Filtering by country (Germany, Netherlands)
- [ ] Unique URL-based personal calendar creation (no registration)
- [ ] Permanent + editable calendar URLs
- [ ] Calendar subscription export (iCal/Google Calendar/Outlook)
- [ ] Sync mechanism so edits propagate to subscribed calendars
- [ ] Import and display events from existing CSV data files

### Out of Scope

- **Mobile app** — Web-only for v1; responsive web is sufficient
- **User accounts/authentication** — URL-based approach eliminates need for registration
- **Event submission by organizers** — Events curated manually from CSV sources
- **Premium/paid features** — Free for v1, monetization deferred

## Context

**Data source:** Two CSV files containing logistics event information. These need to be imported and structured for filtering and display.

**Target users:**
- Logistics professionals
- Supply chain managers
- Freight forwarders
- Warehouse operators

**Technical approach:**
- URL-based personalization using unique identifiers (no cookies/accounts required)
- Standard calendar subscription protocols (iCal feeds) for sync
- Events persist server-side; personal calendar selections persist via URL token

**Geographic scope:** Germany and Netherlands initially.

**Industry verticals to support:**
- Transport/logistics (general)
- Ocean freight
- Rail freight
- Warehousing
- Warehouse automation
- Supply chain management

## Constraints

- **Data format**: CSV import required — must parse and normalize existing event data
- **No registration**: All personalization via URL tokens; must handle edge cases (link sharing, multi-device access)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| URL-based calendars (no accounts) | Reduces friction, faster adoption, simpler architecture | — Pending |
| Permanent + editable URLs | Users expect to modify their calendar over time | — Pending |
| Web-only (no mobile app) | Faster to ship, responsive web covers mobile use cases | — Pending |

---
*Last updated: 2026-01-07 after initialization*
