# Security Specification & Payload-First TDD

## 1. Data Invariants
1. A `TeacherProfile` at `/users/{userId}` can only be read or modified by its owner (`request.auth.uid == userId`) or a verified admin. Users cannot self-assign `role: "admin"` on create or mutate `role` on update.
2. `SignatureAssets` at `/users/{userId}/signatureAssets/{assetId}` must belong to an existing parent user document (`/users/{userId}`), have `ownerId == request.auth.uid`, and cap each data URL string at `160000` characters to prevent resource exhaustion.
3. A `TeachingModule` at `/modules/{moduleId}` must have `ownerId == request.auth.uid`, immutable `ownerId` and `createdAt`, server-verified timestamps (`request.time`), and `allow list` strictly scoped by `resource.data.ownerId == request.auth.uid` (or `isAdmin()`).
4. Once a `TeachingModule` reaches `status == "final"`? Users can still unfinalize or update via explicit action branches or admin override, OR we support explicit action branches (`edit_content`, `toggle_status`). Let's ensure `final` locks direct content mutation unless toggled back or admin, or explicitly guards allowed keys! Even better: keep `status` transition explicit (`draft` <-> `final` via `toggle_status`, and content edits allowed when `existing().status == 'draft'`, plus `isAdmin()` override).
5. All IDs (`userId`, `assetId`, `moduleId`) must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\\-]+$`, length `<= 128`).
6. Verified email (`request.auth.token.email_verified == true`) is required for all writes and admin checks.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create on `/modules/mod1`**: `{ ownerId: "anon", ... }` -> Denied (`request.auth == null`).
2. **Identity Spoofing on `/modules/mod2`**: Authenticated as `userA`, sending `ownerId: "userB"` -> Denied (`incoming().ownerId == request.auth.uid`).
3. **Self-Assigned Admin Role on `/users/userA`**: Sending `role: "admin"` during profile creation -> Denied (`incoming().role == "teacher"`).
4. **Privilege Escalation Update on `/users/userA`**: Updating `role` from `"teacher"` to `"admin"` -> Denied (`affectedKeys().hasOnly(...)` excludes `role`).
5. **Shadow Field Injection on `/modules/mod3`**: Adding `isVerified: true` alongside valid fields -> Denied (`keys().hasOnly(...)`).
6. **Email Spoofing Admin Access**: Email matches `ppgema2025@gmail.com` with `email_verified: false` -> Denied (`email_verified == true`).
7. **PII Cross-User Read on `/users/userB`**: `userA` attempting `get` on `/users/userB` -> Denied (PII isolation).
8. **Unscoped List Query on `/modules`**: `userA` listing `/modules` without matching `ownerId` -> Denied (`resource.data.ownerId == request.auth.uid`).
9. **Resource Poisoning via Long ID**: Creating `/modules/${'a'.repeat(300)}` -> Denied (`isValidId` length `<= 128`).
10. **Payload Size Exhaustion on `SignatureAssets`**: Sending `kepsekDataUrl` of 300,000 chars -> Denied (`size() <= 160000`).
11. **Client Timestamp Forgery**: Sending `createdAt` different from `request.time` -> Denied (`incoming().createdAt == request.time`).
12. **Orphaned Subcollection Write**: Creating `/users/userA/signatureAssets/default` when `/users/userA` does not exist -> Denied (`exists(/databases/$(database)/documents/users/$(userId))`).
