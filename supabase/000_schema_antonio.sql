-- ============================================================
-- Antonio Padellista CRM — Schema Supabase
-- Incolla questo file nel SQL Editor di Supabase ed esegui.
-- supabase.com → tuo progetto → SQL Editor → New Query → Esegui
-- ============================================================

-- ── Estensioni ───────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Profili utente ───────────────────────────────────────────
-- Si sincronizza automaticamente con auth.users al signup
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  plan       text not null default 'free',
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;
create policy "profiles_owner" on public.profiles
  for all using (auth.uid() = id);

-- Trigger: crea il profilo automaticamente ad ogni nuovo signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, plan)
  values (new.id, 'free')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Clienti (allievi padel) ──────────────────────────────────
-- goal   → stato abbonamento: 'attivo' | 'scaduto' | 'nessuno'
-- level  → livello padel: 'principiante' | 'intermedio' | 'avanzato'
-- monthly_fee → numero lezioni mensili
-- phone  → telefono
create table if not exists public.clients (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  name         text not null,
  email        text,
  phone        text,
  birth_date   date,
  goal         text,        -- abbonamento: attivo / scaduto / nessuno
  level        text,        -- livello padel
  status       text not null default 'attivo',
  monthly_fee  numeric,     -- lezioni/mese
  start_date   date,
  avatar       text,
  created_at   timestamptz default now()
);
alter table public.clients enable row level security;
create policy "clients_owner" on public.clients
  for all using (auth.uid() = user_id);

-- ── Piani allenamento ────────────────────────────────────────
-- Mantenuto per compatibilità con il codice base (portale cliente)
create table if not exists public.workout_plans (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  name          text not null,
  exercises     jsonb default '[]',
  share_token   text unique default gen_random_uuid()::text,
  day_labels    jsonb,
  supplements   jsonb,
  rest_seconds  integer,
  days_per_week integer default 3,
  total_weeks   integer default 12,
  active        boolean default true,
  created_at    timestamptz default now()
);
alter table public.workout_plans enable row level security;
create policy "plans_owner" on public.workout_plans
  for all using (auth.uid() = user_id);
create policy "plans_public_read" on public.workout_plans
  for select using (share_token is not null);

-- ── Log esercizi ─────────────────────────────────────────────
create table if not exists public.exercise_logs (
  id              uuid primary key default gen_random_uuid(),
  workout_plan_id uuid not null references public.workout_plans(id) on delete cascade,
  exercise_id     text not null,
  week_number     integer not null,
  weight          numeric,
  reps            text,
  note            text,
  logged_at       timestamptz default now()
);
alter table public.exercise_logs enable row level security;
create policy "logs_via_plan" on public.exercise_logs
  for all using (
    exists (
      select 1 from public.workout_plans p
      where p.id = workout_plan_id
      and (p.user_id = auth.uid() or p.share_token is not null)
    )
  );

