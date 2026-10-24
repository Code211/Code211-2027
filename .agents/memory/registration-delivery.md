---
name: Registration delivery
description: Durable decision for where Code211 registration submissions are sent.
---

Code211 registrations and teams use PostgreSQL as the source of truth, while each new registration is also appended to Google Sheets. Registration requests go through the app API, reference a team by ID, and are capacity-checked transactionally. By organizer choice, the Apps Script `teamCode` field carries the four-digit management PIN, so spreadsheet readers can use team controls. Removing one person from a team unassigns them but keeps their registration. If that was the final member, delete the now-empty team.

**Why:** The organizer wants PostgreSQL-backed team/registration management and continued Google Sheets delivery, and explicitly chose to put the management PIN in the sheet. Spreadsheet access therefore also exposes team-management access. Removing a member from a team is not the same as cancelling that person's registration, but an empty team should not remain. The Apps Script currently appends rows only, so later management edits/deletions are not synchronized to existing Sheet rows.

**How to apply:** Keep Postgres canonical and append every new registration to Sheets with `teamCode` set to the four-digit PIN. Keep the PIN out of public listings and APIs that don't need it. Unlink individual members rather than deleting registrations; when the last member is removed, delete that team in the same transaction. Do not imply that database edits/deletions update the append-only Sheet.