# Authentication Flow

Diagram: [../11-diagrams/authentication-flow.mmd](../11-diagrams/authentication-flow.mmd)

```mermaid
sequenceDiagram
  actor U as Visitor
  participant App as /_app layout
  participant Auth as Zite Auth
  U->>App: open protected page
  App->>Auth: redirect (loginHref) if no user
  U->>Auth: email + one-time code
  Auth-->>App: session cookie, return URL
  App->>App: getMe() - no profile? go to /onboarding
```

- Enabled method: **email code** only (no passwords, no Google/SSO configured).
- The app is in **external** access mode; signup is open (anyone with an email can create an account).
- Session handling, code delivery and sign-out are platform features; the app calls `logout()` from `zitejs/auth`.
- Authorisation is done per server function - see [authentication-and-authorization](../06-security/authentication-and-authorization.md).
