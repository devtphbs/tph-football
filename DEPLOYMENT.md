# Nordic 10 deployment

## Multiplayer setup with Supabase

1. Create a Supabase project.
2. Open the SQL editor and run `supabase-schema.sql`.
3. In Authentication, enable Email/Password sign-in.
4. Copy the Project URL and public anon key.
5. Put both values in `supabase-config.js`.
6. Deploy the `app` folder to Vercel.

The public club data is shared and readable by every account. Each authenticated account may create one club. A created club replaces North Harbor and all of that AI team's player setup. Every club starts with €5.0 million and a 68 squad rating.

## Vercel

From the `app` folder:

```text
npx vercel
```

No framework configuration is required because this is a static website.
