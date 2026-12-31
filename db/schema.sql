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

create index if not exists applications_created_at on applications (created_at desc);
create index if not exists partners_created_at on partners (created_at desc);
