# Threat Model

| Threat | Controls implemented | Residual risk |
|---|---|---|
| Account takeover | Passwordless codes (no password reuse); platform sessions | Compromised email inbox = compromised account |
| Username impersonation | Reserved words (admin, support, official, flatmate*…), lowercase normalisation | Look-alike usernames (e.g. `ananya_rao1`) possible |
| Duplicate accounts | One profile per login | Multiple emails → multiple accounts; no phone/ID uniqueness |
| Unauthorised profile access | Server-side `toView` mapping; private fields stripped; block checks | Public fields visible to any signed-in member |
| Message leakage | `assertMatched` on read/send; conversation key from server-side ids | Workspace editors can read messages |
| Document leakage | Masked references; evidence not exposed to members | Upload URLs not access-controlled |
| Fake verification claims | Badges only from reviewer-set Verified status | Reviewer error; forged documents not detected |
| Spam & harassment | Match-gated chat, block, report, unmatch | No rate limit, no automated moderation |
| Malicious uploads | Files hosted on separate upload domain | No scanning |
| Insecure API access | `signedInFn` + zod on every function; no public routes | No rate limiting; open signup |
| Race on username | App-level check | No DB unique constraint |
