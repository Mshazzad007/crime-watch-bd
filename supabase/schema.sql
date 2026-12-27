-- ============================================================================
-- Crime Watch BD — Supabase PostgreSQL Schema, RLS, RPCs, and Storage Setup
-- ============================================================================
-- Run this script once in your Supabase project's SQL Editor.
-- Safe to re-run key parts? Designed for fresh setup; review before re-running
-- on an existing database.
-- ============================================================================

-- Extensions
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Sequences for readable human-friendly codes
-- ----------------------------------------------------------------------------
create sequence if not exists public.admin_code_seq start with 101;
create sequence if not exists public.report_code_seq start with 1;
create sequence if not exists public.audit_log_code_seq start with 1;

-- ----------------------------------------------------------------------------
-- 2. Tables
-- ----------------------------------------------------------------------------

-- Admin & Super Admin profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  admin_code text unique not null default ('ADM-' || nextval('public.admin_code_seq')::text),
  name text not null,
  email text unique not null,
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  division_scope text not null default 'ALL' check (
    division_scope in ('ALL', 'BD10', 'BD20', 'BD30', 'BD40', 'BD45', 'BD50', 'BD55', 'BD60')
  ),
  scope_label text not null default 'সারা বাংলাদেশ',
  status text not null default 'Active' check (status in ('Active', 'Paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Citizen Incident Reports
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  report_code text unique not null default (
    'RPT-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.report_code_seq')::text, 4, '0')
  ),
  tracking_id text unique not null,
  title text not null,
  category text not null,
  description text not null,
  division_id text not null default '',
  division_name text not null default 'অজানা',
  district_id text not null default '',
  district_name text not null default 'অজানা',
  upazila_id text not null default '',
  upazila_name text not null default 'অজানা',
  location_text text not null default 'সুনির্দিষ্ট এলাকা উল্লেখিত নয়',
  time_precision text not null default 'exact' check (time_precision in ('exact', 'approximate', 'unknown')),
  incident_date date,
  incident_time text,
  approximate_time_of_day text,
  approximate_time_details text,
  time_label text not null default 'অজানা',
  evidence_summary text not null default 'কোনো অতিরিক্ত মন্তব্য নেই',
  status text not null default 'New Report' check (
    status in ('New Report', 'In Review', 'Reviewed', 'Published', 'Unpublished', 'Refused')
  ),
  status_note text not null default '',
  victim_safe_confirmed boolean not null default false,
  updated_by text not null default 'নাগরিক দাখিল পোর্টাল',
  updated_by_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reports_status on public.reports(status);
create index if not exists idx_reports_division_id on public.reports(division_id);
create index if not exists idx_reports_tracking_id on public.reports(tracking_id);
create index if not exists idx_reports_created_at on public.reports(created_at desc);

-- Evidence attachments metadata
create table if not exists public.report_attachments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  type text not null check (type in ('image', 'video', 'document')),
  file_name text not null,
  file_size text not null default '',
  format text not null default '',
  caption text,
  storage_bucket text not null default 'report-evidence',
  storage_path text,
  external_src text,
  document_title text,
  document_lines jsonb,
  exif_stripped boolean not null default false,
  publish_safe boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_report_attachments_report_id on public.report_attachments(report_id);
create index if not exists idx_report_attachments_storage_path on public.report_attachments(storage_path);

-- Immutable Audit Log
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  log_code text unique not null default ('LOG-' || lpad(nextval('public.audit_log_code_seq')::text, 4, '0')),
  action text not null check (
    action in ('created', 'paused', 'resumed', 'deleted', 'status_changed', 'attachment_toggled', 'submitted')
  ),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  target text not null,
  details text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);
create index if not exists idx_audit_logs_action on public.audit_logs(action);

-- ----------------------------------------------------------------------------
-- 3. Timestamp Trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_reports_updated_at on public.reports;
create trigger trg_reports_updated_at
  before update on public.reports
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Security Helper Functions (Non-recursive RLS checks)
-- ----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.role from public.profiles p where p.id = auth.uid();
$$;

create or replace function public.current_user_status()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.status from public.profiles p where p.id = auth.uid();
$$;

create or replace function public.current_user_division_scope()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.division_scope from public.profiles p where p.id = auth.uid();
$$;

create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'Active'
      and p.role in ('admin', 'super_admin')
  );
