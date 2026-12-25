# FreshStock

English | [ภาษาไทย](README.th.md)

A Progressive Web App (PWA) for daily fresh produce inventory checking and cost analysis, built with **React + Vite + Tailwind CSS + vite-plugin-pwa + Supabase**.

## Getting Started

Requires **Node.js 20.19+** (or **22.12+**) as required by Vite 7.

```bash
cd freshstock-app
npm install
cp .env.example .env.local   # Add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
npm run build
Supabase Setup
Database Schema & RLS: Create the tables, RLS policies, and triggers according to the project specification (ensure item_prices does not include a sell column).

Enable Google OAuth: Go to Authentication > Providers > Google and enter your Client ID and Client Secret from Google Cloud.

Enable Realtime: Tables listened to by the app must be added to the Realtime publication (RLS still filters events based on user permissions):

SQL
alter publication supabase_realtime add table
  public.check_lists, public.check_items, public.check_item_edits,
  public.item_prices, public.profiles;
Configure Redirect URLs: Go to Authentication > URL Configuration and add your app URLs (e.g., http://localhost:5173 and your Vercel domain) to Redirect URLs.

Create the First Admin Profile: The app does not have a self-service profile creation page (RLS restricts creation to admins). Sign in once with Google, then run the following in the Supabase SQL Editor:

SQL
insert into public.profiles (id, display_name, role)
select id, 'Your Display Name', 'admin'
from auth.users
where email = 'your-email@example.com';
Afterward, admins can manage other users via the Users tab (note: a profiles row for each new user must still be created via the SQL Editor or Table Editor first, as the app only manages role updates and active/inactive status).

Accounts that sign in without a profile will see an "Access Not Granted" screen displaying their user ID to send to an admin.

Accounts with active = false will see an "Account Disabled" screen.

SQL for Automatic Cost Calculation (Required)
SQL
-- Flag indicating whether the cost price was auto-calculated (set to false when manually edited)
alter table public.item_prices add column if not exists auto boolean not null default false;
SQL for Summary Table (Required)
SQL
-- New columns
alter table public.check_lists add column if not exists daily_note text;
alter table public.check_items add column if not exists note text;

-- Allow owners and admins to edit daily notes
create policy lists_update on public.check_lists for update
  using (public.auth_role() in ('owner','admin'))
  with check (public.auth_role() in ('owner','admin'));

-- Restrict staff from editing notes: add note check to the guard_item_update trigger
create or replace function public.guard_item_update() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin if public.auth_role() = 'staff' and (new.list_id, new.name, new.unit, new.kg_per_unit, new.note) is distinct from (old.list_id, old.name, old.unit, old.kg_per_unit, old.note) then raise exception 'Staff can only update quantities'; end if; return new; end $$;
Project Structure
src/lib/supabase.js — Initializes the Supabase client from .env.local (shows a warning screen if unconfigured).

src/lib/api.js — All database read/write operations; converts stringified numeric values to JS numbers.

src/hooks/useAuth.js — Handles Google OAuth, loads profiles by auth.uid(), and manages auth states (signedOut, noProfile, inactive, ready).

src/hooks/useData.js — Fetches all data and reloads after every write operation.

src/lib/reducer.js — UI-only state management (selected date, active tab, unsaved drafts, modals).

src/lib/analytics.js, groups.js, pending.js, dates.js — Pure logic (cost calculations, produce grouping, Thailand timezone handling).

src/components/AppShell.jsx — Assembles UI data and actions.

Notes
UI-level permissions use PERMS in src/lib/constants.js, while actual enforcement happens via Supabase RLS.

Unsaved quantity edits (Drafts) are stored in memory and will be lost on page refresh.

Edit history loads the latest 2,000 records, and the full list reloads on every change. This works well for small shops; if data grows significantly, consider limiting the loaded date range.

iOS does not support SVG for apple-touch-icon. Add a public/apple-touch-icon.png (180×180 px).

Always run npm install and npm run build locally to verify the build and live Supabase connection before deploying.