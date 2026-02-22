import type {
  Project,
  ProjectMember,
  ProjectOrganisation,
  DesignChange,
  ChangeComment,
  ChangeNotification,
  ChangeAttachment,
  AuditLogEntry,
  ChangeStatus,
  CreateDesignChangeInput,
} from '@/types/database';

import {
  MOCK_USER,
  MOCK_USERS,
  MOCK_PROJECTS,
  MOCK_DESIGN_CHANGES,
  MOCK_COMMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_ATTACHMENTS,
  MOCK_AUDIT_LOG,
  MOCK_PROJECT_MEMBERS,
  MOCK_PROJECT_ORGS,
  MOCK_ORGANISATIONS,
} from '@/server/mock-data';

// Lazy import to avoid pulling in server-only modules during mock mode.
// The createServerSupabaseClient import triggers next/headers which is only
// available in a server context; by importing lazily we keep mock-mode safe
// for contexts where next/headers might not yet be initialised.
async function getSupabase() {
  const { createServerSupabaseClient } = await import('@/lib/supabase/server');
  return createServerSupabaseClient();
}

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

const isMockMode = () => process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

function getUserName(userId: string): string {
  return MOCK_USERS[userId]?.full_name ?? 'Unknown User';
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function getCurrentUser(): Promise<{
  id: string;
  email: string;
  full_name: string;
} | null> {
  if (isMockMode()) {
    return {
      id: MOCK_USER.id,
      email: MOCK_USER.email,
      full_name: MOCK_USER.user_metadata.full_name,
    };
  }

  const supabase = await getSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  return {
    id: user.id,
    email: user.email ?? '',
    full_name: (user.user_metadata?.full_name as string) ?? '',
  };
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export async function getProjects(): Promise<Project[]> {
  if (isMockMode()) {
    // Return all mock projects (the mock user has visibility into all of them)
    return MOCK_PROJECTS as unknown as Project[];
  }

  const supabase = await getSupabase();
  const user = await getCurrentUser();
  if (!user) return [];

  // Fetch projects where the user is a member
  const { data: memberships } = await supabase
    .from('project_members')
    .select('project_id')
    .eq('user_id', user.id);

  if (!memberships || memberships.length === 0) return [];

  const projectIds = memberships.map((m) => m.project_id);

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .in('id', projectIds)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getProjects error:', error.message);
    return [];
  }

  return (data ?? []) as Project[];
}

export async function getProject(id: string): Promise<Project | null> {
  if (isMockMode()) {
    const project = MOCK_PROJECTS.find((p) => p.id === id);
    return (project as unknown as Project) ?? null;
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('getProject error:', error.message);
    return null;
  }

  return data as Project;
}

export async function getProjectMembers(
  projectId: string,
): Promise<(ProjectMember & { full_name: string; email: string })[]> {
  if (isMockMode()) {
    const members = MOCK_PROJECT_MEMBERS.filter(
      (m) => m.project_id === projectId,
    );
    return members.map((m) => {
      const user = MOCK_USERS[m.user_id];
      return {
        ...(m as unknown as ProjectMember),
        full_name: user?.full_name ?? 'Unknown User',
        email: user?.email ?? '',
      };
    });
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('project_members')
    .select(
      `
      *,
      users:user_id (
        full_name,
        email
      )
    `,
    )
    .eq('project_id', projectId);

  if (error) {
    console.error('getProjectMembers error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    full_name:
      (row.users as Record<string, string> | null)?.full_name ?? 'Unknown User',
    email: (row.users as Record<string, string> | null)?.email ?? '',
  })) as (ProjectMember & { full_name: string; email: string })[];
}

export async function getProjectOrganisations(
  projectId: string,
): Promise<(ProjectOrganisation & { organisation_name: string })[]> {
  if (isMockMode()) {
    const projectOrgs = MOCK_PROJECT_ORGS.filter(
      (po) => po.project_id === projectId,
    );
    return projectOrgs.map((po) => {
      const org = MOCK_ORGANISATIONS.find(
        (o) => o.id === po.organisation_id,
      );
      return {
        ...(po as unknown as ProjectOrganisation),
        organisation_name: org?.name ?? 'Unknown Organisation',
      };
    });
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('project_organisations')
    .select(
      `
      *,
      organisations:organisation_id (
        name
      )
    `,
    )
    .eq('project_id', projectId);

  if (error) {
    console.error('getProjectOrganisations error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    organisation_name:
      (row.organisations as Record<string, string> | null)?.name ??
      'Unknown Organisation',
  })) as (ProjectOrganisation & { organisation_name: string })[];
}

// ---------------------------------------------------------------------------
// Design Changes
// ---------------------------------------------------------------------------

export interface DesignChangeFilters {
  status?: string;
  priority?: string;
  search?: string;
}

export async function getDesignChanges(
  projectId: string,
  filters?: DesignChangeFilters,
): Promise<DesignChange[]> {
  if (isMockMode()) {
    let changes = MOCK_DESIGN_CHANGES.filter(
      (dc) => dc.project_id === projectId,
    );

    if (filters?.status) {
      changes = changes.filter((dc) => dc.status === filters.status);
    }
    if (filters?.priority) {
      changes = changes.filter((dc) => dc.priority === filters.priority);
    }
    if (filters?.search) {
      const term = filters.search.toLowerCase();
      changes = changes.filter(
        (dc) =>
          dc.title.toLowerCase().includes(term) ||
          (dc.description?.toLowerCase().includes(term) ?? false),
      );
    }

    // Sort by most recently updated
    changes.sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );

    return changes as unknown as DesignChange[];
  }

  const supabase = await getSupabase();
  let query = supabase
    .from('design_changes')
    .select('*')
    .eq('project_id', projectId)
    .order('updated_at', { ascending: false });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.priority) {
    query = query.eq('priority', filters.priority);
  }
  if (filters?.search) {
    query = query.ilike('title', `%${filters.search}%`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('getDesignChanges error:', error.message);
    return [];
  }

  return (data ?? []) as DesignChange[];
}

