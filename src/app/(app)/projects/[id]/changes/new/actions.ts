"use server"

import { createDesignChange } from "@/server/data"
import type { CreateDesignChangeInput, DesignChange } from "@/types/database"

export async function createDesignChangeAction(
  projectId: string,
  data: CreateDesignChangeInput,
): Promise<{ success: true; change: DesignChange } | { success: false; error: string }> {
  try {
    const change = await createDesignChange(projectId, data)

    if (!change) {
      return { success: false, error: "Failed to create design change. Please try again." }
    }

    return { success: true, change }
  } catch (err) {
    console.error("createDesignChangeAction error:", err)
    return {
      success: false,
      error: err instanceof Error ? err.message : "An unexpected error occurred.",
    }
  }
}
