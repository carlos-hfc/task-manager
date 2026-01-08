import z from "zod"

export const deleteTaskSchema = z.strictObject({
  teamId: z.uuid(),
  taskId: z.uuid(),
})