export async function getDesignChange(
  id: string,
): Promise<DesignChange | null> {
  if (isMockMode()) {
    const change = MOCK_DESIGN_CHANGES.find((dc) => dc.id === id);
    return (change as unknown as DesignChange) ?? null;
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('design_changes')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('getDesignChange error:', error.message);
    return null;
  }

  return data as DesignChange;
}

export async function createDesignChange(
  projectId: string,
  data: CreateDesignChangeInput,
): Promise<DesignChange | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  if (isMockMode()) {
    const now = new Date().toISOString();
    const newId = `dc-${String(MOCK_DESIGN_CHANGES.length + 1).padStart(3, '0')}`;

    const newChange = {
      id: newId,
      project_id: projectId,
      title: data.title,
      description: data.description ?? null,
      change_type: data.change_type,
      source: data.source,
      priority: data.priority,
      status: 'draft' as const,
      affected_trades: data.affected_trades ?? [],
      drawing_references: data.drawing_references ?? [],
      cost_impact_estimate: data.cost_impact_estimate ?? null,
      time_impact_days: data.time_impact_days ?? null,
      nec_compensation_event: data.nec_compensation_event ?? false,
      jct_variation: data.jct_variation ?? false,
      raised_by_user_id: user.id,
      raised_by_org_id: null,
      assigned_to_user_id: null,
      created_at: now,
      updated_at: now,
      submitted_at: null,
      resolved_at: null,
    };

    // Push into the mutable mock array so subsequent reads reflect it
    MOCK_DESIGN_CHANGES.push(newChange);

    // Also create an audit log entry for the creation
    MOCK_AUDIT_LOG.push({
      id: `al-${String(MOCK_AUDIT_LOG.length + 1).padStart(3, '0')}`,
      project_id: projectId,
      design_change_id: newId,
      user_id: user.id,
      action: 'created',
      details: { title: data.title },
      created_at: now,
    });

    return newChange as unknown as DesignChange;
  }

  const supabase = await getSupabase();

  const { data: inserted, error } = await supabase
    .from('design_changes')
    .insert({
      project_id: projectId,
      title: data.title,
      description: data.description ?? null,
      change_type: data.change_type,
      source: data.source,
      priority: data.priority,
      status: 'draft',
      affected_trades: data.affected_trades,
      drawing_references: data.drawing_references,
      cost_impact_estimate: data.cost_impact_estimate ?? null,
      time_impact_days: data.time_impact_days ?? null,
      nec_compensation_event: data.nec_compensation_event,
      jct_variation: data.jct_variation,
      submitted_by: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error('createDesignChange error:', error.message);
    return null;
  }

  // Create audit log entry
  await supabase.from('audit_log').insert({
    change_id: inserted.id,
    user_id: user.id,
    action: 'created',
    details: { title: data.title },
  });

  return inserted as DesignChange;
}

