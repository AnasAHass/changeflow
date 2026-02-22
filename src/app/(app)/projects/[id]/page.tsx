import Link from "next/link"
import { notFound } from "next/navigation"
import {
  getProject,
  getProjectMembers,
  getProjectOrganisations,
  getDesignChanges,
} from "@/server/data"
import { PageHeader } from "@/components/domain/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatusBadge, PriorityBadge } from "@/components/domain/status-badge"
import { Plus, Users, FileText, BarChart3 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

const CONTRACT_BADGE_COLORS: Record<string, string> = {
  NEC: "bg-blue-100 text-blue-800",
  JCT: "bg-purple-100 text-purple-800",
}

const STATUS_BADGE_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-800",
  on_hold: "bg-amber-100 text-amber-800",
}

const RESOLVED_STATUSES = ["implemented", "rejected"]

function formatCurrency(value: number | null): string {
  if (value == null) return "N/A"
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "TBD"
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatRoleLabel(role: string): string {
  const roleMap: Record<string, string> = {
    project_manager: "Project Manager",
    commercial_manager: "Commercial Manager",
    site_manager: "Site Manager",
    qs: "Quantity Surveyor",
    engineer: "Engineer",
  }
  return roleMap[role] ?? formatStatusLabel(role)
}

function formatRelationship(rel: string): string {
  const relMap: Record<string, string> = {
    owner: "Owner",
    gc: "General Contractor",
    subcontractor: "Subcontractor",
    consultant: "Consultant",
  }
  return relMap[rel] ?? formatStatusLabel(rel)
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [project, members, orgs, changes] = await Promise.all([
    getProject(id),
    getProjectMembers(id),
    getProjectOrganisations(id),
    getDesignChanges(id),
  ])

  if (!project) {
    notFound()
  }

  const recentChanges = changes.slice(0, 5)
  const openChanges = changes.filter(
    (c) => !RESOLVED_STATUSES.includes(c.status)
  )
  const resolvedChanges = changes.filter((c) =>
    RESOLVED_STATUSES.includes(c.status)
  )
  const totalCostImpact = changes.reduce(
    (sum, c) => sum + (c.cost_impact_estimate ?? 0),
    0
  )

  return (
    <div className="space-y-6">
      <PageHeader title={project.name} description={project.description ?? undefined}>
        <Badge
          variant="secondary"
          className={`border-none font-medium ${CONTRACT_BADGE_COLORS[project.contract_type] ?? ""}`}
        >
          {project.contract_type}
        </Badge>
        <Button asChild>
          <Link href={`/projects/${id}/changes/new`}>
            <Plus className="mr-2 h-4 w-4" />
            New Change
          </Link>
        </Button>
      </PageHeader>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="changes">
            <FileText className="mr-1.5 h-4 w-4" />
            Design Changes
          </TabsTrigger>
          <TabsTrigger value="team">
            <Users className="mr-1.5 h-4 w-4" />
            Team
          </TabsTrigger>
          <TabsTrigger value="reports">
            <BarChart3 className="mr-1.5 h-4 w-4" />
            Reports
          </TabsTrigger>
        </TabsList>

        {/* ================================================================
            OVERVIEW TAB
            ================================================================ */}
        <TabsContent value="overview" className="space-y-6">
          {/* Project details */}
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Status
                  </dt>
                  <dd className="mt-1">
                    <Badge
                      variant="secondary"
                      className={`border-none font-medium ${STATUS_BADGE_COLORS[project.status] ?? ""}`}
                    >
                      {formatStatusLabel(project.status)}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Contract Type
                  </dt>
                  <dd className="mt-1 text-sm">{project.contract_type}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Project Value
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {formatCurrency(project.value)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Start Date
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatDate(project.start_date)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Expected Completion
                  </dt>
                  <dd className="mt-1 text-sm">
                    {formatDate(project.expected_completion)}
                  </dd>
                </div>
                {project.description && (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <dt className="text-sm font-medium text-muted-foreground">
                      Description
                    </dt>
                    <dd className="mt-1 text-sm">{project.description}</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* Key metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{changes.length}</div>
                <p className="text-xs text-muted-foreground">Total Changes</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{openChanges.length}</div>
                <p className="text-xs text-muted-foreground">Open Changes</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">
                  {resolvedChanges.length}
                </div>
                <p className="text-xs text-muted-foreground">Resolved</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">
                  {formatCurrency(totalCostImpact)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total Cost Impact
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ================================================================
            DESIGN CHANGES TAB
            ================================================================ */}
        <TabsContent value="changes" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Recent Design Changes</h2>
            <Button variant="outline" asChild>
              <Link href={`/projects/${id}/changes`}>
                View All ({changes.length})
              </Link>
            </Button>
          </div>

          {recentChanges.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-10 w-10 text-muted-foreground/50" />
                <h3 className="mt-3 text-sm font-medium">
                  No design changes yet
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create your first design change to get started.
                </p>
                <Button asChild className="mt-3" size="sm">
                  <Link href={`/projects/${id}/changes/new`}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Change
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {recentChanges.map((change) => (
                    <Link
                      key={change.id}
                      href={`/projects/${id}/changes/${change.id}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/50"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {change.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(change.updated_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityBadge priority={change.priority} />
                        <StatusBadge status={change.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ================================================================
            TEAM TAB
            ================================================================ */}
        <TabsContent value="team" className="space-y-6">
          {/* Project members */}
          <Card>
            <CardHeader>
              <CardTitle>Project Members</CardTitle>
            </CardHeader>
            <CardContent>
              {members.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No members assigned yet.
                </p>
              ) : (
                <div className="divide-y">
                  {members.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium">
                          {member.full_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        {formatRoleLabel(member.role_in_project)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Organisations */}
          <Card>
            <CardHeader>
              <CardTitle>Organisations</CardTitle>
            </CardHeader>
            <CardContent>
              {orgs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No organisations linked yet.
                </p>
              ) : (
                <div className="divide-y">
                  {orgs.map((org) => (
                    <div
                      key={org.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <p className="text-sm font-medium">
                        {org.organisation_name}
                      </p>
                      <Badge variant="secondary" className="shrink-0">
                        {formatRelationship(org.relationship)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ================================================================
            REPORTS TAB
            ================================================================ */}
        <TabsContent value="reports">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <BarChart3 className="h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">Reports coming soon</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Project analytics and reporting features are currently in
                development.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
