---
name: Registration delivery
description: Durable decision for where Code211 registration submissions are sent.
---

Code211 registrations and teams use PostgreSQL as the source of truth, while each new registration is also appended to Google Sheets. Registration requests go through the app API, reference a team by ID, and are capacity-checked transactionally. Removing one person from a team unassigns them but keeps their registration; deleting the team cascades to its remaining registrations. Deletion PINs stay server-side.

**Why:** The organizer wants PostgreSQL-backed team/registration management and continued Google Sheets delivery. Removing a member from a team is not the same as cancelling that person's registration. The Apps Script currently appends rows only, so later management edits are not synchronized to existing Sheet rows.

**How to apply:** Keep Postgres canonical, preserve the Sheets append on every registration including the stable `teamCode`, and unlink individual members rather than deleting their registration. Do not imply that database edits or deletions update the append-only Sheet.