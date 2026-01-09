import z from "zod"

export const getHistoryTaskSchema = z.strictObject({
  taskId: z.uuid(),
  teamId: z.uuid(),
})
