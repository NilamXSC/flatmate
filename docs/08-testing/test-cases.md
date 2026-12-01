# Test Cases

Status values: **Not executed** unless stated. No case is marked passed without execution.

## Authentication
| ID | Description | Preconditions | Steps | Expected result | Status |
|---|---|---|---|---|---|
| AUTH-01 | Valid registration | New email | Sign in → enter code | Account created, redirected to /onboarding | Not executed |
| AUTH-02 | Duplicate email | Existing account | Sign in with same email | Same account reused, no duplicate | Not executed |
| AUTH-03 | Invalid code | - | Enter wrong code | Platform rejects, no session | Not executed |
| AUTH-04 | Protected page signed out | Signed out | Open /dashboard | Redirect to sign-in, back after login | Not executed |
| AUTH-05 | Logout | Signed in | Settings → sign out | Session ended, redirected to / | Not executed |
| AUTH-06 | Invalid password | - | - | N/A - no passwords | Not applicable |

## Profiles
| ID | Description | Steps | Expected | Status |
|---|---|---|---|---|
| PRO-01 | Create and publish | Complete 7 steps, accept terms, publish | Profile saved, published, demo activity seeded | Not executed |
| PRO-02 | Duplicate username | Use `ananya_rao` | "Username already taken" | Not executed |
| PRO-03 | Reserved username | Use `admin` / `flatmate_x` | "This username is reserved" | Not executed |
| PRO-04 | Under 18 | DOB < 18 years ago, publish | "You must be 18 or older" | Not executed |
| PRO-05 | Missing photo | Publish without photo | "Add a profile photo" | Not executed |
| PRO-06 | Save draft | Partial data → Save draft | Saved, not discoverable | Not executed |
| PRO-07 | Edit profile | /profile → change bio → save | Updated | Not executed |
| PRO-08 | Image upload | Choose image | URL stored, preview shown | Not executed |
| PRO-09 | Hidden photo | Set Matches only; view from non-match | Photo hidden | Not executed |

## Matching
| ID | Description | Expected | Status |
|---|---|---|---|
| MAT-01 | Like | Swipes row Like; card removed | Not executed |
| MAT-02 | Pass + undo | Pass removed; card returns | Not executed |
| MAT-03 | Mutual match | Both like → match overlay, appears in Matches | Not executed (demo auto-like path only observed during development) |
| MAT-04 | Compatibility score shown | Ring + breakdown | Not executed |
| MAT-05 | Budget conflict | Non-overlapping budgets → finance low, "budgets don't overlap" | **Executed (engine)** - see CT-02 |
| MAT-06 | Location conflict | Different city → location 25 | **Executed (engine)** - CT-02 |
| MAT-07 | Gender preference conflict | Excluded from discovery | **Executed (engine)** - CT-04 |
| MAT-08 | Blocking | Block → hidden both ways, chat forbidden | Not executed |
| MAT-09 | Repeated like taps | Single Swipes row (upsert) | Not executed |

## Chat
| ID | Description | Expected | Status |
|---|---|---|---|
| CHT-01 | Send message | Appears instantly after send | Not executed |
| CHT-02 | Persistence | Reload → message present | Not executed |
| CHT-03 | Read status | Recipient opens → sender sees read | Not executed |
| CHT-04 | Unauthorised access | Open /messages/<non-match id> | FORBIDDEN error shown | Not executed |
| CHT-05 | Demo typing | Message demo → typing then reply | Not executed |

## Verification
| ID | Description | Expected | Status |
|---|---|---|---|
| VER-01 | Submit document | Status Submitted, masked ref | Not executed |
| VER-02 | No consent | Rejected | Not executed |
| VER-03 | Invalid phone | "Enter a valid Indian mobile number" | Not executed |
| VER-04 | Under review / Verified (reviewer edits DB) | Status shown; badge only on Verified | Not executed |
| VER-05 | Rejected | Status + reviewer note shown | Not executed |
| VER-06 | Permission | User cannot read others' verifications (no API exists for it) | Verified by code review |
