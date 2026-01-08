import z from "zod"

export const updateTeamParamsSchema = z.strictObject({
  teamId: z.uuid(),
})

export const updateTeamBodySchema = z.strictObject({
  name: z.string().optional(),
  description: z.string().optional(),
})
