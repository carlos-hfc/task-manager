import z from "zod"

import { TaskPriority } from "@/generated/prisma/enums"

export const createTaskBodySchema = z.strictObject({
  title: z.string().nonempty(),
  priority: z.enum(TaskPriority).default("low"),
  description: z.string().nonempty(),
})

export const createTaskParamsSchema = z.strictObject({
  teamId: z.uuid(),
})