export async function updateDesignChangeStatus(
  id: string,
  newStatus: ChangeStatus,
): Promise<DesignChange | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  if (isMockMode()) {
    const change = MOCK_DESIGN_CHANGES.find((dc) => dc.id === id);
    if (!change) return null;

    const oldStatus = change.status;
    const now = new Date().toISOString();

    change.status = newStatus;
    change.updated_at = now;

    // If the new status is a resolved state, set resolved_at
    if (newStatus === 'implemented' || newStatus === 'rejected') {
      change.resolved_at = now;
    }

    // Create audit log entry for the status change
    MOCK_AUDIT_LOG.push({
      id: `al-${String(MOCK_AUDIT_LOG.length + 1).padStart(3, '0')}`,
      project_id: change.project_id,
      design_change_id: id,
      user_id: user.id,
      action: 'status_changed',
      details: { from: oldStatus, to: newStatus },
      created_at: now,
    });

    return change as unknown as DesignChange;
  }

  const supabase = await getSupabase();

  // Fetch the current status for the audit log entry
  const { data: existing } = await supabase
    .from('design_changes')
    .select('status, project_id')
    .eq('id', id)
    .single();

  if (!existing) return null;

  const oldStatus = existing.status;

  const updatePayload: Record<string, unknown> = {
    status: newStatus,
    updated_at: new Date().toISOString(),
  };

  // Set reviewed_by if transitioning to a review/decision state
  if (['approved', 'rejected'].includes(newStatus)) {
    updatePayload.reviewed_by = user.id;
  }

  const { data: updated, error } = await supabase
    .from('design_changes')
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('updateDesignChangeStatus error:', error.message);
    return null;
  }

  // Create audit log entry
  await supabase.from('audit_log').insert({
    change_id: id,
    user_id: user.id,
    action: 'status_changed',
    details: { from: oldStatus, to: newStatus },
  });

  return updated as DesignChange;
}

// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

export async function getChangeComments(
  designChangeId: string,
): Promise<(ChangeComment & { full_name: string })[]> {
  if (isMockMode()) {
    const comments = MOCK_COMMENTS.filter(
      (c) => c.design_change_id === designChangeId,
    );
    return comments.map((c) => ({
      ...(c as unknown as ChangeComment),
      full_name: getUserName(c.user_id),
    }));
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('change_comments')
    .select(
      `
      *,
      users:user_id (
        full_name
      )
    `,
    )
    .eq('change_id', designChangeId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('getChangeComments error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    full_name:
      (row.users as Record<string, string> | null)?.full_name ?? 'Unknown User',
  })) as (ChangeComment & { full_name: string })[];
}

export async function addComment(
  designChangeId: string,
  commentText: string,
): Promise<(ChangeComment & { full_name: string }) | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  if (isMockMode()) {
    const now = new Date().toISOString();
    const newComment = {
      id: `cc-${String(MOCK_COMMENTS.length + 1).padStart(3, '0')}`,
      design_change_id: designChangeId,
      user_id: user.id,
      comment_text: commentText,
      created_at: now,
    };

    MOCK_COMMENTS.push(newComment);

    // Also push an audit log entry
    const change = MOCK_DESIGN_CHANGES.find(
      (dc) => dc.id === designChangeId,
    );
    if (change) {
      MOCK_AUDIT_LOG.push({
        id: `al-${String(MOCK_AUDIT_LOG.length + 1).padStart(3, '0')}`,
        project_id: change.project_id,
        design_change_id: designChangeId,
        user_id: user.id,
        action: 'comment_added',
        details: {
          preview:
            commentText.length > 50
              ? `${commentText.slice(0, 50)}...`
              : commentText,
        },
        created_at: now,
      });
    }

    return {
      ...(newComment as unknown as ChangeComment),
      full_name: user.full_name,
    };
  }

  const supabase = await getSupabase();
  const { data: inserted, error } = await supabase
    .from('change_comments')
    .insert({
      change_id: designChangeId,
      user_id: user.id,
      comment_text: commentText,
    })
    .select()
    .single();

  if (error) {
    console.error('addComment error:', error.message);
    return null;
  }

  // Create audit log entry
  await supabase.from('audit_log').insert({
    change_id: designChangeId,
    user_id: user.id,
    action: 'comment_added',
    details: {
      preview:
        commentText.length > 50
          ? `${commentText.slice(0, 50)}...`
          : commentText,
    },
  });

  return {
    ...(inserted as ChangeComment),
    full_name: user.full_name,
  };
}

// ---------------------------------------------------------------------------
// Attachments
// ---------------------------------------------------------------------------

