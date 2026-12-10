# Implementation Plan & Engineering Spec — Mahalla (EGM-Verified Final)

> **Methodology:** Superpowers (`writing-plans` + `tdd`) + Matt Pocock (`/to-tickets`) + gstack (`/plan-eng-review`) + **EGM Goldfish Verified (Rounds 1 & 2)**
> **Build Window:** Thursday, Dec 10 → Sunday, Dec 13, 2026 at 11:59 PM EST *(Mon Dec 14, 10:29 AM IST)*
> **Rule:** Zero GenAI calls. Every vertical slice passes `npm test` before moving on.

## 1. Repository Structure (Next.js App Router)

*(For **Lovable / Vite SPA**, use `react-router-dom` with `/janazah/:id`, move `/api/campaigns` and `/api/quran/fatihah` into Supabase Edge Functions, and keep `src/domain/*` and `supabase/*` identical.)*

```text
mahalla-app/
├── AGENTS.md
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Newsreader / Instrument Sans / IBM Plex Mono + BottomNav
│   │   ├── manifest.ts                 # PWA manifest (192x192, 512x512, #FAF9F5, #0F5132)
│   │   ├── page.tsx                    # Tab 1: Janazah Radar
│   │   ├── janazah/[id]/page.tsx       # Public Janazah Card + Surah Al-Fatihah + Care Plan Bridge
│   │   ├── care/page.tsx               # Tab 2: Sole-Breadwinner Care Plans, Zone Funds, Fitr & LaunchGood
│   │   ├── ledger/page.tsx             # Tab 3: Documented Sadaqah & Distribution Audit Log
│   │   ├── login/page.tsx              # Email/Password + Dual 1-Click Demo Logins (zone_rep & member)
│   │   └── api/
│   │       ├── campaigns/route.ts      # LaunchGood proxy (14m token cache + labeled fallback)
│   │       ├── quran/fatihah/route.ts  # Quran Foundation pre-live Surah 1 proxy + verified fallback
│   │       └── og/route.tsx            # Dynamic 1200x630 WhatsApp OpenGraph card
│   ├── domain/
│   │   ├── types.ts                    # Strict discriminated unions from design.md
│   │   ├── rules.ts                    # Pure functions (care status, slot math, fitr, quorum, windows)
│   │   └── rules.test.ts               # Vitest unit tests (RED -> GREEN -> REFACTOR)
│   ├── lib/
│   │   ├── supabase/client.ts
│   │   ├── supabase/server.ts
│   │   ├── launchgood.ts
│   │   ├── quran.ts
│   │   └── whatsapp.ts                 # wa.me/?text=... builder
│   └── components/
│       ├── BottomNav.tsx               # 3 tabs: Janazah | Care & Fitr | Ledger
│       ├── JanazahCard.tsx
│       ├── JanazahGuideDrawer.tsx      # Quran Foundation Surah Al-Fatihah + 4 Takbirs
│       ├── JanazahPostModal.tsx        # 15-sec form + Leaflet MapPicker + Breadwinner toggle
│       ├── MapPicker.tsx               # Dynamic import (ssr: false) + marker icon patch
│       ├── CarePlanCard.tsx            # Goal bar + claimable slot rows
│       ├── CommitSlotModal.tsx         # ₹100 / ₹500 / ₹1,000 Grocery / ₹1,500 School × 1/3/6/12m
│       ├── FitrCalculator.tsx          # Local saa' calculator
│       ├── LaunchGoodStrip.tsx         # Sadaqah Jariyah & Zakat-verified campaigns
│       ├── DistributionLogCard.tsx     # Audited zone delivery proof card
│       └── ThriveDeskTrigger.tsx       # ThriveDesk widget + persistent masjid_registrations fallback
├── supabase/
│   ├── schema.sql                      # Complete EGM Round-2 hardened schema, RPCs, triggers, RLS
│   └── seed.sql                        # Demo-pinned + relative-time seed data
└── vitest.config.ts
```

## 2. Complete EGM Round-2 Hardened SQL Schema (`supabase/schema.sql`)

Resolves every single Round-1 and Round-2 Goldfish P0: anti-privilege-escalation `profiles`, `auth.users` auto-profile trigger, scoped `toggle_janazah_rsvp` RPC, `verify_janazah_as_mosque` RPC, `BEFORE INSERT` over-claim & plan-match validation on `care_commitments`, `UNIQUE linked_janazah_id`, donor-private `public_care_commitment_feed` view, `is_demo_pinned`, and `masjid_registrations`.

