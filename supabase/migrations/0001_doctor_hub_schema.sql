create extension if not exists "pgcrypto";

do $$
begin
  create type public.user_role as enum ('patient', 'doctor', 'assistant', 'admin', 'super_admin');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.specialization_type as enum ('allopathic', 'homeopathic', 'herbal');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.payment_status as enum ('pending', 'pending_verification', 'verified', 'rejected');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.gender_type as enum ('male', 'female', 'other', 'prefer_not_to_say');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role public.user_role not null default 'patient',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  name text not null,
  age integer,
  gender public.gender_type,
  phone text,
  address text,
  created_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  specialization public.specialization_type not null,
  disease_tags text[] not null default '{}'::text[],
  experience integer not null default 0,
  rating numeric(3,2) not null default 0,
  clinic_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null unique references public.doctors(id) on delete cascade,
  name text not null,
  location text not null,
  address text not null,
  created_at timestamptz not null default now()
);

do $$
begin
  alter table public.doctors
    add constraint doctors_clinic_id_fkey
    foreign key (clinic_id) references public.clinics(id) on delete set null;
exception
  when duplicate_object then null;
end $$;

create table if not exists public.assistants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  clinic_id uuid references public.clinics(id) on delete set null,
  assigned_doctor_id uuid references public.doctors(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.doctor_schedules (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  date date not null,
  time time not null,
  status public.appointment_status not null default 'pending',
  payment_status public.payment_status not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists appointments_patient_id_idx on public.appointments(patient_id);
create index if not exists appointments_doctor_id_idx on public.appointments(doctor_id);
create index if not exists appointments_date_idx on public.appointments(date);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  amount numeric(10,2) not null check (amount >= 0),
  screenshot_url text not null,
  verified boolean not null default false,
  verified_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  content text not null,
  pdf_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.medical_history (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_id uuid references public.doctors(id) on delete set null,
  notes text not null,
  attachments_url text,
  created_at timestamptz not null default now()
);

create index if not exists medical_history_patient_id_idx on public.medical_history(patient_id);

create or replace function public.sync_auth_user_to_public_users()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, role)
  values (
    new.id,
    new.email,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'patient')
  )
  on conflict (id) do update
  set email = excluded.email,
      updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.sync_auth_user_to_public_users();

create or replace function public.prevent_update_or_delete()
returns trigger
language plpgsql
as $$
begin
  raise exception 'This table is append-only and cannot be updated or deleted.';
end;
$$;

drop trigger if exists prescriptions_immutable on public.prescriptions;
create trigger prescriptions_immutable
  before update or delete on public.prescriptions
  for each row execute procedure public.prevent_update_or_delete();

drop trigger if exists medical_history_immutable on public.medical_history;
create trigger medical_history_immutable
  before update or delete on public.medical_history
  for each row execute procedure public.prevent_update_or_delete();

create or replace function public.auto_history_from_prescription()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.medical_history (patient_id, doctor_id, notes, attachments_url)
  values (
    new.patient_id,
    new.doctor_id,
    'Prescription issued: ' || left(new.content, 500),
    new.pdf_url
  );
  return new;
end;
$$;

drop trigger if exists on_prescription_created on public.prescriptions;
create trigger on_prescription_created
  after insert on public.prescriptions
  for each row execute procedure public.auto_history_from_prescription();

create or replace function public.current_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select u.role
  from public.users u
  where u.id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(public.current_role() in ('admin', 'super_admin'), false)
$$;

create or replace function public.is_doctor()
returns boolean
language sql
stable
as $$
  select coalesce(public.current_role() = 'doctor', false)
$$;

create or replace function public.is_assistant()
returns boolean
language sql
stable
as $$
  select coalesce(public.current_role() = 'assistant', false)
$$;

create or replace function public.current_patient_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id
  from public.patients p
  where p.user_id = auth.uid()
    and public.current_role() = 'patient'
$$;

create or replace function public.current_doctor_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select d.id
  from public.doctors d
  where d.user_id = auth.uid()
    and public.current_role() = 'doctor'
$$;

create or replace function public.is_doctor_of_patient(target_patient_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.appointments a
    where a.patient_id = target_patient_id
      and a.doctor_id = public.current_doctor_id()
  )
