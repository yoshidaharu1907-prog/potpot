# potpot Firestore Security Specification (Phase 0)

## Data Invariants
1. A card document (`/cards/{roomId}`) must belong to an authenticated, email-verified user (`ownerId == request.auth.uid`) on creation, use server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and obey strict allowlisted enum/size schemas.
2. Only the card owner or bootstrap admin may change access flags (`isPublic`, `collabOpen`) or delete the card; collaborators may edit card content/design fields only when `collabOpen == true`, and may never alter `ownerId`, `createdAt`, `roomId`, or `isShowcase`.
3. A wish (`/cards/{roomId}/wishes/{wishId}`) cannot exist without a valid parent card (`exists()` / `get()` Master Gate) that is either `collabOpen == true` or owned by the caller, and `authorId` must equal `request.auth.uid`.
4. A presence document (`/cards/{roomId}/presence/{userId}`) must have document ID `userId == request.auth.uid` and `data.userId == request.auth.uid`, ensuring collaborators can only write their own cursor/typing/burst state.
5. No PII (`email`, `phone`, `address`) is stored in `/cards`, `/wishes`, or `/presence`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Card Create**: `{ "roomId": "evil-room", "ownerId": "anon" }` with `request.auth == null`.
2. **Unverified Email Card Create**: Valid `Card` payload with `request.auth.token.email_verified == false`.
3. **Owner Spoofing**: Card create with `ownerId: "victim-uid"` while `request.auth.uid == "attacker-uid"`.
4. **Shadow Field Injection**: Card create/update adding `{ "isVerified": true }` or `{ "adminOverride": true }`.
5. **Timestamp Spoofing**: Card create with client-forged `createdAt` not equal to `request.time`.
6. **Unauthorized Showcase Hijack**: Non-admin creating a card with `isShowcase: true`.
7. **Owner/CreatedAt Mutation**: Collaborator updating `ownerId` or `createdAt` on an existing `collabOpen` card.
8. **ID Poisoning**: Document path `/cards/../../secret` or 1.5KB junk `roomId`.
9. **Sticker Array Overflow / Type Poisoning**: `stickers` array with 25 items (`> 18`) or invalid item shape.
10. **Blanket Collection Listing**: Listing all `/cards` without filtering to `isShowcase == true` or `ownerId == request.auth.uid`.
11. **Wish Author Spoofing**: Creating `/cards/r1/wishes/w1` with `authorId: "other-user"`.
12. **Presence Hijack**: Writing to `/cards/r1/presence/other-uid` while signed in as `attacker-uid`.
