---
name: Registration delivery
description: Durable decision for where Code211 registration submissions are sent.
---

Code211 registrations and teams use PostgreSQL as the source of truth, while each new registration is also appended to Google Sheets. Registration requests go through the app API, reference a team by ID, and are capacity-checked transactionally. Team deletion cascades to its registrations; deletion PINs stay server-side.

**Why:** The organizer wants PostgreSQL-backed team/registration management and continued Google Sheets delivery. The Apps Script currently appends rows only, so later management edits are not synchronized to existing Sheet rows.

**How to apply:** Keep Postgres canonical and preserve the Sheets append on every registration, including the stable `teamCode`. Do not imply that a database edit or deletion updates the append-only Sheet.