```sql
-- 0. PROFILES + AUTO-PROVISIONING + ANTI-ESCALATION
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','zone_rep')),
  display_label text not null default 'Community Member',
  zone_name text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, display_label)
  values (new.id, 'member', coalesce(new.raw_user_meta_data->>'display_label', 'Community Member'))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 1. JANAZAHS
create table public.janazahs (
  id uuid primary key default gen_random_uuid(),
  deceased_name text not null check (char_length(deceased_name) between 2 and 120),
  mosque_name text not null,
  locality text not null,
  lat double precision not null,
  lng double precision not null,
  salah_anchor text not null check (
    salah_anchor in ('after_fajr','after_dhuhr','after_asr','after_maghrib','after_isha','fixed_time')
  ),
  prayer_time timestamptz not null,
  poster_url text,
  status text not null default 'reported' check (
    status in ('reported','confirmed','mosque_verified')
  ),
  verified_by_label text,
  attending_count int not null default 0 check (attending_count >= 0),
  confirmations_count int not null default 0 check (confirmations_count >= 0),
  is_demo_pinned boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.janazah_rsvps (
  janazah_id uuid not null references public.janazahs(id) on delete cascade,
  attendee_key text not null check (char_length(attendee_key) between 8 and 128),
  created_at timestamptz not null default now(),
  primary key (janazah_id, attendee_key)
);

create table public.janazah_confirmations (
  janazah_id uuid not null references public.janazahs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (janazah_id, user_id)
);

-- Safe scoped RSVP toggle RPC (prevents wiping other users' RSVPs)
create or replace function public.toggle_janazah_rsvp(target_id uuid, caller_key text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare existed boolean;
declare new_count int;
begin
  if char_length(caller_key) < 8 or char_length(caller_key) > 128 then
    raise exception 'Invalid attendee key';
  end if;
  delete from public.janazah_rsvps
  where janazah_id = target_id and attendee_key = caller_key;
  existed := found;
  if not existed then
    insert into public.janazah_rsvps (janazah_id, attendee_key)
    values (target_id, caller_key) on conflict do nothing;
  end if;
  select count(*) into new_count from public.janazah_rsvps where janazah_id = target_id;
  update public.janazahs set attending_count = new_count where id = target_id;
  return jsonb_build_object('attending', not existed, 'attending_count', new_count);
end;
$$;

-- Safe Zone Rep mosque verification RPC
create or replace function public.verify_janazah_as_mosque(target_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare rep_label text;
begin
  select display_label into rep_label
  from public.profiles where id = auth.uid() and role = 'zone_rep';
  if rep_label is null then
    raise exception 'Only verified Zone Reps can mosque-verify a Janazah';
  end if;
  update public.janazahs
  set status = 'mosque_verified', verified_by_label = rep_label
  where id = target_id;
end;
$$;

-- Prevent creator self-confirmation & never downgrade mosque_verified
create or replace function public.sync_janazah_confirmation() returns trigger
language plpgsql security definer set search_path = public as $$
declare creator uuid;
declare c_count int;
begin
  select created_by into creator from public.janazahs where id = new.janazah_id;
  if creator is not null and creator = new.user_id then
    raise exception 'Creators cannot confirm their own Janazah notice';
  end if;
  select count(*) into c_count from public.janazah_confirmations where janazah_id = new.janazah_id;
  update public.janazahs
  set
    confirmations_count = c_count,
    status = case
      when status = 'mosque_verified' then 'mosque_verified'
      when c_count >= 2 then 'confirmed'
      else 'reported'
    end
  where id = new.janazah_id;
  return new;
end;
$$;

create trigger trg_janazah_confirm
after insert on public.janazah_confirmations
for each row execute function public.sync_janazah_confirmation();

-- 2. CARE PLANS & SLOTS (Zero Recipient PII; 1:1 linked_janazah_id)
create table public.care_plans (
  id uuid primary key default gen_random_uuid(),
  anonymous_code text not null unique,
  kind text not null check (kind in ('sole_breadwinner','collective_zone_fund','zakat_ul_fitr')),
  zone_name text not null,
  trust_or_masjid_label text not null,
  household_summary text not null,
  linked_janazah_id uuid unique references public.janazahs(id) on delete set null,
  goal_amount_inr int not null check (goal_amount_inr > 0),
  committed_amount_inr int not null default 0 check (committed_amount_inr >= 0),
  status text generated always as (
    case
      when committed_amount_inr >= goal_amount_inr then 'fully_covered'
      when committed_amount_inr > 0 then 'partially_covered'
      else 'open'
    end
  ) stored,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.care_slots (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.care_plans(id) on delete cascade,
  category text not null check (
    category in ('grocery_kit','school_fees','rent_utilities','micro_pool','fitr_ration')
  ),
  title text not null,
  unit_amount_inr int not null check (unit_amount_inr >= 100),
  slots_total int not null check (slots_total > 0),
  slots_claimed int not null default 0 check (slots_claimed >= 0),
  cadence text not null default 'monthly' check (cadence in ('monthly','one_time')),
  created_at timestamptz not null default now()
);

create table public.care_commitments (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.care_plans(id) on delete cascade,
  slot_id uuid references public.care_slots(id) on delete set null,
  donor_id uuid not null references auth.users(id),
  donor_city text,
  amount_inr int not null check (amount_inr >= 100),
  months_committed int not null default 1 check (months_committed between 1 and 12),
  slots_count int not null default 1 check (slots_count >= 1),
  created_at timestamptz not null default now()
);

-- BEFORE INSERT validation: lock slot, verify plan match, reject over-claims & amount tampering
create or replace function public.validate_care_commitment() returns trigger
language plpgsql security definer set search_path = public as $$
declare s record;
begin
  if new.slot_id is not null then
    select * into s from public.care_slots where id = new.slot_id for update;
    if not found then raise exception 'Care slot not found'; end if;
    if s.plan_id <> new.plan_id then raise exception 'Slot does not belong to plan'; end if;
    if s.slots_claimed + new.slots_count > s.slots_total then
      raise exception 'Not enough open slots remaining';
    end if;
    if new.amount_inr <> s.unit_amount_inr * new.slots_count then
      raise exception 'Commitment amount must equal unit_amount_inr * slots_count';
    end if;
    if s.cadence = 'one_time' then new.months_committed := 1; end if;
  end if;
  return new;
end;
$$;

create trigger trg_validate_care_commitment
before insert on public.care_commitments
for each row execute function public.validate_care_commitment();

-- AFTER INSERT sync totals
create or replace function public.sync_care_commitment() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.slot_id is not null then
    update public.care_slots
    set slots_claimed = (select coalesce(sum(slots_count), 0) from public.care_commitments where slot_id = new.slot_id)
    where id = new.slot_id;
  end if;
  update public.care_plans
  set committed_amount_inr = (select coalesce(sum(amount_inr), 0) from public.care_commitments where plan_id = new.plan_id)
  where id = new.plan_id;
  return new;
end;
$$;

create trigger trg_sync_care_commitment
after insert on public.care_commitments
for each row execute function public.sync_care_commitment();

-- Donor-private public feed view (NEVER exposes donor_id!)
create or replace view public.public_care_commitment_feed as
select id, plan_id, slot_id, coalesce(donor_city, 'Community Donor') as donor_city,
       amount_inr, months_committed, slots_count, created_at
from public.care_commitments;

-- 3. TRANSPARENT SADAQAH DISTRIBUTION LEDGER
create table public.distribution_logs (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.care_plans(id) on delete cascade,
  month_label text not null,
  summary text not null,
  amount_disbursed_inr int not null check (amount_disbursed_inr > 0),
  verified_by_label text not null,
  proof_photo_url text,
  logged_by uuid references auth.users(id),
  logged_at timestamptz not null default now()
);

-- 4. PERSISTENT FALLBACK FOR THRIVEDESK ("Register Masjid / Zone Trust")
create table public.masjid_registrations (
  id uuid primary key default gen_random_uuid(),
  org_name text not null,
  zone_name text not null,
  contact_name text not null,
  contact_info text not null,
  notes text,
  created_at timestamptz not null default now()
);

-- 5. RLS POLICIES
alter table public.profiles enable row level security;
alter table public.janazahs enable row level security;
alter table public.janazah_rsvps enable row level security;
alter table public.janazah_confirmations enable row level security;
alter table public.care_plans enable row level security;
alter table public.care_slots enable row level security;
alter table public.care_commitments enable row level security;
alter table public.distribution_logs enable row level security;
alter table public.masjid_registrations enable row level security;

create policy "Public read profiles" on public.profiles for select using (true);
create policy "Self update profile without role change" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "Public read janazahs" on public.janazahs for select using (true);
create policy "Auth insert janazahs" on public.janazahs for insert with check (auth.uid() is not null);
create policy "Public read rsvps" on public.janazah_rsvps for select using (true);
create policy "Public read confirmations" on public.janazah_confirmations for select using (true);
create policy "Auth insert confirmation" on public.janazah_confirmations for insert with check (auth.uid() = user_id);

create policy "Public read care_plans" on public.care_plans for select using (true);
create policy "ZoneRep insert care_plans" on public.care_plans for insert with check (
  auth.uid() = created_by and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'zone_rep')
);
create policy "Public read care_slots" on public.care_slots for select using (true);
create policy "ZoneRep insert care_slots" on public.care_slots for insert with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'zone_rep')
);

create policy "Donor or ZoneRep read commitments" on public.care_commitments for select using (
  auth.uid() = donor_id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'zone_rep')
);
create policy "Auth insert commitment" on public.care_commitments for insert with check (auth.uid() = donor_id);

create policy "Public read distribution_logs" on public.distribution_logs for select using (true);
create policy "ZoneRep insert distribution_logs" on public.distribution_logs for insert with check (
  auth.uid() = logged_by and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'zone_rep')
);

create policy "Public insert masjid_registrations" on public.masjid_registrations for insert with check (true);
create policy "ZoneRep read masjid_registrations" on public.masjid_registrations for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'zone_rep')
);

-- 6. STORAGE BUCKET (5MB image limit, folder separation)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mahalla-media', 'mahalla-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "Public read media" on storage.objects for select using (bucket_id = 'mahalla-media');
create policy "Auth upload posters" on storage.objects for insert with check (
  bucket_id = 'mahalla-media' and auth.uid() is not null and (storage.foldername(name))[1] = 'posters'
);
create policy "ZoneRep upload proofs" on storage.objects for insert with check (
  bucket_id = 'mahalla-media' and (storage.foldername(name))[1] = 'proofs'
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'zone_rep')
);
```

