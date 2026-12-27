-- Only for brutal-studio-platform, after platform.sql.
begin;
grant usage on schema studio_platform to service_role;
grant select, insert, update on studio_platform.stores to service_role;

create function public.studio_list() returns setof text language sql stable security invoker
set search_path = '' as $$
  select id from studio_platform.stores order by id;
$$;
create function public.studio_read(store_id text) returns jsonb language sql stable security invoker
set search_path = '' as $$
  select document from studio_platform.stores where id=store_id;
$$;
create function public.studio_save(store_id text, prior bigint, doc jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  if (doc->>'version')::bigint is distinct from prior+1 or prior<0 then return false; end if;
  if prior=0 then
    insert into studio_platform.stores(id,document) values(store_id,doc) on conflict do nothing;
  else
    update studio_platform.stores set document=doc where id=store_id and (document->>'version')::bigint=prior;
  end if;
  return found;
end;
$$;
revoke all on function public.studio_list(), public.studio_read(text), public.studio_save(text,bigint,jsonb) from public, anon, authenticated;
grant execute on function public.studio_list(), public.studio_read(text), public.studio_save(text,bigint,jsonb) to service_role;
commit;
