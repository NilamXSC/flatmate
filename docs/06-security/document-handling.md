# Document Handling

1. User picks a file in the verification dialog; it is uploaded from the browser via `useUpload` and a permanent URL is returned.
2. `submitVerification` stores the URL as an attachment, the document type, a masked reference (last 4 chars) and consent time.
3. Reviewer opens the Verifications table in the Zite Database UI, inspects the evidence and sets the status/note.

## Controls
- Consent required; full document numbers never stored.
- Evidence is never returned to other users; the owner sees only status and `hasEvidence`.
- Withdraw deletes the verification record.

## Residual risks (honest)
- Uploaded file URLs are long and unguessable but **not access-controlled**: anyone holding the URL can open it.
- Withdrawing or deleting removes the database record; deletion of the underlying stored file is not confirmed by the app.
- No malware scanning or file-type enforcement beyond the browser picker.
- No automated retention/purge after review.
