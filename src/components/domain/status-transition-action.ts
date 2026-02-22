"use server"

import { updateDesignChangeStatus } from "@/server/data"
import type { ChangeStatus } from "@/types/database"

export async function transitionStatus(changeId: string, newStatus: ChangeStatus) {
  return await updateDesignChangeStatus(changeId, newStatus)
}