$$;

create or replace function public.is_active_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'Active'
      and p.role = 'super_admin'
  );
$$;

create or replace function public.can_moderate_division(p_division_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'Active'
      and (
        p.role = 'super_admin'
        or (
          p.role = 'admin'
          and (
            p.division_scope = 'ALL'
            or p.division_scope = coalesce(p_division_id, '')
          )
        )
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 5. Enable Row Level Security (RLS) & Policies
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.report_attachments enable row level security;
alter table public.audit_logs enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_super" on public.profiles;
create policy "profiles_select_own_or_super"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_active_super_admin());

drop policy if exists "profiles_super_insert" on public.profiles;
create policy "profiles_super_insert"
  on public.profiles for insert
  to authenticated
  with check (public.is_active_super_admin());

drop policy if exists "profiles_super_update" on public.profiles;
create policy "profiles_super_update"
  on public.profiles for update
  to authenticated
  using (public.is_active_super_admin())
  with check (public.is_active_super_admin());

drop policy if exists "profiles_super_delete" on public.profiles;
create policy "profiles_super_delete"
  on public.profiles for delete
  to authenticated
  using (public.is_active_super_admin());

-- REPORTS
-- Public visitors can only read Published reports directly;
-- Tracking lookups for non-published reports go through lookup_report_by_tracking_id() RPC.
drop policy if exists "reports_public_read_published" on public.reports;
create policy "reports_public_read_published"
  on public.reports for select
  to anon, authenticated
  using (status = 'Published');

drop policy if exists "reports_staff_read_scoped" on public.reports;
create policy "reports_staff_read_scoped"
  on public.reports for select
  to authenticated
  using (public.can_moderate_division(division_id));

-- Direct INSERT/UPDATE/DELETE blocked; mutations go through validated RPCs.
drop policy if exists "reports_staff_update_scoped" on public.reports;
create policy "reports_staff_update_scoped"
  on public.reports for update
  to authenticated
  using (public.can_moderate_division(division_id))
  with check (public.can_moderate_division(division_id));

-- REPORT ATTACHMENTS
drop policy if exists "attachments_public_read_publish_safe" on public.report_attachments;
create policy "attachments_public_read_publish_safe"
  on public.report_attachments for select
  to anon, authenticated
  using (
    publish_safe = true
    and exists (
      select 1 from public.reports r
      where r.id = report_id and r.status = 'Published'
    )
  );

drop policy if exists "attachments_staff_read_scoped" on public.report_attachments;
create policy "attachments_staff_read_scoped"
  on public.report_attachments for select
  to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_id and public.can_moderate_division(r.division_id)
    )
  );

-- AUDIT LOGS (Super Admin read-only; inserts via SECURITY DEFINER RPCs)
drop policy if exists "audit_logs_super_admin_read" on public.audit_logs;
create policy "audit_logs_super_admin_read"
  on public.audit_logs for select
  to authenticated
  using (public.is_active_super_admin());

-- ----------------------------------------------------------------------------
-- 6. RPCs (Atomic, Validated Business Logic)
-- ----------------------------------------------------------------------------

-- Helper to generate unique tracking IDs (CWBD-YYYY-XXXXXX)
create or replace function public.generate_tracking_id()
returns text
language plpgsql
as $$
declare
  v_code text;
  v_exists boolean;
begin
  loop
    v_code := 'CWBD-' || to_char(now(), 'YYYY') || '-' || lpad((floor(random() * 900000) + 100000)::int::text, 6, '0');
    select exists(select 1 from public.reports where tracking_id = v_code) into v_exists;
    exit when not v_exists;
  end loop;
  return v_code;
end;
$$;

