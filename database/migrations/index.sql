-- Active: 1797493900261@@127.0.0.1@5432@demo-ssp

create table if not exists users (
  id bigint generated always as identity primary key,

  uuid uuid not null unique default gen_random_uuid(),

  username varchar(255) not null,

  email varchar(255) not null,

  password_hash varchar(255) not null,

  enabled boolean not null default true,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now(),

  created_by bigint references users(id),
  updated_by bigint references users(id),

  deleted_at timestamptz,
  deleted_by bigint references users(id),

  constraint users_email_lowercase check (email = lower(email))
);

create unique index if not exists users_email_unique on users(email) where deleted_at is null;
create unique index if not exists users_username_unique on users(username) where deleted_at is null;

create table if not exists user_permissions (
  user_id bigint not null references users(id) on delete cascade,

  permission varchar(255) not null,

  primary key (user_id, permission)
);

