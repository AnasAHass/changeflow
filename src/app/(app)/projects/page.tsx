import Link from "next/link"
import { getProjects } from "@/server/data"
import { PageHeader } from "@/components/domain/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, FolderKanban } from "lucide-react"

const STATUS_BADGE_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  completed: "bg-gray-100 text-gray-800",
  on_hold: "bg-amber-100 text-amber-800",
}

const CONTRACT_BADGE_COLORS: Record<string, string> = {
  NEC: "bg-blue-100 text-blue-800",
  JCT: "bg-purple-100 text-purple-800",
}

function formatValue(value: number | null): string {
  if (value == null) return "N/A"
  if (value >= 1_000_000) {
    return `\u00a3${(value / 1_000_000).toFixed(1)}M`
  }
  if (value >= 1_000) {
    return `\u00a3${(value / 1_000).toFixed(0)}K`
  }
  return `\u00a3${value.toLocaleString()}`
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "TBD"
  return new Date(dateStr).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
  })
}

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage your construction projects"
      >
        <Button asChild>
          <Link href="/projects/new">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Link>
        </Button>
      </PageHeader>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <FolderKanban className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No projects yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Get started by creating your first construction project.
            </p>
            <Button asChild className="mt-4">
              <Link href="/projects/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Project
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group"
            >
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-snug">
                      {project.name}
                    </CardTitle>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Badge
                      variant="secondary"
                      className={`border-none font-medium ${CONTRACT_BADGE_COLORS[project.contract_type] ?? ""}`}
                    >
                      {project.contract_type}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={`border-none font-medium ${STATUS_BADGE_COLORS[project.status] ?? ""}`}
                    >
                      {formatStatusLabel(project.status)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {project.description && (
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {project.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {formatValue(project.value)}
                    </span>
                    <span>
                      {formatDate(project.start_date)}
                      {" \u2013 "}
                      {formatDate(project.expected_completion)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
