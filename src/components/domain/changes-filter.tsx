"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, X } from "lucide-react"
import {
  CHANGE_STATUSES,
  CHANGE_PRIORITIES,
  STATUS_COLORS,
  PRIORITY_COLORS,
} from "@/types/database"
import type { ChangeStatus, ChangePriority } from "@/types/database"
import { cn } from "@/lib/utils"
import { useCallback, useState, useTransition } from "react"

function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

export function ChangesFilter() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const currentStatus = searchParams.get("status") ?? ""
  const currentPriority = searchParams.get("priority") ?? ""
  const currentSearch = searchParams.get("search") ?? ""

  const [searchValue, setSearchValue] = useState(currentSearch)

  const hasActiveFilters = currentStatus || currentPriority || currentSearch

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key)
        } else {
          params.set(key, value)
        }
      }

      const queryString = params.toString()
      const url = queryString ? `${pathname}?${queryString}` : pathname

      startTransition(() => {
        router.push(url)
      })
    },
    [searchParams, pathname, router],
  )

  const toggleStatus = useCallback(
    (status: string) => {
      updateParams({
        status: currentStatus === status ? null : status,
      })
    },
    [currentStatus, updateParams],
  )

  const togglePriority = useCallback(
    (priority: string) => {
      updateParams({
        priority: currentPriority === priority ? null : priority,
      })
    },
    [currentPriority, updateParams],
  )

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      updateParams({ search: searchValue || null })
    },
    [searchValue, updateParams],
  )

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault()
        updateParams({ search: searchValue || null })
      }
    },
    [searchValue, updateParams],
  )

  const clearAll = useCallback(() => {
    setSearchValue("")
    startTransition(() => {
      router.push(pathname)
    })
  }, [pathname, router])

  return (
    <div className={cn("space-y-4", isPending && "opacity-70")}>
      {/* Search bar */}
      <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search changes by title or description..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="pl-9"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          Search
        </Button>
      </form>

      {/* Status filters */}
      <div className="space-y-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Status
        </span>
        <div className="flex flex-wrap gap-1.5">
          {CHANGE_STATUSES.map((status) => {
            const isActive = currentStatus === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => toggleStatus(status)}
                className={cn(
                  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors",
                  "cursor-pointer hover:opacity-80",
                  isActive
                    ? cn(
                        STATUS_COLORS[status as ChangeStatus],
                        "border-current ring-1 ring-current/20",
                      )
                    : "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
                )}
              >
                {formatLabel(status)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Priority filters */}
      <div className="space-y-2">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Priority
        </span>
        <div className="flex flex-wrap gap-1.5">
          {CHANGE_PRIORITIES.map((priority) => {
            const isActive = currentPriority === priority
            return (
              <button
                key={priority}
                type="button"
                onClick={() => togglePriority(priority)}
                className={cn(
                  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors",
                  "cursor-pointer hover:opacity-80",
                  isActive
                    ? cn(
                        PRIORITY_COLORS[priority as ChangePriority],
                        "border-current ring-1 ring-current/20",
                      )
                    : "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
                )}
              >
                {formatLabel(priority)}
              </button>
            )
          })}
        </div>
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <div className="flex items-center pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearAll}
            className="h-7 gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" />
            Clear all filters
          </Button>
        </div>
      )}
    </div>
  )
}
