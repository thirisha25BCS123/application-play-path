# Supabase PostgreSQL Setup

1. Create a Supabase project and open the **SQL Editor**.
2. Paste and execute [`schema.sql`](./schema.sql).
3. Copy your Project URL and `anon` key into both:
   - `Source-Code/.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`)
   - `Source-Code/backend/.env` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`)

All tables enforce **Row Level Security (RLS)** so each authenticated parent (`auth.uid()`) can only read or modify their own children, milestones, observations, and activity records.