## 3. Verified Surah Al-Fatihah Fallback Fixture (For `/api/quran/fatihah`)

Never ask an agent to generate Quranic Arabic from memory. Use `@quranjs/api` (`QF_CLIENT_ID` / `QF_CLIENT_SECRET`, Surah 1 pre-live) first, and fall back ONLY to this exact verified Uthmani + Sahih International fixture with required attribution `"Quran data provided by Quran Foundation."`:

```json
{
  "surah": "Al-Fatihah (1)",
  "attribution": "Quran data provided by Quran Foundation.",
  "verses": [
    { "key": "1:1", "arabic": "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ", "en": "In the name of Allah, the Entirely Merciful, the Especially Merciful." },
    { "key": "1:2", "arabic": "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ", "en": "[All] praise is [due] to Allah, Lord of the worlds -" },
    { "key": "1:3", "arabic": "ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ", "en": "The Entirely Merciful, the Especially Merciful," },
    { "key": "1:4", "arabic": "مَـٰلِكِ يَوْمِ ٱلدِّينِ", "en": "Sovereign of the Day of Recompense." },
    { "key": "1:5", "arabic": "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", "en": "It is You we worship and You we ask for help." },
    { "key": "1:6", "arabic": "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ", "en": "Guide us to the straight path -" },
    { "key": "1:7", "arabic": "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّالِّينَ", "en": "The path of those upon whom You have bestowed favor, not of those who have evoked [Your] anger or of those who are astray." }
  ]
}
```

