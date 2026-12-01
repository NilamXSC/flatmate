# Profile API

## checkUsername - GET
Checks format, reserved words and availability.
Request: `{ "username": "ankita_s" }` (max 40)
Response: `{ "ok": true, "message": "Username available" }` or `{ "ok": false, "message": "Username already taken" }`.

## getMe - GET
Returns the caller's own profile (full view including private details, email, DOB, settings) or `null` when no profile exists.
```json
{ "id": "rec…", "name": "Ankita", "username": "ankita_s", "email": "user@example.com",
  "dateOfBirth": "2002-04-10", "published": true, "discoverable": true,
  "settings": { "photoVisibility": "Everyone" }, "details": { "localities": ["Zoo Road"] } }
```

## saveProfile - POST
Saves a draft or publishes.
```json
{ "profile": { "name": "Ankita", "username": "ankita_s", "...": "..." },
  "publish": true, "acceptTerms": true }
```
- `publish: true` → full `profileSchema` validation; `false` → partial validation (empty strings ignored).
- First save requires `acceptTerms: true`.
- Publishing triggers one-time demo activity seeding.
Response: `{ "id": "rec…" }`
Errors: `BAD_REQUEST` (first validation message, e.g. "You must be 18 or older"), `CONFLICT` ("That username is already taken").

## deleteMyProfile - POST
No input. Deletes the caller's swipes (both directions), messages (sent and received), verification records, then the profile. Reports and the platform login account are **not** deleted.
