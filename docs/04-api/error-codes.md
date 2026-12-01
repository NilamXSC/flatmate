# Error Codes

Errors are thrown with `ZiteError(code, message)`; the code sets the HTTP status and the message is shown to the user (toast or inline).

| Code | HTTP | Example messages (from code) |
|---|---|---|
| BAD_REQUEST | 400 | "Please finish setting up your profile first", "Please accept the terms and privacy notice", "You must be 18 or older", "Only a pass can be undone", "You can't block yourself", "Enter a valid Indian mobile number", "Please attach the document or photo" |
| UNAUTHORIZED | 401 | Raised by the platform for signed-out calls (user is redirected to sign in) |
| FORBIDDEN | 403 | "You can only message people you have matched with" |
| NOT_FOUND | 404 | "Profile not found", "Conversation not found" |
| CONFLICT | 409 | "That username is already taken", "Already verified" |
| (validation) | 400 | zod input errors, e.g. "Tell us a little more" (report reason) |
| (unexpected) | 500 | Any other error; internal details are not exposed |

`RATE_LIMITED` is not used - there is no application rate limiting.
