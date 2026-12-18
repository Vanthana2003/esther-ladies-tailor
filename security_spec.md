# Security Specification — Esther Ladies Tailor

## 1. Data Invariants
1. **Inquiry PII Isolation**: Customer phone numbers, emails, and notes in `inquiries` are never readable or listable by unauthenticated visitors or non-admin accounts. Only verified admins may `get`, `list`, or `delete` inquiries.
2. **Draft Token Integrity**: Unauthenticated visitors may only update an existing `Partial` inquiry if they provide the matching `clientDraftToken` generated on creation, and they cannot modify `followUpStatus`, `adminNotes`, `createdAt`, or `id`.
3. **Terminal / Admin Follow-Up Isolation**: Visitors cannot set `followUpStatus` to anything other than `'New'` on creation, nor can they alter `adminNotes`.
4. **Catalog & Showcase Integrity**: Public visitors can read `classes`, `gallery`, and `settings`, while only verified admins can create, update, or delete them.
5. **Temporal Integrity**: All `createdAt`, `updatedAt`, and `visitedAt` fields must equal `request.time`.
6. **Path Hardening & Size Bounds**: Every document ID matches `^[a-zA-Z0-9_-]+$` (`<= 128` chars), and every string field enforces explicit `.size()` limits.
7. **Role Management & Staff Grants**: Studio owner (`rvanthana02@gmail.com`) has full control over `/roles/{roleId}` and `/staff_access/{emailId}`. Delegated staff admins with `'roles'` + `canEdit` may only create, update, or remove lower non-system roles strictly within their own permissions (excluding `'roles'`, owner email, and self). Signed-in verified Google users may `get` their own exact `/staff_access/{email}` document.
8. **Visitor Logs & IP Restriction**: `/visitors/{visitorId}` is `get`/`list`-restricted to verified admins with `'visitors'` or `'dashboard'` access (and `delete`-restricted to `'visitors'` + `canDelete`), while unauthenticated sessions may only update `visitedPage`, `sessionDurationSec`, `pagesViewed`, `exitPage`, and `updatedAt` using the matching `clientSessionToken`.
9. **Reviews & Website Module Configs**: Public visitors can read `/reviews/{reviewId}` and `/app_configs/{configId}` (`footer`, `reviews_map`, `chatbot`), while only verified admins with module rights can create, update, or delete reviews or modify studio module configurations (`updatedAt == request.time`).
10. **AI Chatbot Conversation Log Isolation**: Visitor conversations in `/chat_logs/{chatLogId}` are never `get` or `list` readable by public visitors; only admins with `'chatbot'` module permission can inspect or delete them, and public updates require matching `clientSessionToken`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/inquiries` (PII scraping).
2. Unauthenticated `get` on `/inquiries/{id}` (PII read).
3. Unauthenticated `create` on `/inquiries/{id}` with `followUpStatus: "Converted"` (state injection).
4. Unauthenticated `create` on `/inquiries/{id}` with `isAdmin: true` shadow field.
5. Unauthenticated `update` on `/inquiries/{id}` where `existing().formStatus == "Submitted"` (tampering with submitted inquiry).
6. Unauthenticated `update` on `/inquiries/{id}` with mismatched `clientDraftToken` (IDOR draft hijack).
7. Unauthenticated `create` on `/classes/{id}` (unauthorized course injection).
8. Unauthenticated `update` on `/gallery/{id}` (unauthorized portfolio edit).
9. Authenticated non-admin `delete` on `/inquiries/{id}` (privilege escalation).
10. Admin spoof with `email_verified: false` attempting to read `/inquiries` (unverified email claim bypass).
11. Unauthenticated `create` on `/inquiries/{id}` with forged client `createdAt` not equal to `request.time`.
12. Unauthenticated `create` on `/visitors/{id}` with a 5KB `landingPath` payload (Denial of Wallet resource poisoning).
13. Authenticated non-owner `list` or `create` on `/roles/{roleId}`, or owner attempt to delete a system role (`isSystem: true`).
14. Unauthenticated `get` or `list` on `/visitors/{visitorId}` (IP/location scraping) or `update` attempting to forge `ipAddress` or `visitedAt`.
15. Unauthenticated `create`/`update` on `/reviews/{reviewId}` or `/app_configs/chatbot` (unauthorized defacement or prompt tampering).
16. Authenticated staff account calling `list` on `/staff_access` or `get` on `/staff_access/{otherEmail}` (staff email enumeration) or self-promoting `/staff_access/{ownEmail}`.
17. Authenticated staff account without `classes` module or `canDelete: false` attempting to delete `/classes/{id}`.
18. Unauthenticated visitor calling `list` or `get` on `/chat_logs/{chatLogId}` or updating another visitor's chat log with a mismatched `clientSessionToken`.
