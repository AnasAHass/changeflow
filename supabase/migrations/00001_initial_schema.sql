-- ChangeFlow: UK Construction Design Change Management
-- Initial Schema Migration
-- =============================================================================

-- =============================================================================
-- 1. ENUMS
-- =============================================================================

create type org_type as enum ('owner', 'gc', 'subcontractor', 'consultant');

create type org_role as enum ('owner_admin', 'org_member');

create type contract_type as enum ('NEC', 'JCT');

create type project_status as enum ('active', 'completed', 'on_hold');

create type project_relationship as enum ('owner', 'gc', 'subcontractor', 'consultant');

create type project_role as enum (
  'project_manager',
  'commercial_manager',
  'site_manager',
  'qs',
  'engineer'
);

create type change_type as enum (
  'design_revision',
  'client_instruction',
  'rfi_response',
  'value_engineering',
  'error_correction'
);

create type change_source as enum ('architect', 'client', 'contractor', 'subcontractor');

create type change_priority as enum ('critical', 'high', 'medium', 'low');

create type change_status as enum (
  'draft',
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'implemented'
);

create type notification_type as enum ('email', 'in_app');

create type notification_status as enum ('sent', 'read', 'acknowledged');

create type audit_action as enum (
  'created',
  'updated',
  'status_changed',
  'comment_added',
  'file_uploaded',
  'notification_sent'
);


-- =============================================================================
-- 2. TABLES
-- =============================================================================

-- A) organisations
create table organisations (
  id          uuid primary key default gen_random_uuid(),
  name        text     not null,
  type        org_type not null,
  created_at  timestamptz default now()
);

-- B) organisation_members
create table organisation_members (
  id              uuid primary key default gen_random_uuid(),
  organisation_id uuid     not null references organisations (id) on delete cascade,
  user_id         uuid     not null references auth.users (id) on delete cascade,
  org_role        org_role not null,
  created_at      timestamptz default now(),
  unique (organisation_id, user_id)
);

-- C) projects
create table projects (
  id                  uuid primary key default gen_random_uuid(),
  name                text           not null,
  description         text,
  contract_type       contract_type  not null,
  value               numeric,
  status              project_status default 'active',
  start_date          date,
  expected_completion date,
  created_at          timestamptz default now(),
  created_by_user_id  uuid references auth.users (id) on delete set null
);

-- D) project_organisations
create table project_organisations (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid                 not null references projects (id) on delete cascade,
  organisation_id uuid                 not null references organisations (id) on delete cascade,
  relationship    project_relationship not null,
  created_at      timestamptz default now(),
  unique (project_id, organisation_id)
);

-- E) project_members
create table project_members (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid         not null references projects (id) on delete cascade,
  user_id         uuid         not null references auth.users (id) on delete cascade,
  organisation_id uuid         not null references organisations (id) on delete cascade,
  role_in_project project_role not null,
  permissions     jsonb        default '{}'::jsonb,
  created_at      timestamptz  default now(),
  unique (project_id, user_id)
);

-- F) design_changes
create table design_changes (
  id                      uuid primary key default gen_random_uuid(),
  project_id              uuid            not null references projects (id) on delete cascade,
  title                   text            not null,
  description             text,
  change_type             change_type     not null,
  source                  change_source   not null,
  priority                change_priority default 'medium',
  status                  change_status   default 'draft',
  affected_trades         text[]          default '{}',
  drawing_references      text[]          default '{}',
  cost_impact_estimate    numeric,
  time_impact_days        int,
  nec_compensation_event  boolean         default false,
  jct_variation           boolean         default false,
  raised_by_user_id       uuid            references auth.users (id) on delete set null,
  raised_by_org_id        uuid            references organisations (id) on delete set null,
  assigned_to_user_id     uuid            references auth.users (id) on delete set null,
  created_at              timestamptz     default now(),
  updated_at              timestamptz     default now(),
  submitted_at            timestamptz,
  resolved_at             timestamptz
);

-- G) change_notifications
create table change_notifications (
  id                uuid primary key default gen_random_uuid(),
  design_change_id  uuid              not null references design_changes (id) on delete cascade,
  user_id           uuid              not null references auth.users (id) on delete cascade,
  org_id            uuid              not null references organisations (id) on delete cascade,
  notification_type notification_type not null,
  status            notification_status default 'sent',
  sent_at           timestamptz       default now(),
  read_at           timestamptz,
  acknowledged_at   timestamptz
);

-- H) change_comments
create table change_comments (
  id               uuid primary key default gen_random_uuid(),
  design_change_id uuid not null references design_changes (id) on delete cascade,
  user_id          uuid not null references auth.users (id) on delete cascade,
  comment_text     text not null,
  created_at       timestamptz default now()
);

-- I) change_attachments
create table change_attachments (
  id                uuid primary key default gen_random_uuid(),
  design_change_id  uuid not null references design_changes (id) on delete cascade,
  uploaded_by_user_id uuid not null references auth.users (id) on delete cascade,
  file_name         text not null,
  file_url          text not null,
  file_type         text,
  created_at        timestamptz default now()
);

-- J) audit_log
create table audit_log (
  id               uuid primary key default gen_random_uuid(),
  project_id       uuid         not null references projects (id) on delete cascade,
  design_change_id uuid         references design_changes (id) on delete set null,
  user_id          uuid         not null references auth.users (id) on delete cascade,
  action           audit_action not null,
  details          jsonb        default '{}'::jsonb,
  created_at       timestamptz  default now()
);


-- =============================================================================
-- 3. INDEXES
-- =============================================================================