$$;

create or replace function public.is_assistant_for_doctor(target_doctor_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.assistants a
    where a.user_id = auth.uid()
      and public.current_role() = 'assistant'
      and a.assigned_doctor_id = target_doctor_id
  )
$$;

alter table public.users enable row level security;
alter table public.patients enable row level security;
alter table public.doctors enable row level security;
alter table public.clinics enable row level security;
alter table public.assistants enable row level security;
alter table public.doctor_schedules enable row level security;
alter table public.appointments enable row level security;
alter table public.payments enable row level security;
alter table public.prescriptions enable row level security;
alter table public.medical_history enable row level security;

drop policy if exists "users_read_own_or_admin" on public.users;
create policy "users_read_own_or_admin"
on public.users for select
using (
  auth.uid() = id or public.is_admin()
);

drop policy if exists "users_manage_by_admin" on public.users;
create policy "users_manage_by_admin"
on public.users for all
using (public.is_admin() or auth.uid() = id)
with check (public.is_admin() or auth.uid() = id);

drop policy if exists "patients_self_or_admin" on public.patients;
create policy "patients_self_or_admin"
on public.patients for select
using (
  auth.uid() = user_id
  or public.is_admin()
  or public.is_doctor_of_patient(id)
  or exists (
    select 1 from public.assistants a
    where a.user_id = auth.uid()
      and a.assigned_doctor_id in (
        select ap.doctor_id from public.appointments ap where ap.patient_id = public.patients.id
      )
  )
);

drop policy if exists "patients_self_insert" on public.patients;
create policy "patients_self_insert"
on public.patients for insert
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "patients_self_update" on public.patients;
create policy "patients_self_update"
on public.patients for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "patients_admin_delete" on public.patients;
create policy "patients_admin_delete"
on public.patients for delete
using (public.is_admin());

drop policy if exists "doctors_public_read" on public.doctors;
create policy "doctors_public_read"
on public.doctors for select
using (true);

drop policy if exists "doctors_self_or_admin_write" on public.doctors;
create policy "doctors_self_or_admin_write"
on public.doctors for insert
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "doctors_self_or_admin_update" on public.doctors;
create policy "doctors_self_or_admin_update"
on public.doctors for update
using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "doctors_admin_delete" on public.doctors;
create policy "doctors_admin_delete"
on public.doctors for delete
using (public.is_admin());

drop policy if exists "clinics_public_read" on public.clinics;
create policy "clinics_public_read"
on public.clinics for select
using (true);

drop policy if exists "clinics_doctor_or_admin_write" on public.clinics;
create policy "clinics_doctor_or_admin_write"
on public.clinics for all
using (public.is_admin() or exists(select 1 from public.doctors d where d.id = public.clinics.doctor_id and d.user_id = auth.uid()))
with check (public.is_admin() or exists(select 1 from public.doctors d where d.id = public.clinics.doctor_id and d.user_id = auth.uid()));

drop policy if exists "assistants_admin_or_self" on public.assistants;
create policy "assistants_admin_or_self"
on public.assistants for select
using (public.is_admin() or auth.uid() = user_id);

drop policy if exists "assistants_admin_write" on public.assistants;
create policy "assistants_admin_write"
on public.assistants for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "assistants_admin_delete" on public.assistants;
create policy "assistants_admin_delete"
on public.assistants for delete
using (public.is_admin());

drop policy if exists "doctor_schedules_doctor_or_admin" on public.doctor_schedules;
create policy "doctor_schedules_doctor_or_admin"
on public.doctor_schedules for all
using (public.is_admin() or doctor_id = public.current_doctor_id())
with check (public.is_admin() or doctor_id = public.current_doctor_id());

drop policy if exists "appointments_patient_or_related_read" on public.appointments;
create policy "appointments_patient_or_related_read"
on public.appointments for select
using (
  public.is_admin()
  or patient_id = public.current_patient_id()
  or doctor_id = public.current_doctor_id()
  or exists(select 1 from public.assistants a where a.user_id = auth.uid() and a.assigned_doctor_id = public.appointments.doctor_id)
);

