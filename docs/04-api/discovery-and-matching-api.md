# Discovery and Matching API

## listDiscover - GET
Input (all optional except offset default 0):
```json
{ "city": "Guwahati", "locality": "Zoo Road", "maxBudget": 10000, "gender": "Female",
  "ageMin": 20, "ageMax": 30, "occupation": "Student", "moveBy": "2027-01-15",
  "accommodation": "Have a flat", "roomType": "Private room", "nonSmoker": true,
  "petFriendly": true, "minClean": 3, "quiet": true, "fewGuests": true,
  "minScore": 70, "sort": "compatibility", "offset": 0 }
```
Response:
```json
{ "items": [ { "id": "rec…", "name": "Bidisha Das", "city": "Guwahati",
  "budgetMin": 6000, "budgetMax": 9000, "photoUrl": "https://…",
  "compat": { "overall": 86, "chores": 90, "routine": 75, "confidence": 70,
              "strengths": ["overlapping budgets"], "differences": [] } } ],
  "total": 7, "nextOffset": null }
```
Error: `BAD_REQUEST` "Please finish setting up your profile first".

## getPerson - GET
`{ "id": "rec…" }` → profile card + `myAction` (Like/Pass/Block/null) + `matched`, or `null` if missing, blocked, or hidden and not matched.

## swipe - POST
`{ "id": "rec…", "action": "Like" | "Pass" }` → `{ "matched": true, "score": 91 }`.
Upserts Swipes row `me_other`. Demo profiles like back automatically when score ≥ 62 and hard rules pass. Error: `NOT_FOUND`.

## undoPass - POST
`{ "id": "rec…" }` - deletes the caller's Pass on that profile. Error: `BAD_REQUEST` "Only a pass can be undone".

## listLikedMe - GET
Profiles that liked the caller and have not been answered (excluding blocked).

## listMatches - GET
Mutual matches with `lastMessage { body, sentAt, fromMe }` and `unread`, sorted by latest message.

## unmatch / blockProfile / unblockProfile - POST
`{ "id": "rec…" }`. Unmatch sets own swipe to Pass; block sets it to Block (hides both ways); unblock deletes a Block row. Blocking self → `BAD_REQUEST`.

## reportProfile - POST
`{ "id": "rec…", "reason": "Asked for money upfront" }` (5-1000 chars). Creates a Report and blocks.

## listBlocked - GET
`[{ "id", "name", "photoUrl" }]`.

## getDashboard - GET
Counts (matches, likedMe, unread, likesSent), top picks, and a profile-completion checklist.
