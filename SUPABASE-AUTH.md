# Fix Supabase sign-up and login

## Fastest fix for a game

In Supabase:

1. Open Authentication → Providers → Email.
2. Disable **Confirm email**.
3. Save.
4. Under Authentication → URL Configuration, add:
   - `http://localhost:4173/tph.html`
   - `https://YOUR-VERCEL-DOMAIN/tph.html`
5. Wait a few minutes after rate-limit errors, then test again.

When confirmation is disabled, new accounts can log in immediately. When confirmation is enabled, players must confirm via email before login.

If confirmation emails are rate-limited, Supabase's built-in SMTP limit may have been reached temporarily. Connect a custom SMTP provider in Authentication → SMTP Settings for reliable production email delivery.
