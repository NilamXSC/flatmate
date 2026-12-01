# Data Dictionary

All fields are optional at the database level; required-ness is enforced by zod in server functions. "Req." below means required **when publishing a profile**.

## Profiles
| Field | Type | Req. | Notes |
|---|---|---|---|
| id | record id | auto | |
| name | text (primary) | ✔ | 2-60 chars |
| owner | user link | auto | Signed-in user; empty for demo |
| isDemo | checkbox | auto | true for seeded demo profiles |
| username | text | ✔ | `^[a-z0-9_]{4,20}$`, reserved words blocked |
| dateOfBirth | date | ✔ | Age ≥ 18; never returned to other users |
| age | number | derived | From DOB on save |
| gender | single select | ✔ | Female / Male / Non-binary |
| occupation | text | ✔ | 2-80 chars |
| city / area | text | city ✔ | |
| budgetMin / budgetMax | number (INR) | ✔ | 0-500,000; max raised to min if lower |
| moveInDate | date | | |
| bio | long text | | ≤ 500 |
| photoUrl | url | ✔ | Uploaded image URL |
| cleanliness, guests, noiseTolerance, privacy, choreSharing | number 1-5 | ✔ | |
| sleepSchedule | select | ✔ | Early bird / Flexible / Night owl |
| cooking | select | ✔ | Daily / Sometimes / Rarely |
| diet | select | ✔ | Vegetarian / Non-vegetarian / Vegan / Eggetarian / No preference |
| smoking | select | ✔ | Never / Outside only / Yes |
| drinking | select | ✔ | Never / Socially / Regularly |
| preferredGender | select | ✔ | Any / Female / Male |
| accommodation | select | ✔ | Have a flat / Looking for a flat / Either |
| interests | multi select | | ≤ 10 |
| details | long text (JSON) | | Extended questionnaire, see below |
| settingsJson | long text (JSON) | | Privacy, notification prefs, saved filters |
| published | checkbox | | false while a draft |
| discoverable | checkbox | | Visibility toggle |
| notifyMatches / notifyMessages | checkbox | | Preference only (no sender yet) |
| lastActiveAt | datetime | auto | Updated on activity |
| termsAcceptedAt | datetime | auto | Set on first save |

`details` JSON keys (all optional, `src/lib/details.ts`): pronouns, education, institution, language, occupationType, localities[≤8], currentStatus, deposit, roomType, flatType, duration, furnishing, amenities, wakeTime, sleepTime, wfh, irregular(1-5), commonCleaning, dishesImmediately, clutterOk, bathroomImportance, parties, overnightGuests, sharedCooking, shareSupplies, **allergies (private - stripped from public views)**, okWithSmoker, alcoholAtHome, shareBelongings, guestNotice, quietTime, conflictStyle, choreSplit, choreSchedule, shareGroceries, chores[], choreMustHave, pets, prefAgeMin, prefAgeMax, prefOccupation, reqNonSmoker/reqQuiet/reqLimitedGuests/reqSharedCooking/reqClean/reqNoPets (Must/Prefer/None), idealSunday, talkOrQuiet, nonNegotiable, greatFlatmate, comfortableHome, organisedOrSpontaneous, threeThings.

`settingsJson` keys: photoVisibility (Everyone / Matches only), showAge, showVerification, showLastSeen, showOnline, notifyLikes, notifyVerification, notifySecurity, savedFilters.

## Swipes
| Field | Type | Notes |
|---|---|---|
| key | text (primary) | `<fromProfileId>_<toProfileId>`, upsert key |
| fromProfile / toProfile | link → Profiles | |
| action | select | Like / Pass / Block |
| createdAt | created time | auto |

## Messages
| Field | Type | Notes |
|---|---|---|
| body | text (primary) | 1-2000 chars |
| conversationKey | text | sorted pair of profile ids |
| sender / recipient | link → Profiles | |
| read | checkbox | set when recipient opens the thread |
| sentAt | created time | auto |
| displayTime | datetime | Demo-only: when the message becomes visible |

## Reports
| Field | Type | Notes |
|---|---|---|
| reason | text (primary) | 5-1000 chars; support requests prefixed `[Support]` |
| reporter / reportedProfile | link → Profiles | reportedProfile empty for support |
| createdAt | created time | |

## Verifications
| Field | Type | Notes |
|---|---|---|
| label | text (primary) | `<Kind> · <Name>` |
| profile | link → Profiles | |
| kind | select | Email / Phone / Identity / Address / Selfie / Background |
| status | select | Not Started / Submitted / Under Review / Verified / Rejected / Resubmission Required |
| documentType | text | e.g. Aadhaar, PAN, Passport |
| maskedReference | text | `•••• 1234` - full numbers never stored |
| evidence | attachments | Uploaded file |
| consentGivenAt | datetime | |
| reviewerNote | text | Written by reviewer |
| showOnProfile | checkbox | Badge visibility |
| submittedAt | created time | |
