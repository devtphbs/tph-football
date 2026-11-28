# Tph Football multiplayer deployment

1. Create a Supabase project.
2. Run `tph-supabase-schema.sql` in Supabase SQL Editor.
3. Enable Email authentication in Supabase Authentication.
4. Put the Supabase Project URL and anon/public key in `tph-supabase-config.js`.
5. Deploy this folder to Vercel.

Club data, global players and account-linked save data will sync through Supabase. The app also works locally without credentials.

The account `hildingws2013@gmail.com` is authorised in the RLS policy to create global players.
