---
name: Registration delivery
description: Durable decision for where Code211 registration submissions are sent.
---

Code211 registrations and teams use PostgreSQL as the source of truth, while each new registration is also appended to Google Sheets. Registration requests go through the app API, reference a team by ID, and are capacity-checked transactionally. The stable D211 `teamCode` is a team reference, not the separate four-digit management PIN. Removing one person from a team unassigns them but keeps their registration. If that was the final member, delete the now-empty team.

**Why:** The organizer wants PostgreSQL-backed team/registration management and continued Google Sheets delivery. A stable team reference should not be treated as an authorization credential. Removing a member from a team is not the same as cancelling that person's registration, but an empty team should not remain. The Apps Script currently appends rows only, so later management edits are not synchronized to existing Sheet rows.

**How to apply:** Keep Postgres canonical, preserve the Sheets append on every registration including the stable `teamCode`, show the actual management PIN only in the team creator's flow, and unlink individual members rather than deleting their registration. When the last member is removed, delete that team in the same transaction. Do not use the team code as a PIN or imply that database edits/deletions update the append-only Sheet.