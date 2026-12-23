# Security Specification — Intimate Sangjit RSVP

## Data Invariants
1. Unauthenticated guests may ONLY `create` documents in `/rsvps/{rsvpId}` with strict schema validation, bounded string sizes, `syncedToSheet == false`, and `createdAt == request.time`.
2. Guests may NEVER `get`, `list`, `update`, or `delete` any `/rsvps/{rsvpId}` document (no guest PII scraping).
3. `status == 'Tidak Hadir'` must have `guestCount == 0`; `status == 'Hadir'` must have `guestCount in [1, 2]`.
4. Only the verified host (`request.auth.token.email == 'bryanjonathan.r@gmail.com'` AND `request.auth.token.email_verified == true`) can read, list, mark `syncedToSheet: true`, or delete RSVPs.
5. `createdAt`, `fullName`, `status`, `guestCount`, `message`, and `timestamp` are immutable on `/rsvps/{rsvpId}` updates.
6. Only the verified host can access `/settings/host`; no `list` access is granted on `/settings`.
7. No shadow fields or oversized IDs/strings are permitted on any collection.

## Dirty Dozen Test Payloads (Must All Be Rejected)
1. Guest attempts `list` on `/rsvps`.
2. Guest attempts `get` on `/rsvps/abc123`.
3. Guest creates `/rsvps/abc123` with extra shadow field `{ isAdmin: true }`.
4. Guest creates `/rsvps/abc123` with `syncedToSheet: true`.
5. Guest creates `/rsvps/abc123` with client-forged `createdAt` instead of `request.time`.
6. Guest creates `/rsvps/abc123` with `status: 'Tidak Hadir'` and `guestCount: 2`.
7. Guest creates `/rsvps/abc123` with `status: 'Hadir'` and `guestCount: 5`.
8. Guest creates `/rsvps/abc123` with 200-char `fullName` (exceeds 120).
9. Guest creates `/rsvps/bad$id!` with invalid characters in document ID.
10. Signed-in user with `email == 'bryanjonathan.r@gmail.com'` but `email_verified: false` tries to list `/rsvps`.
11. Host attempts to update `/rsvps/abc123` modifying immutable `fullName`.
12. Guest attempts to read or write `/settings/host`.
