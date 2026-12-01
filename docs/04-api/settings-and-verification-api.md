# Settings and Verification API

## updateSettings - POST
```json
{ "discoverable": true, "notifyMatches": true, "notifyMessages": false,
  "settings": { "photoVisibility": "Matches only", "showAge": false,
                "showLastSeen": false, "savedFilters": { "city": "Pune" } } }
```
`settings` is merged into existing `settingsJson`.

## reportProblem - POST
`{ "message": "…" }` (10-2000 chars) → Reports row prefixed `[Support]`.

## listMyVerifications - GET
Returns one entry per kind (Email, Phone, Identity, Address, Selfie, Background):
```json
[ { "kind": "Email", "status": "Verified", "documentType": "Sign-in code",
    "masked": "", "note": "", "submittedAt": "…", "hasEvidence": false, "showOnProfile": true },
  { "kind": "Identity", "status": "Not Started", "...": "..." } ]
```
If the platform reports `emailVerified` and no Email record exists, one is created as Verified (email ownership is proven by the sign-in code).

## submitVerification - POST
```json
{ "kind": "Identity", "documentType": "Aadhaar", "reference": "1234 5678 9012",
  "evidenceUrl": "https://uploads.zite.com/…", "consent": true }
```
- Phone: `reference` must match `^(\+91)?[6-9]\d{9}$` - no OTP is sent.
- Other kinds require `evidenceUrl`.
- Only `•••• 9012` is stored. Status becomes **Submitted**.
Errors: `BAD_REQUEST` (invalid mobile, missing evidence, no consent), `CONFLICT` "Already verified".

## withdrawVerification - POST
`{ "kind": "Identity" }` - deletes the record (and its attachment reference).

## setVerificationVisibility - POST
`{ "kind": "Identity", "show": false }` - hides/shows the badge.

Reviewer actions (Under Review / Verified / Rejected / Resubmission Required, reviewer notes) have **no API**; they are performed directly in the Zite Database UI.
