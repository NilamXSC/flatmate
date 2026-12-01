# Realtime Communication

Flatmate does **not** use WebSockets or server-sent events. "Realtime" behaviour is achieved by **short-interval polling** with TanStack Query `refetchInterval`:

| Surface | Interval |
|---|---|
| Open chat thread | 2 s |
| Matches/conversation list | 5 s |
| Unread badge in navigation | 10 s |

**Typing indicator:** only for demo profiles. When a member messages a demo profile, the server stores a scripted reply with a future `displayTime` (2.5-6 s ahead). `getThread` hides messages whose `displayTime` is in the future and returns `typing: true` while any exist.

**Read receipts:** `getThread` marks the caller's visible incoming messages `read = true`; the sender sees this on the next poll.

Diagram: [../11-diagrams/messaging-flow.mmd](../11-diagrams/messaging-flow.mmd). Planned: WebSocket/Durable-Object based delivery to replace polling.