-- A. Citizen Report Submission RPC (anon & authenticated)
create or replace function public.submit_citizen_report(
  p_title text,
  p_category text,
  p_description text,
  p_division_id text default '',
  p_division_name text default 'অজানা',
  p_district_id text default '',
  p_district_name text default 'অজানা',
  p_upazila_id text default '',
  p_upazila_name text default 'অজানা',
  p_location_text text default 'সুনির্দিষ্ট এলাকা উল্লেখিত নয়',
  p_time_precision text default 'exact',
  p_incident_date date default null,
  p_incident_time text default null,
  p_approximate_time_of_day text default null,
  p_approximate_time_details text default null,
  p_time_label text default 'অজানা',
  p_evidence_summary text default 'কোনো অতিরিক্ত মন্তব্য নেই',
  p_attachments jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tracking_id text;
  v_report public.reports;
  v_att jsonb;
begin
  if coalesce(trim(p_title), '') = '' then
    raise exception 'অভিযোগের শিরোনাম আবশ্যক।';
  end if;
  if char_length(coalesce(trim(p_description), '')) < 20 then
    raise exception 'ঘটনার বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে।';
  end if;

  v_tracking_id := public.generate_tracking_id();

  insert into public.reports (
    tracking_id,
    title,
    category,
    description,
    division_id,
    division_name,
    district_id,
    district_name,
    upazila_id,
    upazila_name,
    location_text,
    time_precision,
    incident_date,
    incident_time,
    approximate_time_of_day,
    approximate_time_details,
    time_label,
    evidence_summary,
    status,
    status_note,
    victim_safe_confirmed,
    updated_by
  )
  values (
    v_tracking_id,
    trim(p_title),
    coalesce(nullif(trim(p_category), ''), 'অন্যান্য সুনির্দিষ্ট নাগরিক অভিযোগ'),
    trim(p_description),
    coalesce(p_division_id, ''),
    coalesce(nullif(trim(p_division_name), ''), 'অজানা'),
    coalesce(p_district_id, ''),
    coalesce(nullif(trim(p_district_name), ''), 'অজানা'),
    coalesce(p_upazila_id, ''),
    coalesce(nullif(trim(p_upazila_name), ''), 'অজানা'),
    coalesce(nullif(trim(p_location_text), ''), 'সুনির্দিষ্ট এলাকা উল্লেখিত নয়'),
    case when p_time_precision in ('exact', 'approximate', 'unknown') then p_time_precision else 'exact' end,
    p_incident_date,
    nullif(trim(coalesce(p_incident_time, '')), ''),
    nullif(trim(coalesce(p_approximate_time_of_day, '')), ''),
    nullif(trim(coalesce(p_approximate_time_details, '')), ''),
    coalesce(nullif(trim(p_time_label), ''), 'অজানা'),
    coalesce(nullif(trim(p_evidence_summary), ''), 'কোনো অতিরিক্ত মন্তব্য নেই'),
    'New Report',
    'রিপোর্টটি প্রাথমিক পর্যালোচনার জন্য কিউতে যুক্ত হয়েছে।',
    false,
    'নাগরিক দাখিল পোর্টাল'
  )
  returning * into v_report;

  if jsonb_typeof(p_attachments) = 'array' then
    for v_att in select * from jsonb_array_elements(p_attachments)
    loop
      insert into public.report_attachments (
        report_id,
        type,
        file_name,
        file_size,
        format,
        caption,
        storage_bucket,
        storage_path,
        external_src,
        document_title,
        document_lines,
        exif_stripped,
        publish_safe
      )
      values (
        v_report.id,
        case when (v_att->>'type') in ('image', 'video', 'document') then v_att->>'type' else 'document' end,
        coalesce(nullif(v_att->>'fileName', ''), 'evidence-file'),
        coalesce(v_att->>'fileSize', ''),
        coalesce(v_att->>'format', ''),
        v_att->>'caption',
        'report-evidence',
        nullif(v_att->>'storagePath', ''),
        nullif(v_att->>'externalSrc', ''),
        v_att->>'documentTitle',
        case when jsonb_typeof(v_att->'documentLines') = 'array' then v_att->'documentLines' else null end,
        coalesce((v_att->>'exifStripped')::boolean, false),
        false
      );
    end loop;
  end if;

  insert into public.audit_logs (action, actor_id, actor_name, target, details)
  values (
    'submitted',
    null,
    'Citizen Submission (/submit)',
    v_report.report_code || ' (' || v_report.tracking_id || ')',
    'নতুন রিপোর্ট দাখিল → New Report (' || v_report.category || ')'
  );

  return jsonb_build_object(
    'id', v_report.id,
    'reportCode', v_report.report_code,
    'trackingId', v_report.tracking_id,
    'status', v_report.status,
    'createdAt', v_report.created_at
  );
end;
$$;

grant execute on function public.submit_citizen_report(
  text, text, text, text, text, text, text, text, text, text, text, date, text, text, text, text, text, jsonb
) to anon, authenticated;

-- B. Public Tracking ID Lookup RPC (returns minimal non-sensitive status fields unless Published)
create or replace function public.lookup_report_by_tracking_id(p_tracking_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := upper(trim(coalesce(p_tracking_id, '')));
  v_report public.reports;
begin
  if v_clean = '' then
    return jsonb_build_object('found', false);
  end if;

  select *
  into v_report
  from public.reports r
  where upper(r.tracking_id) = v_clean
     or upper(r.report_code) = v_clean
  limit 1;

  if not found then
    return jsonb_build_object('found', false, 'searchedId', v_clean);
  end if;

  return jsonb_build_object(
    'found', true,
    'searchedId', v_clean,
    'report', jsonb_build_object(
      'id', v_report.id,
      'reportCode', v_report.report_code,
      'trackingId', v_report.tracking_id,
      'status', v_report.status,
      'statusNote', v_report.status_note,
      'category', v_report.category,
      'title', case when v_report.status = 'Published' then v_report.title else v_report.category end,
      'updatedAt', v_report.updated_at
    )
  );
end;
$$;

grant execute on function public.lookup_report_by_tracking_id(text) to anon, authenticated;

-- C. Moderator Status Update RPC (Division-Scoped RBAC)
create or replace function public.moderate_update_report_status(
  p_report_id uuid,
  p_next_status text,
  p_note text default '',
  p_victim_safe_confirmed boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor public.profiles;
  v_report public.reports;
  v_prev_status text;
  v_clean_note text := trim(coalesce(p_note, ''));
begin
  select * into v_actor from public.profiles where id = auth.uid();
  if not found or v_actor.status <> 'Active' or v_actor.role not in ('admin', 'super_admin') then
    raise exception 'বৈধ ও সক্রিয় অ্যাডমিন সেশন প্রয়োজন।';
  end if;

  if p_next_status not in ('New Report', 'In Review', 'Reviewed', 'Published', 'Unpublished', 'Refused') then
    raise exception 'অবৈধ রিপোর্ট স্ট্যাটাস।';
  end if;

  select * into v_report from public.reports where id = p_report_id;
  if not found then
    raise exception 'রিপোর্টটি খুঁজে পাওয়া যায়নি।';
  end if;

  if not public.can_moderate_division(v_report.division_id) then
    raise exception 'আপনার নির্ধারিত বিভাগ স্কোপের বাইরের রিপোর্ট মডারেশন করার অনুমতি নেই।';
  end if;

  if p_next_status in ('Refused', 'Unpublished') and v_clean_note = '' then
    raise exception 'Refused বা Unpublished অবস্থায় পরিবর্তন করতে অবশ্যই কারণ বা নোট লিখতে হবে।';
  end if;

  if p_next_status = 'Published' and not coalesce(p_victim_safe_confirmed, false) then
    raise exception 'Published করার আগে ভিক্টিম-নিরাপদ প্রকাশনা চেকলিস্টের তিনটি শর্তই নিশ্চিত করতে হবে।';
  end if;

  v_prev_status := v_report.status;

  update public.reports
  set
    status = p_next_status,
    status_note = case when v_clean_note <> '' then v_clean_note else status_note end,
    victim_safe_confirmed = case when p_next_status = 'Published' then true else victim_safe_confirmed end,
    updated_by = v_actor.name || ' (' || v_actor.admin_code || ')',
    updated_by_id = v_actor.id
  where id = p_report_id
  returning * into v_report;

  insert into public.audit_logs (action, actor_id, actor_name, target, details)
  values (
    'status_changed',
    v_actor.id,
    v_actor.name || ' (' || v_actor.admin_code || ')',
    v_report.report_code || ' (' || v_report.tracking_id || ')',
    v_prev_status || ' → ' || p_next_status || case when v_clean_note <> '' then ' (' || v_clean_note || ')' else '' end
  );

  return jsonb_build_object(
    'ok', true,
    'status', v_report.status,
    'statusNote', v_report.status_note,
    'updatedAt', v_report.updated_at,
    'updatedBy', v_report.updated_by
  );
end;
$$;

grant execute on function public.moderate_update_report_status(uuid, text, text, boolean) to authenticated;

-- D. Moderator Attachment Publish-Safe Toggle RPC (Division-Scoped RBAC)
create or replace function public.moderate_toggle_attachment_publish_safe(
  p_report_id uuid,
  p_attachment_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor public.profiles;
  v_report public.reports;
  v_att public.report_attachments;
begin
  select * into v_actor from public.profiles where id = auth.uid();
  if not found or v_actor.status <> 'Active' or v_actor.role not in ('admin', 'super_admin') then
    raise exception 'প্রমাণাদির প্রকাশ-যোগ্যতা পরিবর্তন করতে সক্রিয় অ্যাডমিন প্রয়োজন।';
  end if;

  select * into v_report from public.reports where id = p_report_id;
  if not found then
    raise exception 'রিপোর্টটি খুঁজে পাওয়া যায়নি।';
  end if;

  if not public.can_moderate_division(v_report.division_id) then
    raise exception 'আপনার নির্ধারিত বিভাগ স্কোপের বাইরের প্রমাণাদি পরিবর্তনের অনুমতি নেই।';
  end if;

  update public.report_attachments
  set publish_safe = not publish_safe
  where id = p_attachment_id
    and report_id = p_report_id
  returning * into v_att;

  if not found then
    raise exception 'সংযুক্ত প্রমাণটি খুঁজে পাওয়া যায়নি।';
  end if;

  insert into public.audit_logs (action, actor_id, actor_name, target, details)
  values (
    'attachment_toggled',
    v_actor.id,
    v_actor.name || ' (' || v_actor.admin_code || ')',
    v_report.report_code || ' · ' || v_att.file_name,
    'publishSafe → ' || v_att.publish_safe::text
  );

  return jsonb_build_object(
    'ok', true,
    'attachmentId', v_att.id,
    'publishSafe', v_att.publish_safe
  );
end;
$$;

grant execute on function public.moderate_toggle_attachment_publish_safe(uuid, uuid) to authenticated;

-- E. Super Admin: Register Admin Profile RPC (called after auth.signUp)
create or replace function public.super_admin_register_admin(
  p_user_id uuid,
  p_name text,
  p_email text,
  p_division_scope text default 'ALL',
  p_scope_label text default 'সারা বাংলাদেশ',
  p_status text default 'Active'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor public.profiles;
  v_created public.profiles;
begin
  if not public.is_active_super_admin() then
    raise exception 'শুধুমাত্র সক্রিয় সুপার অ্যাডমিন নতুন অ্যাডমিন তৈরি করতে পারবেন।';
  end if;

  select * into v_actor from public.profiles where id = auth.uid();

  insert into public.profiles (id, name, email, role, division_scope, scope_label, status)
  values (
    p_user_id,
    trim(p_name),
    lower(trim(p_email)),
    'admin',
    coalesce(nullif(trim(p_division_scope), ''), 'ALL'),
    coalesce(nullif(trim(p_scope_label), ''), 'সারা বাংলাদেশ'),
    case when p_status in ('Active', 'Paused') then p_status else 'Active' end
  )
  on conflict (id) do update set
    name = excluded.name,
    division_scope = excluded.division_scope,
    scope_label = excluded.scope_label,
    status = excluded.status
  returning * into v_created;

  insert into public.audit_logs (action, actor_id, actor_name, target, details)
  values (
    'created',
    v_actor.id,
    v_actor.name || ' (' || v_actor.admin_code || ')',
    v_created.name || ' (' || v_created.admin_code || ')',
    'স্কোপ: ' || v_created.scope_label || ' · প্রাথমিক অবস্থা: ' || v_created.status
  );

  return jsonb_build_object(
    'id', v_created.id,
    'adminCode', v_created.admin_code,
    'name', v_created.name,
    'email', v_created.email,
    'role', v_created.role,
    'divisionScope', v_created.division_scope,
    'scopeLabel', v_created.scope_label,
    'status', v_created.status,
    'createdAt', v_created.created_at
  );
end;
$$;

grant execute on function public.super_admin_register_admin(uuid, text, text, text, text, text) to authenticated;

-- F. Super Admin: Pause / Resume Admin RPC
create or replace function public.super_admin_set_admin_status(
  p_admin_id uuid,
  p_next_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor public.profiles;
  v_target public.profiles;
  v_prev_status text;
begin
  if not public.is_active_super_admin() then
    raise exception 'শুধুমাত্র সক্রিয় সুপার অ্যাডমিন অ্যাকাউন্টের অবস্থা পরিবর্তন করতে পারবেন।';
  end if;

  if p_admin_id = auth.uid() then
    raise exception 'নিজের সুপার অ্যাডমিন অ্যাকাউন্ট স্থগিত করা যাবে না।';
  end if;

  if p_next_status not in ('Active', 'Paused') then
    raise exception 'অবৈধ অ্যাডমিন স্ট্যাটাস।';
  end if;

  select * into v_actor from public.profiles where id = auth.uid();
  select * into v_target from public.profiles where id = p_admin_id;
  if not found then
    raise exception 'অ্যাডমিন অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।';
  end if;

  v_prev_status := v_target.status;

  update public.profiles
  set status = p_next_status
  where id = p_admin_id
  returning * into v_target;

  insert into public.audit_logs (action, actor_id, actor_name, target, details)
  values (
    case when p_next_status = 'Paused' then 'paused' else 'resumed' end,
    v_actor.id,
    v_actor.name || ' (' || v_actor.admin_code || ')',
    v_target.name || ' (' || v_target.admin_code || ')',
    'অ্যাডমিন স্ট্যাটাস ' || v_prev_status || ' → ' || p_next_status || ' করা হয়েছে।'
  );

  return jsonb_build_object('ok', true, 'id', v_target.id, 'status', v_target.status);
end;
$$;

grant execute on function public.super_admin_set_admin_status(uuid, text) to authenticated;

-- G. Super Admin: Delete Admin Profile RPC
create or replace function public.super_admin_delete_admin(p_admin_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor public.profiles;
  v_target public.profiles;
begin
  if not public.is_active_super_admin() then
    raise exception 'শুধুমাত্র সক্রিয় সুপার অ্যাডমিন অ্যাকাউন্ট অপসারণ করতে পারবেন।';
  end if;

  if p_admin_id = auth.uid() then
    raise exception 'নিজের সুপার অ্যাডমিন অ্যাকাউন্ট অপসারণ করা যাবে না।';
  end if;

  select * into v_actor from public.profiles where id = auth.uid();
  select * into v_target from public.profiles where id = p_admin_id;
  if not found then
    raise exception 'অ্যাডমিন অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।';
  end if;

  delete from public.profiles where id = p_admin_id;

  insert into public.audit_logs (action, actor_id, actor_name, target, details)
  values (
    'deleted',
    v_actor.id,
    v_actor.name || ' (' || v_actor.admin_code || ')',
    v_target.name || ' (' || v_target.admin_code || ')',
    'অ্যাডমিন অ্যাকাউন্ট (' || v_target.email || ') সিস্টেম অ্যাক্সেস থেকে অপসারণ করা হয়েছে।'
  );

  return jsonb_build_object('ok', true, 'id', p_admin_id);
end;
$$;

grant execute on function public.super_admin_delete_admin(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 7. Supabase Storage Bucket & Policies (Private Evidence Bucket)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-evidence',
  'report-evidence',
  false,
  26214400, -- 25 MB max per file
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 26214400;

-- Allow anonymous or authenticated citizens to upload ONLY into incoming/ prefix (no overwrite/read)
drop policy if exists "evidence_citizen_upload_incoming" on storage.objects;
create policy "evidence_citizen_upload_incoming"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'report-evidence'
    and name like 'incoming/%'
  );

-- Allow active moderators to view/sign objects within their division scope
drop policy if exists "evidence_staff_read_scoped" on storage.objects;
create policy "evidence_staff_read_scoped"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'report-evidence'
    and (
      public.is_active_super_admin()
      or exists (
        select 1
        from public.report_attachments ra
        join public.reports r on r.id = ra.report_id
        where ra.storage_path = storage.objects.name
          and public.can_moderate_division(r.division_id)
      )
    )
  );

-- Allow public visitors to sign/read ONLY publish_safe=true files of Published reports
drop policy if exists "evidence_public_read_safe_published" on storage.objects;
create policy "evidence_public_read_safe_published"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'report-evidence'
    and exists (
      select 1
      from public.report_attachments ra
      join public.reports r on r.id = ra.report_id
      where ra.storage_path = storage.objects.name
        and ra.publish_safe = true
        and r.status = 'Published'
    )
  );
