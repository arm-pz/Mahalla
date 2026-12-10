---
name: DB invariants live in server code
description: Why the spec's SQL triggers/RPCs were not created and where their rules must be enforced
---
The spec (docs/spec/implementation.md) defines triggers and RPCs for over-claim rejection, self-confirm block, status promotion and role protection. They are enforced in API-server transactions with row locks, not in SQL.

**Why:** Replit publishing syncs tables and constraints to production but not functions or triggers, so SQL-side rules would silently vanish in production.

**How to apply:** any new write path touching commitments, confirmations, RSVPs or roles must re-check these rules inside a transaction. Demo data must also be seeded from server startup, not a SQL file, for the same reason.
