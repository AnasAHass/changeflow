import { z } from 'zod';

// =============================================================================
// 1. ENUM DEFINITIONS (as const arrays + TypeScript types)
// =============================================================================

// --- Organisation ---
export const ORG_TYPES = ['owner', 'gc', 'subcontractor', 'consultant'] as const;
export type OrgType = (typeof ORG_TYPES)[number];

export const ORG_ROLES = ['owner_admin', 'org_member'] as const;
export type OrgRole = (typeof ORG_ROLES)[number];

// --- Contract ---
export const CONTRACT_TYPES = ['NEC', 'JCT'] as const;
export type ContractType = (typeof CONTRACT_TYPES)[number];

// --- Project ---
export const PROJECT_STATUSES = ['active', 'completed', 'on_hold'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_RELATIONSHIPS = ['owner', 'gc', 'subcontractor', 'consultant'] as const;
export type ProjectRelationship = (typeof PROJECT_RELATIONSHIPS)[number];

export const PROJECT_ROLES = [
  'project_manager',
  'commercial_manager',
  'site_manager',
  'qs',
  'engineer',
] as const;
export type ProjectRole = (typeof PROJECT_ROLES)[number];

// --- Design Change ---
export const CHANGE_TYPES = [
  'design_revision',
  'client_instruction',
  'rfi_response',
  'value_engineering',
  'error_correction',
] as const;
export type ChangeType = (typeof CHANGE_TYPES)[number];

export const CHANGE_SOURCES = ['architect', 'client', 'contractor', 'subcontractor'] as const;
export type ChangeSource = (typeof CHANGE_SOURCES)[number];

export const CHANGE_PRIORITIES = ['critical', 'high', 'medium', 'low'] as const;
export type ChangePriority = (typeof CHANGE_PRIORITIES)[number];

export const CHANGE_STATUSES = [
  'draft',
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'implemented',
] as const;
export type ChangeStatus = (typeof CHANGE_STATUSES)[number];

// --- Notification ---
export const NOTIFICATION_TYPES = ['email', 'in_app'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const NOTIFICATION_STATUSES = ['sent', 'read', 'acknowledged'] as const;
export type NotificationStatus = (typeof NOTIFICATION_STATUSES)[number];

// --- Audit ---
export const AUDIT_ACTIONS = [
  'created',
  'updated',
  'status_changed',
  'comment_added',
  'file_uploaded',
  'notification_sent',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

// =============================================================================
// 2. DATABASE ROW TYPES (interfaces)
// =============================================================================

// --- Organisation ---
export interface Organisation {
  id: string;
  name: string;
  type: OrgType;
  created_at: string;
}

export interface OrganisationMember {
  id: string;
  organisation_id: string;
  user_id: string;
  org_role: OrgRole;
  created_at: string;
}

// --- Project ---
export interface Project {
  id: string;
  name: string;
  description: string | null;
  contract_type: ContractType;
  value: number | null;
  status: ProjectStatus;
  start_date: string | null;
  expected_completion: string | null;
  created_at: string;
  created_by_user_id: string;
}

export interface ProjectOrganisation {
  id: string;
  project_id: string;
  organisation_id: string;
  relationship: ProjectRelationship;
  created_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  organisation_id: string;
  role_in_project: ProjectRole;
  permissions: Record<string, unknown>;
  created_at: string;
}

// --- Design Change ---
export interface DesignChange {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  change_type: ChangeType;
  source: ChangeSource;
  priority: ChangePriority;
  status: ChangeStatus;
  affected_trades: string[];
  drawing_references: string[];
  cost_impact_estimate: number | null;
  time_impact_days: number | null;
  nec_compensation_event: boolean;
  jct_variation: boolean;
  raised_by_user_id: string;
  raised_by_org_id: string | null;
  assigned_to_user_id: string | null;
  created_at: string;
  updated_at: string;
  submitted_at: string | null;
  resolved_at: string | null;
}

// --- Change Notification ---
export interface ChangeNotification {
  id: string;
  design_change_id: string;
  user_id: string;
  org_id: string;
  notification_type: NotificationType;
  status: NotificationStatus;
  sent_at: string;
  read_at: string | null;
  acknowledged_at: string | null;
}

// --- Change Comment ---
export interface ChangeComment {
  id: string;
  design_change_id: string;
  user_id: string;
  comment_text: string;
  created_at: string;
}

// --- Change Attachment ---
export interface ChangeAttachment {
  id: string;
  design_change_id: string;
  uploaded_by_user_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  created_at: string;
}

// --- Audit Log ---
export interface AuditLogEntry {
  id: string;
  project_id: string;
  design_change_id: string | null;
  user_id: string;
  action: AuditAction;
  details: Record<string, unknown>;
  created_at: string;
}

// =============================================================================
// 3. ZOD SCHEMAS (form validation)
// =============================================================================

export const createDesignChangeSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or fewer'),
  description: z.string().optional(),
  change_type: z.enum(CHANGE_TYPES, {
    message: 'Change type is required',
  }),
  source: z.enum(CHANGE_SOURCES, {
    message: 'Source is required',
  }),
  priority: z.enum(CHANGE_PRIORITIES, {
    message: 'Priority is required',
  }),
  affected_trades: z.array(z.string()).default([]),
  drawing_references: z.array(z.string()).default([]),
  cost_impact_estimate: z
    .number()
    .optional(),
  time_impact_days: z
    .number()
    .int('Time impact must be a whole number')
    .min(0, 'Time impact cannot be negative')
    .optional(),
  nec_compensation_event: z.boolean().default(false),
  jct_variation: z.boolean().default(false),
});

export const createProjectSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(150, 'Project name must be 150 characters or fewer'),
  description: z.string().optional(),
  contract_type: z.enum(CONTRACT_TYPES, {
    message: 'Contract type is required',
  }),
  value: z
    .number()
    .min(0, 'Project value cannot be negative')
    .optional(),
  start_date: z.string().optional(),
  expected_completion: z.string().optional(),
});

export const createCommentSchema = z.object({
  comment_text: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(5000, 'Comment must be 5000 characters or fewer'),
});

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

// =============================================================================
// 4. INFERRED TYPES FROM ZOD SCHEMAS
// =============================================================================

export type CreateDesignChangeInput = z.input<typeof createDesignChangeSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// =============================================================================
// 5. STATUS TRANSITION MAP
// =============================================================================

export const STATUS_TRANSITIONS: Record<ChangeStatus, ChangeStatus[]> = {
  draft: ['submitted'],
  submitted: ['under_review', 'rejected'],
  under_review: ['approved', 'rejected'],
  approved: ['implemented'],
  rejected: ['draft'],
  implemented: [],
};

// =============================================================================
// 6. STATUS BADGE COLOR MAP
// =============================================================================

export const STATUS_COLORS: Record<ChangeStatus, string> = {
  draft: 'bg-gray-100 text-gray-800',
  submitted: 'bg-blue-100 text-blue-800',
  under_review: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  implemented: 'bg-purple-100 text-purple-800',
};

// =============================================================================
// 7. PRIORITY BADGE COLOR MAP
// =============================================================================

export const PRIORITY_COLORS: Record<ChangePriority, string> = {
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-gray-100 text-gray-800',
};