## 4. Dual Demo Accounts & Non-Expiring Seed Strategy (`supabase/seed.sql`)
- **`judge@demo.app` / `BuildGood2026!`** -> `profiles.role = 'zone_rep'`, `display_label = 'Ukkadam Zone Rep · Mahalla Care Trust'`.
- **`member@demo.app` / `BuildGood2026!`** -> `profiles.role = 'member'`, `display_label = 'Coimbatore Neighbor'`.
- Seeded Janazahs are created with `created_by = <member@demo.app UUID>` and `is_demo_pinned = true` so `judge@demo.app` can click **Confirm Notice** AND **Mosque Verify** without self-confirm errors, and demo cards remain active during Dec 14–18 judging.
- Seeded Care Plans: `#CBE-06` (`sole_breadwinner`, linked 1:1 to Active Janazah 1, ₹7,000/mo goal with Grocery Kit ₹1,000, School Fees ₹1,500, Rent Share ₹500), `#ZONE-UKKADAM` (`collective_zone_fund`, ₹15,000/mo pool accepting ₹100/₹500 micro-shares), `#CBE-08` (`zakat_ul_fitr`, one-time ₹1,500 ration kit).

## 5. 3.5-Day Execution Plan (Thu Dec 10 → Sun Dec 13, 2026)
1. **Thu, Dec 10:** Repo init, Vitest TDD (`src/domain/rules.test.ts` -> `rules.ts`), run `schema.sql` + `seed.sql`, 3-tab shell (`Janazah` | `Care & Fitr` | `Ledger`), dual 1-click Demo Logins, `/api/campaigns` + `/api/quran/fatihah`.
2. **Fri, Dec 11:** Complete **Tab 1 (Janazah Radar)** + **Tab 2 (Sole-Breadwinner Care Plans, Claimable Slots, Fitr Calculator, LaunchGood Zakat API)**.
3. **Sat, Dec 12:** Complete **Tab 3 (Transparency Ledger + Zone Rep Delivery Log + `masjid_registrations` / ThriveDesk)**. **Cut-Line Check at 12:00 PM IST.** Run Impeccable `/audit`, `/quieter`, `/harden`, `/polish` pass on `390px` mobile; publish build-in-public post (**Best Social Reach**).
4. **Sun, Dec 13 (Before 11:59 PM EST / Mon 10:29 AM IST):** Record **3.5-min demo video**, verify live URL + both demo logins, submit, and freeze deployment.
