-- Table des exercices (liste maîtresse par utilisateur)
-- À exécuter dans le SQL Editor du projet Supabase.

create table if not exists public.exercices (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  nom text not null,
  type text not null check (type in ('musculation', 'cardio', 'yoga')),
  zones jsonb,
  created_at timestamptz not null default now()
);

-- Zones du corps entraînées par l'exercice (tableau JSON de clés).
-- Nullable : les lignes existantes sans zones reçoivent des valeurs par
-- défaut côté application selon le nom de l'exercice.
alter table public.exercices
  add column if not exists zones jsonb;

-- Migrer la contrainte pour accepter 'yoga' sur les tables existantes
alter table public.exercices
  drop constraint if exists exercices_type_check;

alter table public.exercices
  add constraint exercices_type_check check (type in ('musculation', 'cardio', 'yoga'));

alter table public.exercices enable row level security;

drop policy if exists "exercices_select_propre" on public.exercices;
create policy "exercices_select_propre" on public.exercices
  for select using (auth.uid() = user_id);

drop policy if exists "exercices_insert_propre" on public.exercices;
create policy "exercices_insert_propre" on public.exercices
  for insert with check (auth.uid() = user_id);

drop policy if exists "exercices_update_propre" on public.exercices;
create policy "exercices_update_propre" on public.exercices
  for update using (auth.uid() = user_id);

drop policy if exists "exercices_delete_propre" on public.exercices;
create policy "exercices_delete_propre" on public.exercices
  for delete using (auth.uid() = user_id);

-- Les anciennes séances contenaient seance_code ; on retire la colonne
-- (les données ne sont pas conservées, cf. refactor).
alter table public.sessions drop column if exists seance_code;
