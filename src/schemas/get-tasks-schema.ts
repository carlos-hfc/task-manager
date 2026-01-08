import z from "zod"

import { TaskPriority, TaskStatus } from "@/generated/prisma/enums"

export const getTasksParamsSchema = z.strictObject({
  teamId: z.uuid(),
})

export const getTasksQuerySchema = z.strictObject({
  status: z.enum(TaskStatus).optional(),
  priority: z.enum(TaskPriority).optional(),
})