-- ── Note per cliente ─────────────────────────────────────────
create table if not exists public.notes (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  content    text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.notes enable row level security;
create policy "notes_owner" on public.notes
  for all using (auth.uid() = user_id);

-- ── Fasi (bulk/cut) ──────────────────────────────────────────
create table if not exists public.phases (
  id               uuid primary key default gen_random_uuid(),
  client_id        uuid not null references public.clients(id) on delete cascade,
  user_id          uuid not null references auth.users(id) on delete cascade,
  name             text not null,
  type             text not null default 'custom',
  start_date       date,
  end_date         date,
  target_calories  integer,
  target_weight    numeric,
  completed        boolean default false,
  created_at       timestamptz default now()
);
alter table public.phases enable row level security;
create policy "phases_owner" on public.phases
  for all using (auth.uid() = user_id);

-- ── Misurazioni corporee ──────────────────────────────────────
create table if not exists public.body_measurements (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  date       date not null,
  weight     numeric,
  body_fat   numeric,
  chest      numeric,
  waist      numeric,
  hips       numeric,
  arms       numeric,
  legs       numeric,
  created_at timestamptz default now()
);
alter table public.body_measurements enable row level security;
create policy "measurements_owner" on public.body_measurements
  for all using (auth.uid() = user_id);

-- ── Piani dieta ───────────────────────────────────────────────
create table if not exists public.diet_plans (
  id           uuid primary key default gen_random_uuid(),
  client_id    uuid not null references public.clients(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  calories     integer not null default 2000,
  calories_max integer,
  protein      integer not null default 150,
  protein_max  integer,
  carbs        integer not null default 200,
  carbs_max    integer,
  fat          integer not null default 70,
  fat_max      integer,
  meals        text,
  notes        text,
  active       boolean default true,
  created_at   timestamptz default now()
);
alter table public.diet_plans enable row level security;
create policy "diets_owner" on public.diet_plans
  for all using (auth.uid() = user_id);

-- ── Intake forms ──────────────────────────────────────────────
create table if not exists public.intake_forms (
  id           uuid primary key default gen_random_uuid(),
  trainer_id   uuid not null references auth.users(id) on delete cascade,
  token        text unique default gen_random_uuid()::text,
  label        text not null,
  status       text default 'pending',
  response     jsonb,
  submitted_at timestamptz,
  created_at   timestamptz default now()
);
alter table public.intake_forms enable row level security;
create policy "intake_owner" on public.intake_forms
  for all using (auth.uid() = trainer_id);
create policy "intake_public_submit" on public.intake_forms
  for update using (token is not null);

-- ── RPC portale cliente ───────────────────────────────────────
-- Usato da /app/cliente/[token]/page.tsx
create or replace function public.get_portal_data(p_token text)
returns jsonb language plpgsql security definer as $$
declare
  v_plan  public.workout_plans%rowtype;
  v_logs  jsonb;
  v_diets jsonb;
begin
  select * into v_plan
  from public.workout_plans
  where share_token = p_token
  limit 1;

  if not found then
    return jsonb_build_object('error', 'not_found');
  end if;

  select jsonb_agg(row_to_json(l)) into v_logs
  from public.exercise_logs l
  where l.workout_plan_id = v_plan.id;

  select jsonb_agg(row_to_json(d)) into v_diets
  from public.diet_plans d
  where d.client_id = v_plan.client_id
    and d.active = true;

  return jsonb_build_object(
    'plan',  row_to_json(v_plan),
    'logs',  coalesce(v_logs, '[]'),
    'diets', coalesce(v_diets, '[]')
  );
end;
$$;

-- ── RPC upsert log (usato dal logbook) ───────────────────────
create or replace function public.upsert_exercise_log(
  p_token       text,
  p_exercise_id text,
  p_week        integer,
  p_weight      numeric,
  p_reps        text,
  p_note        text
) returns jsonb language plpgsql security definer as $$
declare
  v_plan_id uuid;
  v_log_id  uuid;
begin
  select id into v_plan_id
  from public.workout_plans
  where share_token = p_token
  limit 1;

  if v_plan_id is null then
    raise exception 'Plan not found';
  end if;

  insert into public.exercise_logs
    (workout_plan_id, exercise_id, week_number, weight, reps, note, logged_at)
  values
    (v_plan_id, p_exercise_id, p_week, p_weight, p_reps, p_note, now())
  on conflict do nothing
  returning id into v_log_id;

  if v_log_id is null then
    update public.exercise_logs
    set weight = p_weight, reps = p_reps, note = p_note, logged_at = now()
    where workout_plan_id = v_plan_id
      and exercise_id = p_exercise_id
      and week_number = p_week
    returning id into v_log_id;
  end if;

  return jsonb_build_object('id', v_log_id);
end;
$$;

-- ============================================================
-- FINE SCHEMA
-- Dopo l'esecuzione:
-- 1. Vai su Authentication → Settings → abilita Email Auth
-- 2. Copia URL e ANON_KEY da Settings → API
-- 3. Aggiungili come env vars su Vercel
-- ============================================================
