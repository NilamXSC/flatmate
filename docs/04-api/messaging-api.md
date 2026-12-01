# Messaging API

## getThread - GET
Input `{ "id": "<other profile id>" }`.
Checks the pair is matched and not blocked (`assertMatched`), returns visible messages (displayTime ≤ now), marks incoming messages read.
```json
{ "other": { "id": "rec…", "name": "Pranjal Kalita" },
  "typing": false,
  "messages": [ { "id": "rec…", "body": "Hi!", "sentAt": "2026-12-01T04:10:00.000Z",
                  "fromMe": true, "read": true } ] }
```
Errors: `NOT_FOUND` "Conversation not found", `FORBIDDEN` "You can only message people you have matched with".

## sendMessage - POST
Input `{ "id": "rec…", "body": "Hello" }` (trimmed, 1-2000 chars). Same authorisation. For demo recipients the server stores a scripted reply with a delayed `displayTime` and marks the sender's messages read.

There is no message edit/delete endpoint (Future enhancement).
