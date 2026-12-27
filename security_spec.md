# Omtecho Wedding Cards — Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every document path not explicitly matched is rejected (`allow read, write: if false;`).
2. **Identity & Privilege Integrity**: Users cannot self-assign `role: 'admin'`, `isPaid: true`, or alter `ownerId`/`userId`/`createdAt`. Admin privilege requires verified Google email (`request.auth.token.email_verified == true`) matching the bootstrapped admin or an existing `/admins/{uid}` grant.
3. **PII Isolation**:
   - Customer email addresses live in `/users/{userId}/private/info` (strictly owner or admin read).
   - Enquiries (`phone`, `email`) and Feedback (`email`) allow strictly validated public `create` with `status == 'new'`, and restrict all reads/updates/deletes to `isAdmin()`.
   - Guest RSVPs (`phone`, `dietaryPreferences`) live under `/invitations/{invitationId}/rsvps/{rsvpId}` — readable only by the invitation owner or admin. Publicly approved wedding wishes are copied into PII-free `/invitations/{invitationId}/publicWishes/{wishId}`.
4. **Master Gate Relational Sync**:
   - Creating an RSVP requires parent `/invitations/{invitationId}` to exist with `status == 'published'` and `allowRsvp == true`.
   - Creating an Order requires parent `/invitations/{invitationId}` to exist and belong to `request.auth.uid`, with `paymentStatus == 'created'`.
5. **Temporal & Volumetric Integrity**:
   - Every `create` verifies `createdAt == request.time`.
   - Every `update` verifies `updatedAt == request.time` (where applicable), calls `isValid[Entity](incoming())`, and uses `affectedKeys().hasOnly(...)` action branches.
   - Every ID matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars) and every string has explicit `.size()` bounds.
6. **Terminal State Locking**:
   - `enquiries` with `status == 'completed'` and `feedback` with `status == 'resolved'` cannot be mutated by non-admins (and non-admins cannot update them at all).
   - `orders` with `paymentStatus == 'paid'` or `'refunded'` cannot be mutated by non-admins.
   - `ratings` are immutable after creation (only `isAdmin()` can delete).

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Assigned Admin**: `POST /users/u1` with `{ role: "admin", ... }` → DENIED.
2. **Spoofed Admin Email (unverified)**: `GET /enquiries/e1` with `email: "madhavand734@gmail.com"`, `email_verified: false` → DENIED.
3. **Shadow Field Injection on Rating**: `POST /ratings/r1` with `{ ..., isVerified: true }` → DENIED (`hasOnly` rejects ghost keys).
4. **Out-of-Range Rating**: `POST /ratings/r1` with `{ rating: 99 }` → DENIED (integer 1..5 enforced).
5. **PII Leak on Enquiries List**: Unauthenticated or customer `LIST /enquiries` → DENIED (`isAdmin()` required).
6. **PII Leak on Feedback Get**: Customer `GET /feedback/f1` → DENIED (`isAdmin()` required).
7. **PII Leak on Other User's Private Info**: User B `GET /users/userA/private/info` → DENIED.
8. **RSVP on Unpublished/Disabled Invitation**: Guest `POST /invitations/draft1/rsvps/r1` → DENIED (Master Gate rejects).
9. **Self-Marked Paid Order**: User creates `/orders/o1` with `{ paymentStatus: "paid" }` → DENIED.
10. **Self-Marked Paid Invitation**: User updates `/invitations/i1` changing `{ isPaid: true }` → DENIED.
11. **ID Poisoning**: `POST /ratings/` with 300-char doc ID containing spaces/symbols → DENIED (`isValidId` rejects).
12. **Client Timestamp Forgery**: `POST /enquiries/e1` with `createdAt: "2020-01-01T00:00:00Z"` → DENIED (`request.time` enforced).

## 3. Verification Notes
- Rules linted with `@firebase/eslint-plugin-security-rules` (zero errors required before promoting `DRAFT_firestore.rules` to `firestore.rules`).
- Deployed via `fax.DeployRules` after review.
