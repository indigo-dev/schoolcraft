# SchoolCraft Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every unmatched path in `/databases/{database}/documents` is denied for read and write.
2. **Verified-User Enforcement & Owner Isolation**: Every read and write requires a verified Firebase Auth user (`email_verified == true`). Private learner profiles (`/users/{userId}/profiles/{profileId}`) are strictly readable and writable only by their owner (`request.auth.uid == userId`). No PIN or password hashes are stored.
3. **Master Gate Relational Sync**: Profiles under `/users/{userId}/profiles/{profileId}` require `/users/{userId}` to exist with `ownerId == request.auth.uid`. Active highscore writes under `/leaderboard_s3/{entryId}` require the referenced profile to exist, belong to `request.auth.uid`, and match `incoming().username` (anti-impersonation).
4. **Public Non-PII Highscore & Locked Legacy Collections**: `/leaderboard_s3/{entryId}` stores only game handle (`username`), `xp`, `level` (1..99), `emeralds`, `streakDays`, `totalCorrect`, `achievementIds`, `currentCup`, and `isPublic == true`. Deprecated `/leaderboard` and `/leaderboard_s2` disallow all creates/updates and allow read/delete only for the entry owner or verified admin cleanup.
5. **Immutable Identity & Server Timestamps**: `ownerId`, `profileId`, `username`, and `createdAt` cannot change after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
6. **Deep Schema, Date & Bounded Array Validation**: Nested structures (`avatarConfig`, `equippedItems`, `dailyChallengeStats`, `lernwoerterGroups`) enforce strict key allowlists, hex color/token regexes, ISO date format (`YYYY-MM-DD`), bounded arrays/maps, and `totalCorrect <= totalAnswered`.

## 2. The "Dirty Dozen" Attack Payloads (All Expected: PERMISSION_DENIED)
1. **Unauthenticated Write**: Creating `/leaderboard_s3/p1` with `auth == null`.
2. **Unverified Email Access**: Creating `/users/u1` or reading `/leaderboard_s3/e1` with `email_verified == false`.
3. **Identity Spoofing**: User `u1` creating `/users/u1/profiles/p1` with `ownerId: "u2"`.
4. **Cross-Tenant Profile Read**: User `u2` reading `/users/u1/profiles/p1`.
5. **Shadow / Ghost Field Injection**: Updating `/leaderboard_s3/u1_p1` with an extra field `isAdmin: true`.
6. **PII / Credential Injection**: Creating `/leaderboard_s3/u1_p1` with `displayName` or `/users/u1/profiles/p1` with legacy `passwordHash`.
7. **ID Poisoning**: Creating `/leaderboard_s3/<invalid-id$%>` violating `isValidId`.
8. **Immutable Field Tampering**: Updating `/users/u1/profiles/p1` to alter `username`, `createdAt`, or `ownerId`.
9. **Client Timestamp Forgery**: Creating `/users/u1` with a past client timestamp instead of `request.time`.
10. **Array Exhaustion**: Updating `/users/u1/profiles/p1` with 35 items in `achievementIds` (max 30).
11. **Value & Invariant Poisoning**: Updating `/users/u1/profiles/p1` with `totalCorrect > totalAnswered` or invalid hex color in `avatarConfig`.
12. **Legacy Collection Write & Cross-Owner Hijack**: Creating in locked `/leaderboard/{id}` or user `u2` updating/deleting user `u1`'s `/leaderboard_s3/u1_p1`.
