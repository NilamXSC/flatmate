# Messaging and Notifications

## Messaging (implemented)
- Only mutual matches can open or send messages (server enforced).
- Messages grouped by sender/time, read receipts, typing indicator for demo replies, auto-scroll to newest.
- Mobile: full-screen list and thread; desktop (≥ 768 px): two-pane master-detail.
- Updates via polling every 2 s - see [realtime-communication](../02-architecture/realtime-communication.md).

## Notifications
| Type | Status |
|---|---|
| Unread message badge in navigation | Implemented (polls every 10 s) |
| Match celebration overlay | Implemented (in-app, at swipe time) |
| Email notifications | **Planned** - toggles stored, no email integration connected |
| Push notifications | **Planned** |
| Notifications screen | Not implemented |
