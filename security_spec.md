# Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied (`allow read, write: if false`).
2. **Path Variable Hardening**: Every document ID path variable (`settingId`, `serviceId`, `testimonialId`, `userId`, `enquiryId`, `quotationId`, `messageId`) must pass `isValidId(id)` (`<= 128`, `^[a-zA-Z0-9_-]+$`) on single-doc operations.
3. **No Self-Assigned Admin Privileges**: A customer cannot create or update their `role` field to `'admin'`, nor can any non-admin write to `/admins/{userId}`.
4. **PII Isolation**: Customer profiles (`/customers/{userId}`), `/enquiries/{enquiryId}`, `/quotations/{quotationId}`, and `/contactMessages/{messageId}` contain PII (`email`, `phone`, `message`). Blanket `isSignedIn()` reads/lists are strictly forbidden.
   - `/customers/{userId}`: `get` only by `isOwner(userId) || isAdmin()`, `list` only by `isAdmin()`.
   - `/enquiries/{enquiryId}` and `/quotations/{quotationId}`: `get` and `list` only by `isAdmin()` or verified owner (`resource.data.customerUid == request.auth.uid` or verified `resource.data.email == request.auth.token.email`).
   - `/contactMessages/{messageId}`: `get` and `list` only by `isAdmin()`.
5. **Initial Workflow State & Immutable Fields**:
   - Newly created enquiries must start with `status == 'New'`, `adminResponse == ''`, `respondedBy == ''`, `createdAt == request.time`, `updatedAt == request.time`.
   - Newly created quotations must start with `status == 'New'`, `quotedAmount == ''`, `adminNotes == ''`, `createdAt == request.time`, `updatedAt == request.time`.
   - Newly created contact messages must start with `status == 'Unread'`, `createdAt == request.time`, `updatedAt == request.time`.
   - `createdAt` and `referenceNumber` are immutable on update.
6. **Terminal State Locking**: Once an enquiry reaches `'Completed'` or `'Rejected'` (or a quotation reaches `'Approved'` or `'Declined'`), non-admin updates are blocked. Only admins may modify status or responses.
7. **Strict Key & Size Guards**: Every `create` enforces `hasAll` + `hasOnly` (no shadow fields) and `.size()` limits on every string and bounded array.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Enquiry Create**: Adding `{ isAdminApproved: true }` to `/enquiries/{id}` -> DENIED (`hasOnly` check).
2. **Privilege Escalation on Customer Create**: Creating `/customers/{uid}` with `{ role: 'admin' }` -> DENIED (`role == 'customer'`).
3. **Privilege Escalation on Customer Update**: Updating `/customers/{uid}` to `{ role: 'admin' }` -> DENIED (`role` immutable for non-admins).
4. **Unverified Admin Email Spoof**: Setting `request.auth.token.email = 'erimiposioluwaajala@gmail.com'` with `email_verified = false` -> DENIED (`email_verified == true` required).
5. **Blanket Customer List Scrape**: Non-admin user querying `/customers` -> DENIED (`allow list: if isAdmin()`).
6. **Cross-Customer Enquiry Read**: Signed-in Customer A attempting `get` on Customer B's enquiry -> DENIED.
7. **Status Shortcutting on Enquiry Create**: Visitor creating `/enquiries/{id}` with `status: 'Completed'` -> DENIED (`status == 'New'`).
8. **Fake Admin Response Injection**: Visitor creating `/enquiries/{id}` with `adminResponse: 'Approved free service'` -> DENIED (`adminResponse == ''`).
9. **Client Timestamp Forgery**: Creating an enquiry with `createdAt` set to a past client timestamp -> DENIED (`createdAt == request.time`).
10. **Document ID Poisoning**: Creating `/enquiries/` with a 500-char ID or invalid characters (`../bad`) -> DENIED (`isValidId`).
11. **Denial-of-Wallet Oversized String**: Sending a 50KB `subject` or 5MB `message` -> DENIED (`size() <= 200` / `<= 4000`).
12. **Non-Admin Service Catalog Tampering**: Signed-in customer attempting to create/delete `/services/{id}` -> DENIED (`isAdmin()`).
