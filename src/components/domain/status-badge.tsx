import { Badge } from "@/components/ui/badge"
import { STATUS_COLORS, PRIORITY_COLORS } from "@/types/database"
import type { ChangeStatus, ChangePriority } from "@/types/database"
import { cn } from "@/lib/utils"

function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function StatusBadge({ status }: { status: ChangeStatus }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-none font-medium",
        STATUS_COLORS[status]
      )}
    >
      {formatLabel(status)}
    </Badge>
  )
}

export function PriorityBadge({ priority }: { priority: ChangePriority }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-none font-medium",
        PRIORITY_COLORS[priority]
      )}
    >
      {formatLabel(priority)}
    </Badge>
  )
}
