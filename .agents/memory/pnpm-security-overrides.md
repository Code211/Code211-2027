---
name: pnpm security overrides
description: Where dependency override rules must live for the pnpm version used by this workspace.
---

**Rule:** Put pnpm dependency security overrides in the root package manifest's `pnpm.overrides` field.

**Why:** Rebuilding the lockfile with the workspace's installed pnpm 9.15.9 did not apply package overrides defined only in `pnpm-workspace.yaml`; the same overrides in the root package manifest were applied.

**How to apply:** When a transitive vulnerable version persists after updating its parent, check the installed pnpm version's override location, rebuild the lockfile, and verify the resolved versions with a fresh dependency audit.