export async function getChangeAttachments(
  designChangeId: string,
): Promise<ChangeAttachment[]> {
  if (isMockMode()) {
    const attachments = MOCK_ATTACHMENTS.filter(
      (a) => a.design_change_id === designChangeId,
    );
    return attachments as unknown as ChangeAttachment[];
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('change_attachments')
    .select('*')
    .eq('change_id', designChangeId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getChangeAttachments error:', error.message);
    return [];
  }

  return (data ?? []) as ChangeAttachment[];
}

// ---------------------------------------------------------------------------
// Audit Log
// ---------------------------------------------------------------------------

export async function getAuditLog(
  projectId: string,
  designChangeId?: string,
): Promise<(AuditLogEntry & { full_name: string })[]> {
  if (isMockMode()) {
    let entries = MOCK_AUDIT_LOG.filter(
      (entry) => entry.project_id === projectId,
    );

    if (designChangeId) {
      entries = entries.filter(
        (entry) => entry.design_change_id === designChangeId,
      );
    }

    // Sort by most recent first
    entries.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

    return entries.map((entry) => ({
      ...(entry as unknown as AuditLogEntry),
      full_name: getUserName(entry.user_id),
    }));
  }

  const supabase = await getSupabase();
  let query = supabase
    .from('audit_log')
    .select(
      `
      *,
      users:user_id (
        full_name
      )
    `,
    )
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });

  if (designChangeId) {
    query = query.eq('change_id', designChangeId);
  }

  const { data, error } = await query;

  if (error) {
    console.error('getAuditLog error:', error.message);
    return [];
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    ...row,
    full_name:
      (row.users as Record<string, string> | null)?.full_name ?? 'Unknown User',
  })) as (AuditLogEntry & { full_name: string })[];
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export interface DashboardStats {
  openChanges: number;
  criticalChanges: number;
  totalCostExposure: number;
  recentActivity: (AuditLogEntry & { full_name: string })[];
}

const RESOLVED_STATUSES: ChangeStatus[] = ['implemented', 'rejected'];

export async function getDashboardStats(): Promise<DashboardStats> {
  if (isMockMode()) {
    const unresolvedChanges = MOCK_DESIGN_CHANGES.filter(
      (dc) => !RESOLVED_STATUSES.includes(dc.status as ChangeStatus),
    );

    const openChanges = unresolvedChanges.length;

    const criticalChanges = unresolvedChanges.filter(
      (dc) => dc.priority === 'critical',
    ).length;

    const totalCostExposure = unresolvedChanges.reduce(
      (sum, dc) => sum + (dc.cost_impact_estimate ?? 0),
      0,
    );

    // Last 10 audit log entries sorted by most recent
    const sortedLog = [...MOCK_AUDIT_LOG].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    const recentActivity = sortedLog.slice(0, 10).map((entry) => ({
      ...(entry as unknown as AuditLogEntry),
      full_name: getUserName(entry.user_id),
    }));

    return {
      openChanges,
      criticalChanges,
      totalCostExposure,
      recentActivity,
    };
  }

  const supabase = await getSupabase();

  // Fetch all unresolved design changes
  const { data: changes } = await supabase
    .from('design_changes')
    .select('status, priority, cost_impact_estimate')
    .not('status', 'in', `(${RESOLVED_STATUSES.join(',')})`);

  const allChanges = changes ?? [];

  const openChanges = allChanges.length;
  const criticalChanges = allChanges.filter(
    (c) => c.priority === 'critical',
  ).length;
  const totalCostExposure = allChanges.reduce(
    (sum, c) => sum + (c.cost_impact_estimate ?? 0),
    0,
  );

  // Recent activity
  const { data: logEntries } = await supabase
    .from('audit_log')
    .select(
      `
      *,
      users:user_id (
        full_name
      )
    `,
    )
    .order('created_at', { ascending: false })
    .limit(10);

  const recentActivity = (logEntries ?? []).map(
    (row: Record<string, unknown>) => ({
      ...row,
      full_name:
        (row.users as Record<string, string> | null)?.full_name ??
        'Unknown User',
    }),
  ) as (AuditLogEntry & { full_name: string })[];

  return {
    openChanges,
    criticalChanges,
    totalCostExposure,
    recentActivity,
  };
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export async function getUnreadNotifications(): Promise<ChangeNotification[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  if (isMockMode()) {
    return MOCK_NOTIFICATIONS.filter(
      (n) => n.user_id === user.id && n.status === 'sent',
    ) as unknown as ChangeNotification[];
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('change_notifications')
    .select('*')
    .eq('user_id', user.id)
    .is('read_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getUnreadNotifications error:', error.message);
    return [];
  }

  return (data ?? []) as ChangeNotification[];
}
