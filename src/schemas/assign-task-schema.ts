import z from "zod"

export const assignTaskParamsSchema = z.strictObject({
  teamId: z.uuid(),
  taskId: z.uuid(),
})

export const assignTaskBodySchema = z.strictObject({
  assignedId: z.uuid().nullable(),
})
