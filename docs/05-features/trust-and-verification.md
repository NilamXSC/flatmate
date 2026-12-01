# Trust and Verification

> Flatmate does **not** integrate with any identity provider, SMS gateway, DigiLocker, UIDAI or police verification service. All non-email verification is **manual review** of user-submitted evidence by a workspace editor.

## Verification kinds
| Kind | What the user provides | How it is verified |
|---|---|---|
| Email | Nothing extra | Automatically Verified - proven by the emailed sign-in code |
| Phone | Indian mobile number (format check only) | **No OTP is sent.** Reviewer decides manually |
| Identity | Document photo + type (e.g. Aadhaar, PAN, Passport, Voter ID, Driving licence) + optional reference | Manual review |
| Address | Address proof (e.g. utility bill, rental agreement, DigiLocker-downloaded record) | Manual review |
| Selfie | Selfie photo | Manual comparison by reviewer |
| Background | Evidence such as a police verification certificate | Manual review - the app performs no background check |

## Status lifecycle
```mermaid
stateDiagram-v2
  [*] --> NotStarted
  NotStarted --> Submitted: user submits with consent
  Submitted --> UnderReview: reviewer (DB UI)
  UnderReview --> Verified: reviewer
  UnderReview --> Rejected: reviewer
  UnderReview --> ResubmissionRequired: reviewer
  ResubmissionRequired --> Submitted: user resubmits
  Rejected --> Submitted: user resubmits
  Submitted --> [*]: user withdraws (record deleted)
```

| Term | Meaning in Flatmate |
|---|---|
| Uploaded | File stored via `useUpload`; URL known to the client |
| Submitted | Verification record created with status Submitted |
| Under review | Reviewer set status manually |
| Verified | Reviewer set status Verified - **only then** does a badge appear |

Uploading Aadhaar, PAN, a selfie or a police certificate does **not** verify anything automatically.

## Data minimisation and consent
- Explicit consent checkbox required (`consent: true`); timestamp stored.
- Only the **last 4 characters** of a reference number are stored (`•••• 1234`).
- Users can hide badges or withdraw a submission at any time.
- See [document-handling](../06-security/document-handling.md) for access and retention limits.
