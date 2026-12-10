-- MAT AI persistent, atomic guest + IP request quotas.
-- Apply this migration in the Supabase SQL Editor before enabling the API.

create table if not exists public.mat_ai_rate_limits (
  scope text not null check (scope in ('guest', 'ip')),
  subject text not null,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0),
  primary key (scope, subject)
);

alter table public.mat_ai_rate_limits enable row level security;
revoke all on table public.mat_ai_rate_limits from public, anon, authenticated, service_role;

create or replace function public.mat_ai_consume_rate_limit(
  p_guest_id uuid,
  p_ip_hash text,
  p_guest_limit integer default 12,
  p_guest_window_seconds integer default 900,
  p_ip_limit integer default 50,
  p_ip_window_seconds integer default 86400
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_guest_started timestamptz;
  v_guest_count integer;
  v_ip_started timestamptz;
  v_ip_count integer;
  v_retry_guest integer := 0;
  v_retry_ip integer := 0;
begin
  -- Only the server-side Supabase service_role JWT may invoke this privileged RPC.
  if coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') <> 'service_role' then
    raise exception 'Not authorized to consume MAT AI quota' using errcode = '42501';
  end if;

  if p_guest_id is null
     or p_ip_hash is null
     or p_ip_hash !~ '^[a-f0-9]{64}$'
     or p_guest_limit < 1
     or p_ip_limit < 1
     or p_guest_window_seconds < 1
     or p_ip_window_seconds < 1 then
    raise exception 'Invalid MAT AI rate limit arguments';
  end if;

  -- Stable lock order makes concurrent guest/IP checks atomic without deadlocks.
  perform pg_advisory_xact_lock(hashtextextended('mat-ai:guest:' || p_guest_id::text, 0));
  perform pg_advisory_xact_lock(hashtextextended('mat-ai:ip:' || p_ip_hash, 0));

  insert into public.mat_ai_rate_limits(scope, subject, window_started_at, request_count)
  values ('guest', p_guest_id::text, v_now, 0)
  on conflict (scope, subject) do nothing;

  insert into public.mat_ai_rate_limits(scope, subject, window_started_at, request_count)
  values ('ip', p_ip_hash, v_now, 0)
  on conflict (scope, subject) do nothing;

  select window_started_at, request_count
    into v_guest_started, v_guest_count
    from public.mat_ai_rate_limits
   where scope = 'guest' and subject = p_guest_id::text
   for update;

  select window_started_at, request_count
    into v_ip_started, v_ip_count
    from public.mat_ai_rate_limits
   where scope = 'ip' and subject = p_ip_hash
   for update;

  if v_now >= v_guest_started + make_interval(secs => p_guest_window_seconds) then
    v_guest_started := v_now;
    v_guest_count := 0;
  end if;

  if v_now >= v_ip_started + make_interval(secs => p_ip_window_seconds) then
    v_ip_started := v_now;
    v_ip_count := 0;
  end if;

  if v_guest_count >= p_guest_limit then
    v_retry_guest := greatest(1, ceil(extract(epoch from (v_guest_started + make_interval(secs => p_guest_window_seconds) - v_now)))::integer);
  end if;

  if v_ip_count >= p_ip_limit then
    v_retry_ip := greatest(1, ceil(extract(epoch from (v_ip_started + make_interval(secs => p_ip_window_seconds) - v_now)))::integer);
  end if;

  if v_retry_guest > 0 or v_retry_ip > 0 then
    return jsonb_build_object(
      'allowed', false,
      'retry_after_seconds', greatest(v_retry_guest, v_retry_ip)
    );
  end if;

  update public.mat_ai_rate_limits
     set window_started_at = v_guest_started, request_count = v_guest_count + 1
   where scope = 'guest' and subject = p_guest_id::text;

  update public.mat_ai_rate_limits
     set window_started_at = v_ip_started, request_count = v_ip_count + 1
   where scope = 'ip' and subject = p_ip_hash;

  return jsonb_build_object('allowed', true, 'retry_after_seconds', 0);
end;
$$;

revoke all on function public.mat_ai_consume_rate_limit(uuid, text, integer, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.mat_ai_consume_rate_limit(uuid, text, integer, integer, integer, integer) to service_role;

notify pgrst, 'reload schema';

-- Schedule periodic cleanup with Supabase Cron if enabled:
-- delete from public.mat_ai_rate_limits
-- where window_started_at < now() - interval '2 days';
