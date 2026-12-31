create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  hotel text,
  area text not null,
  message text,
  resume_name text not null,
  resume bytea not null check (octet_length(resume) <= 2097152),
  created_at timestamptz not null default now()
);

create table if not exists partners (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  type text not null,
  name text not null,
  email text not null,
  phone text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists event_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  phone text not null,
  email text not null,
  start_date date,
  end_date date,
  destination text,
  hotel text,
  type text,
  guests integer,
  schedule text,
  message text,
  created_at timestamptz not null default now()
);

create index if not exists event_requests_created_at on event_requests (created_at desc);
create index if not exists applications_created_at on applications (created_at desc);
create index if not exists partners_created_at on partners (created_at desc);

-- Conteúdo do site. Cada item fica em "data", no formato de shared/content.ts.

create table if not exists settings (
  id boolean primary key default true check (id),
  data jsonb not null
);

create table if not exists destinations (
  slug text primary key,
  position bigint generated always as identity,
  data jsonb not null
);

create table if not exists hotels (
  slug text primary key,
  position bigint generated always as identity,
  data jsonb not null,
  destination text not null generated always as (data ->> 'destination') stored references destinations (slug)
);

-- Agenda que a página Eventos mostrava antes do formulário. Fica guardada, mas o site não usa mais.
create table if not exists events (
  slug text primary key,
  position bigint generated always as identity,
  data jsonb not null,
  hotel text generated always as (nullif(data ->> 'hotel', '')) stored
);

-- Um evento guardado não impede de apagar o hotel dele.
alter table events drop constraint if exists events_hotel_fkey;

create index if not exists hotels_destination on hotels (destination);
create index if not exists events_hotel on events (hotel);

create table if not exists photos (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  bytes bytea not null check (octet_length(bytes) <= 819200),
  created_at timestamptz not null default now()
);

-- Acesso ao admin. As senhas são cifradas pelo próprio banco (bcrypt).

create extension if not exists pgcrypto;

create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists sessions (
  token_hash text primary key,
  admin_id uuid not null references admins (id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists login_attempts (
  email text not null,
  created_at timestamptz not null default now()
);

create index if not exists login_attempts_email on login_attempts (email, created_at);
