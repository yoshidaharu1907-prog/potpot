# potpot Firestore Security Specification (Phase 0)

## Data Invariants
1. A card document (`/cards/{roomId}`) must pass `isValidId(roomId)` and `isValidCard()`, use server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and either belong to a verified user (`ownerId == request.auth.uid`) or be an open public guest card (`ownerId == 'guest' && isPublic == true && collabOpen == true && isShowcase == false`).
2. Only the card owner or bootstrap admin may change access flags (`isPublic`, `collabOpen`) or delete the card; collaborators and guests may edit card content/design fields only when `isPublic == true && collabOpen == true`, and may never alter `ownerId`, `createdAt`, `roomId`, or `isShowcase`.
3. A wish (`/cards/{roomId}/wishes/{wishId}`) cannot exist without a valid parent card (`exists()` / `get()` Master Gate) that is public and open (`isPublic == true && collabOpen == true`) for guest messages (`authorId == 'guest'`) or accessible to the verified author (`authorId == request.auth.uid`).
4. A presence document (`/cards/{roomId}/presence/{userId}`) must match either `request.auth.uid` (verified user) or `guest_*` on an open public card (`isPublic == true && collabOpen == true`).
5. No PII (`email`, `phone`, `address`) is stored in `/cards`, `/wishes`, or `/presence`.
