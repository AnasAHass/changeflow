"use server"

import { addComment } from "@/server/data"

export async function submitComment(designChangeId: string, commentText: string) {
  return await addComment(designChangeId, commentText)
}
