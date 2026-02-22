"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { STATUS_TRANSITIONS, type ChangeStatus } from "@/types/database"
import { Loader2, ArrowRight } from "lucide-react"
import { transitionStatus } from "@/components/domain/status-transition-action"

function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

const BUTTON_COLORS: Record<string, string> = {
  approved: "bg-green-600 hover:bg-green-700 text-white",
  rejected: "bg-red-600 hover:bg-red-700 text-white",
  submitted: "bg-blue-600 hover:bg-blue-700 text-white",
  under_review: "bg-amber-600 hover:bg-amber-700 text-white",
  implemented: "bg-purple-600 hover:bg-purple-700 text-white",
  draft: "bg-gray-600 hover:bg-gray-700 text-white",
}

interface StatusTransitionButtonsProps {
  changeId: string
  currentStatus: ChangeStatus
}

export function StatusTransitionButtons({
  changeId,
  currentStatus,
}: StatusTransitionButtonsProps) {
  const router = useRouter()
  const [loadingStatus, setLoadingStatus] = useState<ChangeStatus | null>(null)

  const validNextStatuses = STATUS_TRANSITIONS[currentStatus]

  if (validNextStatuses.length === 0) {
    return null
  }

  async function handleTransition(newStatus: ChangeStatus) {
    setLoadingStatus(newStatus)
    try {
      const result = await transitionStatus(changeId, newStatus)
      if (result) {
        router.refresh()
      }
    } catch (error) {
      console.error("Failed to transition status:", error)
    } finally {
      setLoadingStatus(null)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {validNextStatuses.map((status) => (
        <Button
          key={status}
          size="sm"
          className={BUTTON_COLORS[status] ?? ""}
          disabled={loadingStatus !== null}
          onClick={() => handleTransition(status)}
        >
          {loadingStatus === status ? (
            <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
          ) : (
            <ArrowRight className="mr-1.5 h-3.5 w-3.5" />
          )}
          {formatLabel(status)}
        </Button>
      ))}
    </div>
  )
}