drop policy if exists "appointments_patient_insert" on public.appointments;
create policy "appointments_patient_insert"
on public.appointments for insert
with check (
  patient_id = public.current_patient_id()
  and (public.is_admin() or auth.uid() is not null)
);

drop policy if exists "appointments_doctor_assistant_admin_update" on public.appointments;
create policy "appointments_doctor_assistant_admin_update"
on public.appointments for update
using (
  public.is_admin()
  or patient_id = public.current_patient_id()
  or doctor_id = public.current_doctor_id()
  or exists(select 1 from public.assistants a where a.user_id = auth.uid() and a.assigned_doctor_id = public.appointments.doctor_id)
)
with check (
  public.is_admin()
  or patient_id = public.current_patient_id()
  or doctor_id = public.current_doctor_id()
  or exists(select 1 from public.assistants a where a.user_id = auth.uid() and a.assigned_doctor_id = public.appointments.doctor_id)
);

drop policy if exists "payments_select_own_or_assistant_or_admin" on public.payments;
create policy "payments_select_own_or_assistant_or_admin"
on public.payments for select
using (
  public.is_admin()
  or patient_id = public.current_patient_id()
  or exists(select 1 from public.assistants a join public.appointments ap on ap.doctor_id = a.assigned_doctor_id where a.user_id = auth.uid() and ap.id = public.payments.appointment_id)
);

drop policy if exists "payments_patient_insert" on public.payments;
create policy "payments_patient_insert"
on public.payments for insert
with check (patient_id = public.current_patient_id());

drop policy if exists "payments_assistant_verify_update" on public.payments;
create policy "payments_assistant_verify_update"
on public.payments for update
using (public.is_admin() or exists(select 1 from public.assistants a join public.appointments ap on ap.doctor_id = a.assigned_doctor_id where a.user_id = auth.uid() and ap.id = public.payments.appointment_id))
with check (public.is_admin() or exists(select 1 from public.assistants a join public.appointments ap on ap.doctor_id = a.assigned_doctor_id where a.user_id = auth.uid() and ap.id = public.payments.appointment_id));

drop policy if exists "prescriptions_select_related" on public.prescriptions;
create policy "prescriptions_select_related"
on public.prescriptions for select
using (
  public.is_admin()
  or patient_id = public.current_patient_id()
  or doctor_id = public.current_doctor_id()
);

drop policy if exists "prescriptions_doctor_insert" on public.prescriptions;
create policy "prescriptions_doctor_insert"
on public.prescriptions for insert
with check (doctor_id = public.current_doctor_id() or public.is_admin());

drop policy if exists "history_select_related" on public.medical_history;
create policy "history_select_related"
on public.medical_history for select
using (
  public.is_admin()
  or patient_id = public.current_patient_id()
  or doctor_id = public.current_doctor_id()
  or exists(select 1 from public.assistants a where a.user_id = auth.uid() and a.assigned_doctor_id = public.medical_history.doctor_id)
);

drop policy if exists "history_doctor_insert" on public.medical_history;
create policy "history_doctor_insert"
on public.medical_history for insert
with check (
  doctor_id = public.current_doctor_id()
  or public.is_admin()
  or (patient_id = public.current_patient_id() and doctor_id is null)
);

do $$
begin
  alter publication supabase_realtime add table public.appointments;
exception
  when undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.payments;
exception
  when undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.prescriptions;
exception
  when undefined_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.medical_history;
exception
  when undefined_object then null;
end $$;

insert into storage.buckets (id, name, public)
values
  ('payment-screenshots', 'payment-screenshots', false),
  ('medical-reports', 'medical-reports', false),
  ('prescriptions-pdf', 'prescriptions-pdf', false)
on conflict (id) do nothing;

create policy "payment screenshots upload"
on storage.objects for insert
to authenticated
with check (bucket_id = 'payment-screenshots' and split_part(name, '/', 1) = auth.uid()::text);

create policy "medical reports upload"
on storage.objects for insert
to authenticated
with check (bucket_id = 'medical-reports' and split_part(name, '/', 1) = auth.uid()::text);

create policy "prescriptions upload by doctor"
on storage.objects for insert
to authenticated
with check (bucket_id = 'prescriptions-pdf' and split_part(name, '/', 1) = auth.uid()::text);