create index idx_design_changes_project_id      on design_changes (project_id);
create index idx_audit_log_project_id            on audit_log (project_id);
create index idx_change_notifications_project    on change_notifications (design_change_id);
create index idx_change_comments_design_change   on change_comments (design_change_id);

-- Additional useful indexes
create index idx_design_changes_status           on design_changes (status);
create index idx_design_changes_raised_by        on design_changes (raised_by_user_id);
create index idx_change_notifications_user       on change_notifications (user_id);
create index idx_audit_log_design_change         on audit_log (design_change_id);
create index idx_organisation_members_user       on organisation_members (user_id);
create index idx_project_members_user            on project_members (user_id);
create index idx_project_members_org             on project_members (organisation_id);


-- =============================================================================
-- 4. UPDATED_AT TRIGGER
-- =============================================================================

create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_design_changes_updated_at
  before update on design_changes
  for each row
  execute function update_updated_at_column();


-- =============================================================================
-- 5. ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- =============================================================================

alter table organisations         enable row level security;
alter table organisation_members  enable row level security;
alter table projects              enable row level security;
alter table project_organisations enable row level security;
alter table project_members       enable row level security;
alter table design_changes        enable row level security;
alter table change_notifications  enable row level security;
alter table change_comments       enable row level security;
alter table change_attachments    enable row level security;
alter table audit_log             enable row level security;


-- =============================================================================
-- 6. RLS HELPER FUNCTION
-- =============================================================================

create or replace function user_has_project_access(project_uuid uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  return exists (
    -- Direct membership in the project
    select 1
    from project_members pm
    where pm.project_id = project_uuid
      and pm.user_id = auth.uid()
  )
  or exists (
    -- User's organisation is linked to the project
    select 1
    from project_organisations po
    join organisation_members om on om.organisation_id = po.organisation_id
    where po.project_id = project_uuid
      and om.user_id = auth.uid()
  );
end;
$$;


-- =============================================================================
-- 7. RLS POLICIES
-- =============================================================================

-- ---------------------------------------------------------------------------
-- organisations: members can read their own org
-- ---------------------------------------------------------------------------
create policy "Users can read their own organisation"
  on organisations for select
  using (
    auth.uid() is not null
    and exists (
      select 1
      from organisation_members om
      where om.organisation_id = organisations.id
        and om.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- organisation_members: users can read members of their own org
-- ---------------------------------------------------------------------------
create policy "Users can read members of their own organisation"
  on organisation_members for select
  using (
    auth.uid() is not null
    and exists (
      select 1
      from organisation_members om
      where om.organisation_id = organisation_members.organisation_id
        and om.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- projects: read if user_has_project_access
-- ---------------------------------------------------------------------------
create policy "Users can read projects they have access to"
  on projects for select
  using (
    auth.uid() is not null
    and user_has_project_access(id)
  );

-- ---------------------------------------------------------------------------
-- project_organisations: read if user_has_project_access
-- ---------------------------------------------------------------------------
create policy "Users can read project organisations they have access to"
  on project_organisations for select
  using (
    auth.uid() is not null
    and user_has_project_access(project_id)
  );

-- ---------------------------------------------------------------------------
-- project_members: read if user_has_project_access
-- ---------------------------------------------------------------------------
create policy "Users can read project members they have access to"
  on project_members for select
  using (
    auth.uid() is not null
    and user_has_project_access(project_id)
  );

-- ---------------------------------------------------------------------------
-- design_changes: read / insert / update if user_has_project_access
-- ---------------------------------------------------------------------------
create policy "Users can read design changes for accessible projects"
  on design_changes for select
  using (
    auth.uid() is not null
    and user_has_project_access(project_id)
  );

create policy "Users can insert design changes for accessible projects"
  on design_changes for insert
  with check (
    auth.uid() is not null
    and user_has_project_access(project_id)
  );

create policy "Users can update design changes for accessible projects"
  on design_changes for update
  using (
    auth.uid() is not null
    and user_has_project_access(project_id)
  )
  with check (
    auth.uid() is not null
    and user_has_project_access(project_id)
  );

-- ---------------------------------------------------------------------------
-- change_comments: read / insert if user_has_project_access via design_change
-- ---------------------------------------------------------------------------
create policy "Users can read comments for accessible design changes"
  on change_comments for select
  using (
    auth.uid() is not null
    and exists (
      select 1
      from design_changes dc
      where dc.id = change_comments.design_change_id
        and user_has_project_access(dc.project_id)
    )
  );

create policy "Users can insert comments for accessible design changes"
  on change_comments for insert
  with check (
    auth.uid() is not null
    and exists (
      select 1
      from design_changes dc
      where dc.id = change_comments.design_change_id
        and user_has_project_access(dc.project_id)
    )
  );

-- ---------------------------------------------------------------------------
-- change_notifications: read own notifications
-- ---------------------------------------------------------------------------
create policy "Users can read their own notifications"
  on change_notifications for select
  using (
    auth.uid() is not null
    and user_id = auth.uid()
  );

-- ---------------------------------------------------------------------------
-- change_attachments: read if user_has_project_access
-- ---------------------------------------------------------------------------
create policy "Users can read attachments for accessible design changes"
  on change_attachments for select
  using (
    auth.uid() is not null
    and exists (
      select 1
      from design_changes dc
      where dc.id = change_attachments.design_change_id
        and user_has_project_access(dc.project_id)
    )
  );

-- ---------------------------------------------------------------------------
-- audit_log: read if user_has_project_access
-- ---------------------------------------------------------------------------
create policy "Users can read audit logs for accessible projects"
  on audit_log for select
  using (
    auth.uid() is not null
    and user_has_project_access(project_id)
  );
