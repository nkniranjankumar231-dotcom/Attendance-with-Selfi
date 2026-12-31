-- Supabase SQL Editor में पूरा SQL एक बार चलाएँ।
create extension if not exists pgcrypto;

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references auth.users(id) on delete cascade,
  employee_email text not null,
  employee_name text not null,
  attendance_type text not null check (attendance_type in ('check_in','check_out')),
  latitude double precision not null,
  longitude double precision not null,
  gps_accuracy_m double precision,
  selfie_path text not null,
  created_at timestamptz not null default now()
);

alter table public.attendance enable row level security;

drop policy if exists "Employees can insert own attendance" on public.attendance;
create policy "Employees can insert own attendance"
on public.attendance for insert to authenticated
with check (auth.uid() = employee_id);

drop policy if exists "Employees can read own attendance" on public.attendance;
create policy "Employees can read own attendance"
on public.attendance for select to authenticated
using (auth.uid() = employee_id);

-- Admin dashboard access is not enabled by this starter.
-- Do not add a public read policy. Add a secure admin role policy only after
-- you have decided how admin identities/roles will be managed.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('attendance-selfies', 'attendance-selfies', false, 5242880, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 5242880,
allowed_mime_types = array['image/jpeg'];

drop policy if exists "Employees upload own selfies" on storage.objects;
create policy "Employees upload own selfies"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'attendance-selfies'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Employees read own selfies" on storage.objects;
create policy "Employees read own selfies"
on storage.objects for select to authenticated
using (
  bucket_id = 'attendance-selfies'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Employees delete own selfies" on storage.objects;
create policy "Employees delete own selfies"
on storage.objects for delete to authenticated
using (
  bucket_id = 'attendance-selfies'
  and (storage.foldername(name))[1] = auth.uid()::text
);
