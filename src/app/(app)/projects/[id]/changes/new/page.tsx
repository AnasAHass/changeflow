"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PageHeader } from "@/components/domain/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Separator } from "@/components/ui/separator"
import { Loader2, ArrowLeft, Plus, X } from "lucide-react"
import {
  createDesignChangeSchema,
  type CreateDesignChangeInput,
  CHANGE_TYPES,
  CHANGE_SOURCES,
  CHANGE_PRIORITIES,
} from "@/types/database"
import { createDesignChangeAction } from "./actions"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatEnumLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

// ---------------------------------------------------------------------------
// Page Component
// ---------------------------------------------------------------------------

export default function NewDesignChangePage() {
  const router = useRouter()
  const params = useParams()
  const projectId = params.id as string

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  // Dynamic list state for affected trades
  const [tradeInput, setTradeInput] = useState("")
  // Dynamic list state for drawing references
  const [drawingInput, setDrawingInput] = useState("")

  const form = useForm<CreateDesignChangeInput>({
    resolver: zodResolver(createDesignChangeSchema),
    defaultValues: {
      title: "",
      description: "",
      change_type: undefined,
      source: undefined,
      priority: undefined,
      affected_trades: [],
      drawing_references: [],
      cost_impact_estimate: undefined,
      time_impact_days: undefined,
      nec_compensation_event: false,
      jct_variation: false,
    },
  })

  // -------------------------------------------------------------------------
  // Dynamic list handlers
  // -------------------------------------------------------------------------

  function addTrade() {
    const trimmed = tradeInput.trim()
    if (!trimmed) return
    const current = form.getValues("affected_trades") ?? []
    if (!current.includes(trimmed)) {
      form.setValue("affected_trades", [...current, trimmed])
    }
    setTradeInput("")
  }

  function removeTrade(trade: string) {
    const current = form.getValues("affected_trades") ?? []
    form.setValue(
      "affected_trades",
      current.filter((t) => t !== trade),
    )
  }

  function addDrawingRef() {
    const trimmed = drawingInput.trim()
    if (!trimmed) return
    const current = form.getValues("drawing_references") ?? []
    if (!current.includes(trimmed)) {
      form.setValue("drawing_references", [...current, trimmed])
    }
    setDrawingInput("")
  }

  function removeDrawingRef(ref: string) {
    const current = form.getValues("drawing_references") ?? []
    form.setValue(
      "drawing_references",
      current.filter((r) => r !== ref),
    )
  }

  // -------------------------------------------------------------------------
  // Submit
  // -------------------------------------------------------------------------

  async function onSubmit(data: CreateDesignChangeInput) {
    setIsSubmitting(true)
    setServerError(null)

    const result = await createDesignChangeAction(projectId, data)

    if (!result.success) {
      setServerError(result.error)
      setIsSubmitting(false)
      return
    }

    router.push(`/projects/${projectId}/changes/${result.change.id}`)
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const affectedTrades = form.watch("affected_trades") ?? []
  const drawingReferences = form.watch("drawing_references") ?? []

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="New Design Change"
        description="Raise a new design change for tracking and approval"
      >
        <Button
          variant="ghost"
          onClick={() => router.push(`/projects/${projectId}/changes`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </PageHeader>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* ----------------------------------------------------------- */}
          {/* Section 1: Change Details                                    */}
          {/* ----------------------------------------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle>Change Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Title <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Brief title for this design change"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe the change, its rationale, and any relevant context"
                        rows={4}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Type / Source / Priority row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Change Type */}
                <FormField
                  control={form.control}
                  name="change_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Change Type <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CHANGE_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {formatEnumLabel(type)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Source */}
                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Source <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select source" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CHANGE_SOURCES.map((source) => (
                            <SelectItem key={source} value={source}>
                              {formatEnumLabel(source)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Priority */}
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Priority <span className="text-destructive">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CHANGE_PRIORITIES.map((priority) => (
                            <SelectItem key={priority} value={priority}>
                              {formatEnumLabel(priority)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* ----------------------------------------------------------- */}
          {/* Section 2: Impact Assessment                                 */}
          {/* ----------------------------------------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle>Impact Assessment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Cost Impact */}
                <FormField
                  control={form.control}
                  name="cost_impact_estimate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost Impact Estimate</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                            {"\u00a3"}
                          </span>
                          <Input
                            type="number"
                            placeholder="0.00"
                            className="pl-7"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const val = e.target.value
                              field.onChange(
                                val === "" ? undefined : parseFloat(val),
                              )
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Time Impact */}
                <FormField
                  control={form.control}
                  name="time_impact_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time Impact (days)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          min={0}
                          step={1}
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => {
                            const val = e.target.value
                            field.onChange(
                              val === "" ? undefined : parseInt(val, 10),
                            )
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              {/* Contract checkboxes */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* NEC Compensation Event */}
                <FormField
                  control={form.control}
                  name="nec_compensation_event"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="cursor-pointer">
                          NEC Compensation Event
                        </FormLabel>
                        <FormDescription>
                          This change constitutes a compensation event under NEC
                          clause 60
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                {/* JCT Variation */}
                <FormField
                  control={form.control}
                  name="jct_variation"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="cursor-pointer">
                          JCT Variation
                        </FormLabel>
                        <FormDescription>
                          This change constitutes a variation under JCT
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* ----------------------------------------------------------- */}
          {/* Section 3: References                                        */}
          {/* ----------------------------------------------------------- */}
          <Card>
            <CardHeader>
              <CardTitle>References</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Affected Trades */}
              <div className="space-y-2">
                <FormLabel>Affected Trades</FormLabel>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="e.g. Mechanical, Electrical, Structural"
                    value={tradeInput}
                    onChange={(e) => setTradeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addTrade()
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addTrade}
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                  </Button>
                </div>
                {affectedTrades.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {affectedTrades.map((trade) => (
                      <span
                        key={trade}
                        className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
                      >
                        {trade}
                        <button
                          type="button"
                          onClick={() => removeTrade(trade)}
                          className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20"
                        >
                          <X className="h-3 w-3" />
                          <span className="sr-only">Remove {trade}</span>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              {/* Drawing References */}
              <div className="space-y-2">
                <FormLabel>Drawing References</FormLabel>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="e.g. DWG-001-A, SK-102"
                    value={drawingInput}
                    onChange={(e) => setDrawingInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addDrawingRef()
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addDrawingRef}
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                  </Button>
                </div>
                {drawingReferences.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {drawingReferences.map((ref) => (
                      <span
                        key={ref}
                        className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
                      >
                        {ref}
                        <button
                          type="button"
                          onClick={() => removeDrawingRef(ref)}
                          className="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20"
                        >
                          <X className="h-3 w-3" />
                          <span className="sr-only">Remove {ref}</span>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* ----------------------------------------------------------- */}
          {/* Server error banner                                          */}
          {/* ----------------------------------------------------------- */}
          {serverError && (
            <div className="rounded-md border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {serverError}
            </div>
          )}

          {/* ----------------------------------------------------------- */}
          {/* Form Footer                                                  */}
          {/* ----------------------------------------------------------- */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => router.push(`/projects/${projectId}/changes`)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save as Draft
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
