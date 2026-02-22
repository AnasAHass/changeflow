import Link from "next/link"
import { getDesignChanges, getProject } from "@/server/data"
import { PageHeader } from "@/components/domain/page-header"
import { StatusBadge, PriorityBadge } from "@/components/domain/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Filter } from "lucide-react"
import { notFound } from "next/navigation"
import { formatDistanceToNow } from "date-fns"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ChangesFilter } from "@/components/domain/changes-filter"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
})

function formatChangeType(type: string): string {
  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatCostImpact(cost: number | null): {
  text: string
  className: string
} {
  if (cost == null) {
    return { text: "--", className: "text-muted-foreground" }
  }
  if (cost < 0) {
    return {
      text: `-${currencyFormatter.format(Math.abs(cost))}`,
      className: "text-green-700",
    }
  }
  if (cost === 0) {
    return { text: currencyFormatter.format(0), className: "text-muted-foreground" }
  }
  return {
    text: `+${currencyFormatter.format(cost)}`,
    className: "text-red-700",
  }
}

function formatTimeImpact(days: number | null): string {
  if (days == null) return "--"
  if (days === 0) return "0 days"
  if (days === 1) return "1 day"
  return `${days} days`
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ChangesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ status?: string; priority?: string; search?: string }>
}) {
  const { id } = await params
  const filters = await searchParams

  const project = await getProject(id)
  if (!project) {
    notFound()
  }

  const changes = await getDesignChanges(id, {
    status: filters.status,
    priority: filters.priority,
    search: filters.search,
  })

  const changeCount = changes.length
  const description =
    changeCount === 1
      ? "1 design change found"
      : `${changeCount} design changes found`

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader title="Design Changes" description={description}>
        <Button asChild>
          <Link href={`/projects/${id}/changes/new`}>
            <Plus className="mr-2 h-4 w-4" />
            New Change
          </Link>
        </Button>
      </PageHeader>

      {/* Filter bar */}
      <Card>
        <CardContent className="pt-6">
          <ChangesFilter />
        </CardContent>
      </Card>

      {/* Changes table */}
      {changes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Filter className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">
              No design changes found
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {filters.status || filters.priority || filters.search
                ? "Try adjusting your filters or search term."
                : "Get started by creating your first design change."}
            </p>
            <Button asChild className="mt-4">
              <Link href={`/projects/${id}/changes/new`}>
                <Plus className="mr-2 h-4 w-4" />
                Create Change
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[240px]">Title</TableHead>
                  <TableHead className="min-w-[120px]">Type</TableHead>
                  <TableHead className="min-w-[110px]">Status</TableHead>
                  <TableHead className="min-w-[90px]">Priority</TableHead>
                  <TableHead className="min-w-[110px] text-right">
                    Cost Impact
                  </TableHead>
                  <TableHead className="min-w-[90px] text-right">
                    Time Impact
                  </TableHead>
                  <TableHead className="min-w-[100px] text-right">
                    Updated
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {changes.map((change) => {
                  const cost = formatCostImpact(change.cost_impact_estimate)

                  return (
                    <TableRow key={change.id} className="group">
                      <TableCell>
                        <Link
                          href={`/projects/${id}/changes/${change.id}`}
                          className="flex items-center gap-2 font-medium text-foreground group-hover:underline"
                        >
                          <span className="truncate">{change.title}</span>
                          {/* NEC / JCT contract flags */}
                          {change.nec_compensation_event && (
                            <Badge
                              variant="outline"
                              className="shrink-0 border-blue-300 bg-blue-50 text-[10px] font-bold leading-none text-blue-700"
                            >
                              CE
                            </Badge>
                          )}
                          {change.jct_variation && (
                            <Badge
                              variant="outline"
                              className="shrink-0 border-purple-300 bg-purple-50 text-[10px] font-bold leading-none text-purple-700"
                            >
                              VAR
                            </Badge>
                          )}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatChangeType(change.change_type)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={change.status} />
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={change.priority} />
                      </TableCell>
                      <TableCell className={`text-right font-medium ${cost.className}`}>
                        {cost.text}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {formatTimeImpact(change.time_impact_days)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {formatDistanceToNow(new Date(change.updated_at), {
                          addSuffix: true,
                        })}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  )
}
