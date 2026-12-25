-- Only for a separate, empty platform database. Run as its server-side owner.
begin;
create schema if not exists studio_platform;
revoke all on schema studio_platform from public;
create table if not exists studio_platform.stores (
  id text primary key,
  document jsonb not null,
  check (document ? 'version' and document->'studio'->>'slug' is not null
    and document->'studio'->>'slug'=id)
);
revoke all on studio_platform.stores from public;
alter table studio_platform.stores enable row level security;
commit;
