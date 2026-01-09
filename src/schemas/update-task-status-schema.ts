import z from "zod"

import { TaskStatus } from "@/generated/prisma/enums"

export const updateTaskStatusParamsSchema = z.strictObject({
  teamId: z.uuid(),
  taskId: z.uuid(),
})

export const updateTaskStatusBodySchema = z.strictObject({
  status: z.enum(TaskStatus),
})
