"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight } from "lucide-react"

const segmentLabels: Record<string, string> = {
  dashboard: "Dashboard",
  projects: "Projects",
  changes: "Design Changes",
  new: "New Change",
  edit: "Edit",
  settings: "Settings",
  members: "Members",
  overview: "Overview",
}

function formatSegment(segment: string): string {
  // Check for known label mappings first
  if (segmentLabels[segment]) {
    return segmentLabels[segment]
  }
  // If it looks like a UUID, show a shortened version
  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      segment
    )
  ) {
    return segment.slice(0, 8) + "..."
  }
  // Otherwise, replace dashes/underscores with spaces and capitalize each word
  return segment
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function Breadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean)

  if (segments.length === 0) {
    return null
  }

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
      {segments.map((segment, index) => {
        const href = "/" + segments.slice(0, index + 1).join("/")
        const isLast = index === segments.length - 1
        const label = formatSegment(segment)

        return (
          <span key={href} className="flex items-center gap-1">
            {index > 0 && (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            {isLast ? (
              <span className="font-medium text-foreground">{label}</span>
            ) : (
              <Link
                href={href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            )}
          </span>
        )
      })}
    </nav>
  )
}
