# BLAST Security Specification (Payload-First Security TDD)

## 1. Data Invariants
1. **Strict Owner Isolation**: Every `/users/{userId}` document and every document inside `/users/{userId}/decisions/{decisionId}` or `/users/{userId}/tasks/{taskId}` is strictly owned by `request.auth.uid == userId` and requires either `request.auth.token.email_verified == true` (Google / verified Email+Password) or an SMS-verified Firebase Phone token (`sign_in_provider == 'phone'` with `phone_number`) for writes.
2. **No Cross-User Listing or PII Leakage**: `/users` cannot be listed (`allow list: if false`). Subcollection `list` operations strictly bind the parent path wildcard via `isOwner(userId)` (`request.auth.uid == userId`).
3. **Path-to-Payload Identity & ID Integrity**: Every `DecisionRecord` and `WorkspaceTask` must match `incoming().ownerId == userId` and `incoming().id == documentId`, with all IDs validated against `^[a-zA-Z0-9_\-]+$` and bounded to `<= 128` chars.
4. **Immutable Audit Fields & Server Timestamps**: `uid`, `ownerId`, `id`, and `createdAt` are immutable after creation. Both `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
5. **No Shadow / Ghost Fields**: Strict `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update reject any unexpected fields.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated Read**: `GET /users/user_a/decisions/dec_1` with `auth == null`.
2. **Cross-Tenant Read**: `GET /users/user_a/decisions/dec_1` authenticated as `user_b`.
3. **User Collection Scrape**: `LIST /users` authenticated as `user_a`.
4. **Unverified Email Write**: `CREATE /users/user_a` where `auth.token.email_verified == false`.
5. **Identity Spoofing on Create**: `CREATE /users/user_a/decisions/dec_1` as `user_b` or with `ownerId: "user_b"`.
6. **Ghost Field Injection (Shadow Update)**: `CREATE /users/user_a` or `UPDATE /users/user_a/decisions/dec_1` containing `{ isAdmin: true }`.
7. **Timestamp Forgery**: `CREATE /users/user_a/tasks/task_1` with client-supplied past timestamp instead of `request.time`.
8. **Immutable Field Mutation**: `UPDATE /users/user_a/decisions/dec_1` attempting to modify `ownerId` or `createdAt`.
9. **Oversized ID Poisoning**: `CREATE /users/user_a/decisions/<200_char_id>` violating `isValidId()`.
10. **Invalid Enum Injection**: `CREATE /users/user_a/decisions/dec_1` with `kind: "arbitrary_exec"`.
11. **Oversized String Exhaustion**: `CREATE /users/user_a/decisions/dec_1` with `title` > 200 characters or `summary` > 2000 characters.
12. **Orphaned Subcollection Write**: `CREATE /users/user_a/decisions/dec_1` when `/users/user_a` profile does not exist.
