import { notFound } from "next/navigation"
import {
  getDesignChange,
  getChangeComments,
  getChangeAttachments,
  getAuditLog,
  getProject,
} from "@/server/data"
import { PageHeader } from "@/components/domain/page-header"
import { StatusBadge, PriorityBadge } from "@/components/domain/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { formatDistanceToNow, format } from "date-fns"
import {
  FileText,
  MessageSquare,
  Paperclip,
  Activity,
  Clock,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { StatusTransitionButtons } from "@/components/domain/status-transition"
import { CommentForm } from "@/components/domain/comment-form"
import type { AuditLogEntry } from "@/types/database"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatEnumLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
})

function getActivityIcon(action: string) {
  switch (action) {
    case "created":
      return <FileText className="h-3.5 w-3.5 text-blue-500" />
    case "status_changed":
      return <Activity className="h-3.5 w-3.5 text-amber-500" />
    case "comment_added":
      return <MessageSquare className="h-3.5 w-3.5 text-green-500" />
    case "file_uploaded":
      return <Paperclip className="h-3.5 w-3.5 text-purple-500" />
    default:
      return <Activity className="h-3.5 w-3.5 text-muted-foreground" />
  }
}

function getActivityDescription(entry: AuditLogEntry & { full_name: string }) {
  const details = entry.details as Record<string, string>

  switch (entry.action) {
    case "created":
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{" "}
          created this change
        </>
      )
    case "status_changed":
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{" "}
          changed status from{" "}
          <span className="font-medium text-foreground">
            {formatEnumLabel(details.from)}
          </span>{" "}
          to{" "}
          <span className="font-medium text-foreground">
            {formatEnumLabel(details.to)}
          </span>
        </>
      )
    case "comment_added":
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{" "}
          added a comment
        </>
      )
    case "file_uploaded":
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{" "}
          uploaded a file
        </>
      )
    default:
      return (
        <>
          <span className="font-medium text-foreground">{entry.full_name}</span>{" "}
          {entry.action}
        </>
      )
  }
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ChangeDetailPage({
  params,
}: {
  params: Promise<{ id: string; changeId: string }>
}) {
  const { id, changeId } = await params

  // Fetch project first to validate it exists
  const project = await getProject(id)
  if (!project) notFound()

  // Fetch change and related data in parallel
  const [change, comments, attachments, auditLog] = await Promise.all([
    getDesignChange(changeId),
    getChangeComments(changeId),
    getChangeAttachments(changeId),
    getAuditLog(id, changeId),
  ])

  if (!change) notFound()

  return (
    <div className="space-y-6">
      {/* Back link + Page Header */}
      <div className="space-y-4">
        <Link href={`/projects/${id}/changes`}>
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Changes
          </Button>
        </Link>

        <PageHeader title={change.title}>
          <StatusBadge status={change.status} />
          <PriorityBadge priority={change.priority} />
          <StatusTransitionButtons
            changeId={changeId}
            currentStatus={change.status}
          />
        </PageHeader>
      </div>

      {/* Two-column layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Left Column (2/3) ── */}
        <div className="space-y-6 lg:col-span-2">
          {/* Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Description */}
              {change.description && (
                <div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                    {change.description}
                  </p>
                </div>
              )}

              <Separator />

              {/* Metadata grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Change Type
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {formatEnumLabel(change.change_type)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Source
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {formatEnumLabel(change.source)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Affected Trades
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {change.affected_trades.length > 0 ? (
                      change.affected_trades.map((trade) => (
                        <Badge key={trade} variant="secondary" className="text-xs">
                          {trade}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">None specified</span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Drawing References
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {change.drawing_references.length > 0 ? (
                      change.drawing_references.map((ref) => (
                        <Badge key={ref} variant="outline" className="text-xs">
                          {ref}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">None specified</span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Impact Assessment Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Impact Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Cost Impact */}
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Cost Impact
                  </p>
                  {change.cost_impact_estimate !== null ? (
                    <p
                      className={`mt-1 text-lg font-semibold ${
                        change.cost_impact_estimate < 0
                          ? "text-green-600"
                          : "text-foreground"
                      }`}
                    >
                      {change.cost_impact_estimate < 0
                        ? `${currencyFormatter.format(Math.abs(change.cost_impact_estimate))} Saving`
                        : currencyFormatter.format(change.cost_impact_estimate)}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">Not assessed</p>
                  )}
                </div>

                {/* Time Impact */}
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Time Impact
                  </p>
                  {change.time_impact_days !== null ? (
                    <p className="mt-1 text-lg font-semibold">
                      {change.time_impact_days} day{change.time_impact_days !== 1 ? "s" : ""}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">Not assessed</p>
                  )}
                </div>

                {/* NEC Compensation Event */}
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    NEC Compensation Event
                  </p>
                  <div className="mt-1.5">
                    <Badge
                      variant="secondary"
                      className={
                        change.nec_compensation_event
                          ? "bg-amber-100 text-amber-800 border-none"
                          : "bg-gray-100 text-gray-600 border-none"
                      }
                    >
                      {change.nec_compensation_event ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>

                {/* JCT Variation */}
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    JCT Variation
                  </p>
                  <div className="mt-1.5">
                    <Badge
                      variant="secondary"
                      className={
                        change.jct_variation
                          ? "bg-amber-100 text-amber-800 border-none"
                          : "bg-gray-100 text-gray-600 border-none"
                      }
                    >
                      {change.jct_variation ? "Yes" : "No"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Comments
                <Badge variant="secondary" className="ml-1 text-xs">
                  {comments.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Comment list */}
              {comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No comments yet. Be the first to add one.
                </p>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      {/* Avatar */}
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                        {getInitials(comment.full_name)}
                      </div>
                      {/* Content */}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {comment.full_name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.created_at), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {comment.comment_text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Separator />

              {/* Comment form */}
              <CommentForm designChangeId={changeId} />
            </CardContent>
          </Card>
        </div>

        {/* ── Right Column (1/3) ── */}
        <div className="space-y-6">
          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Status & Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current status */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Current Status
                </p>
                <div className="mt-1.5">
                  <StatusBadge status={change.status} />
                </div>
              </div>

              <Separator />

              {/* Key dates */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Created
                  </p>
                  <p className="mt-0.5 text-sm">
                    {format(new Date(change.created_at), "d MMM yyyy, HH:mm")}
                  </p>
                </div>

                {change.submitted_at && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Submitted
                    </p>
                    <p className="mt-0.5 text-sm">
                      {format(new Date(change.submitted_at), "d MMM yyyy, HH:mm")}
                    </p>
                  </div>
                )}

                {change.resolved_at && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Resolved
                    </p>
                    <p className="mt-0.5 text-sm">
                      {format(new Date(change.resolved_at), "d MMM yyyy, HH:mm")}
                    </p>
                  </div>
                )}
              </div>

              <Separator />

              {/* Assigned to */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Assigned To
                </p>
                <p className="mt-0.5 text-sm">
                  {change.assigned_to_user_id ? change.assigned_to_user_id : "Unassigned"}
                </p>
              </div>

              {/* Raised by */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Raised By
                </p>
                <p className="mt-0.5 text-sm">
                  {change.raised_by_user_id}
                </p>
                {change.raised_by_org_id && (
                  <p className="text-xs text-muted-foreground">
                    {change.raised_by_org_id}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Attachments Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Paperclip className="h-4 w-4" />
                Attachments
                {attachments.length > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs">
                    {attachments.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {attachments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No attachments</p>
              ) : (
                <div className="space-y-3">
                  {attachments.map((attachment) => (
                    <div
                      key={attachment.id}
                      className="flex items-start gap-3 rounded-md border p-3"
                    >
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {attachment.file_name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          {attachment.file_type && (
                            <span>{attachment.file_type}</span>
                          )}
                          <span>
                            {formatDistanceToNow(new Date(attachment.created_at), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Activity Timeline Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {auditLog.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity recorded</p>
              ) : (
                <div className="relative space-y-0">
                  {auditLog.map((entry, index) => (
                    <div key={entry.id} className="relative flex gap-3 pb-6 last:pb-0">
                      {/* Vertical line */}
                      {index < auditLog.length - 1 && (
                        <div className="absolute left-[9px] top-5 bottom-0 w-px bg-border" />
                      )}
                      {/* Dot */}
                      <div className="relative z-10 mt-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 border-background bg-muted">
                        {getActivityIcon(entry.action)}
                      </div>
                      {/* Content */}
                      <div className="flex-1 space-y-0.5">
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {getActivityDescription(entry)}
                        </p>
                        <p className="text-xs text-muted-foreground/70">
                          {formatDistanceToNow(new Date(entry.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
