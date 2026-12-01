# Registration and Login

| Step | What happens | Implemented by |
|---|---|---|
| 1 | Visitor clicks "Get started" / "Sign in" on the landing page | `routes/index.tsx` |
| 2 | Platform sign-in page asks for an email | Zite Auth |
| 3 | A one-time code is emailed; user enters it | Zite Auth |
| 4 | Returned to the app with a session | Zite Auth |
| 5 | No profile → `/onboarding`; otherwise `/dashboard` | `_app.tsx` |

- **Registration = first sign-in.** There is no separate sign-up form.
- **Passwords:** none. "Password creation", "invalid password" and "forgot password" do not apply.
- **Username** is chosen during onboarding, not at sign-in.
- **Duplicate email:** one platform account per email; signing in again reuses it.
- **Sign out:** Settings → sign out (`logout()`).

Demo profiles cannot be logged into - see [accounts-and-credentials](../07-development/accounts-and-credentials.md).
