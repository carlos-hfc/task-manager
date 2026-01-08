import z from "zod"

import { TaskPriority } from "@/generated/prisma/enums"

export const updateTaskBodySchema = z.strictObject({
  title: z.string().optional(),
  priority: z.enum(TaskPriority).optional(),
  description: z.string().optional(),
  assignedId: z.uuid().nullable().optional(),
})

export const updateTaskParamsSchema = z.strictObject({
  teamId: z.uuid(),
  taskId: z.uuid(),
})
